import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  BadGatewayException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  Configuration,
  PlaidApi,
  PlaidEnvironments,
  Products,
  CountryCode,
} from 'plaid';
import { TransactionsService } from '../transactions/transactions.service';
import type { Transaction as PlaidTransaction } from 'plaid';
import { PlaidTokenCipher } from './plaid-token.crypto';

@Injectable()
export class PlaidService {
  private plaidClient: PlaidApi;
  private readonly tokenCipher = new PlaidTokenCipher();
  constructor(
    private readonly prisma: PrismaService,
    private readonly transaction: TransactionsService,
  ) {
    const configuration = new Configuration({
      basePath: PlaidEnvironments[process.env.PLAID_ENV ?? 'sandbox'],
      baseOptions: {
        headers: {
          'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
          'PLAID-SECRET': process.env.PLAID_SECRET,
        },
      },
    });

    this.plaidClient = new PlaidApi(configuration);
  }

  async createLinkToken(userId: string) {
    const response = await this.plaidClient.linkTokenCreate({
      user: { client_user_id: userId },
      client_name: 'Fopital',
      products: [Products.Transactions],
      country_codes: [CountryCode.Ca, CountryCode.Us],
      language: 'en',
    });

    return { linkToken: response.data.link_token };
  }

  async exchangeToken(
    userId: string,
    publicToken: string,
    accounts: {
      id: string;
      name: string;
      mask: string | null;
      type: string;
      subtype: string | null;
      verification_status?: string | null;
    }[],
  ) {
    const exchangeResponse = await this.plaidClient.itemPublicTokenExchange({
      public_token: publicToken,
    });

    const encryptedAccessToken = this.tokenCipher.encrypt(exchangeResponse.data.access_token);
    const itemId = exchangeResponse.data.item_id;

    const createdAccounts: string[] = [];
    for (const account of accounts) {
      const created = await this.prisma.account.create({
        data: {
          userId,
          accountName: account.name,
          balance: 0,
          plaidAccessToken: encryptedAccessToken,
          plaidItemId: itemId,
          plaidAccountId: account.id,
        },
      });

      createdAccounts.push(created.id);
    }

    return {
      message: 'Bank Account(s) connected successfully',
      accountIds: createdAccounts,
    };
  }
  async syncTransactions(userId: string, accountId: string) {
    if (typeof accountId !== 'string' || !accountId.trim()) {
      throw new BadRequestException('Account ID is required');
    }

    const account = await this.prisma.account.findFirst({
      where: { userId, id: accountId },
    });

    if (!account?.plaidAccessToken || !account.plaidAccountId) {
      throw new UnauthorizedException('No linked bank account');
    }

    let accessToken: string;
    try {
      accessToken = this.tokenCipher.decrypt(account.plaidAccessToken);
    } catch {
      throw new BadGatewayException('Bank connection token is unavailable');
    }

    const updates = await this.fetchSyncUpdates(
      accessToken,
      account.plaidAccountId,
      account.plaidSyncCursor,
    );

    let balance: number | null = null;

    try {
      const response = await this.plaidClient.accountsBalanceGet({
        access_token: accessToken,
      });

      balance =
        response.data.accounts.find(
          (a) => a.account_id === account.plaidAccountId,
        )?.balances.current ?? null;
    } catch {
      throw new BadGatewayException('Could not retrieve account balance');
    }

    await this.prisma.$transaction(
      async (tx) => {
        const claimed = await tx.account.updateMany({
          where: {
            id: accountId,
            userId,
            plaidAccessToken: account.plaidAccessToken,
            plaidAccountId: account.plaidAccountId,
            plaidSyncCursor: account.plaidSyncCursor,
          },
          data: {
            plaidSyncCursor: updates.cursor,
            ...(balance !== null ? { balance } : {}),
          },
        });

        if (claimed.count !== 1) {
          throw new ConflictException(
            'Another synchronization completed. Please retry.',
          );
        }

        for (const transaction of [...updates.added, ...updates.modified]) {
          const transactionType = transaction.amount > 0 ? 'EXPENSE' : 'INCOME';

          const description = transaction.merchant_name ?? transaction.name;

          const fields = {
            amount: Math.abs(transaction.amount),
            description,
            transactionType,
            createdAt: new Date(`${transaction.date}T00:00:00.000Z`),
          } as const;

          await tx.transaction.upsert({
            where: {
              id: transaction.transaction_id,
              accountId,
            },
            update: fields,
            create: {
              id: transaction.transaction_id,
              accountId,
              ...fields,
              category:
                transaction.personal_finance_category?.primary ??
                this.transaction.categorizeTransaction(
                  description,
                  transactionType,
                ),
            },
          });
        }

        if (updates.removedIds.length > 0) {
          await tx.transaction.deleteMany({
            where: {
              accountId,
              id: {
                in: updates.removedIds,
              },
            },
          });
        }
      },
      { timeout: 30000 },
    );

    return {
      message: `Synced ${
        updates.added.length + updates.modified.length
      } transactions`,
      added: updates.added.length,
      modified: updates.modified.length,
      removed: updates.removedIds.length,
    };
  }

  private async fetchSyncUpdates(
    accessToken: string,
    plaidAccountId: string,
    startingCursor: string | null,
  ) {
    for (let attempt = 0; attempt < 3; attempt++) {
      let cursor = startingCursor;

      const added: PlaidTransaction[] = [];
      const modified: PlaidTransaction[] = [];
      const removedIds: string[] = [];

      try {
        while (true) {
          const response = await this.plaidClient.transactionsSync({
            access_token: accessToken,
            cursor: cursor ?? undefined,
            count: 500,
            options: {
              account_id: plaidAccountId,
            },
          });

          const data = response.data;

          added.push(
            ...data.added.filter((t) => t.account_id === plaidAccountId),
          );

          modified.push(
            ...data.modified.filter((t) => t.account_id === plaidAccountId),
          );

          removedIds.push(...data.removed.map((t) => t.transaction_id));

          if (!data.has_more) {
            return {
              added,
              modified,
              removedIds,
              cursor: data.next_cursor,
            };
          }

          if (data.next_cursor === cursor) {
            throw new BadGatewayException('Invalid Plaid cursor');
          }

          cursor = data.next_cursor;
        }
      } catch (error) {
        const code = (
          error as {
            response?: {
              data?: { error_code?: string };
            };
          } | null
        )?.response?.data?.error_code;

        if (
          code === 'TRANSACTIONS_SYNC_MUTATION_DURING_PAGINATION' &&
          attempt < 2
        ) {
          continue;
        }

        throw new BadGatewayException('Plaid synchronization failed');
      }
    }

    throw new BadGatewayException('Plaid synchronization failed');
  }
}

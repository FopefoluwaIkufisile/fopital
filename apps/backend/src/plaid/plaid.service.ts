import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  Configuration,
  PlaidApi,
  PlaidEnvironments,
  Products,
  CountryCode,
} from 'plaid';
import { TransactionsService } from '../transactions/transactions.service';

@Injectable()
export class PlaidService {
  private plaidClient: PlaidApi;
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

    const accessToken = exchangeResponse.data.access_token;
    const itemId = exchangeResponse.data.item_id;

    const createdAccounts: string[] = [];
    for (const account of accounts) {
      const created = await this.prisma.account.create({
        data: {
          userId,
          accountName: account.name,
          balance: 0,
          plaidAccessToken: accessToken,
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
    const account = await this.prisma.account.findFirst({
      where: { userId, id: accountId },
    });

    if (!account?.plaidAccessToken) {
      throw new UnauthorizedException('No plaid access token for this account');
    }

    const response = await this.plaidClient.transactionsSync({
      access_token: account.plaidAccessToken,
    });

    const transactions = response.data.added.filter(
      (t) => t.account_id === account.plaidAccountId,
    );

    for (const transaction of transactions) {
      await this.prisma.transaction.upsert({
        where: { id: transaction.transaction_id },
        update: {},
        create: {
          id: transaction.transaction_id,
          accountId,
          amount: Math.abs(transaction.amount),
          description: transaction.merchant_name,
          transactionType: transaction.amount > 0 ? 'EXPENSE' : 'INCOME',
          category:
            transaction.personal_finance_category?.primary ??
            (transaction.merchant_name
              ? this.transaction.categorizeTransaction(
                  transaction.merchant_name,
                  transaction.amount > 0 ? 'EXPENSE' : 'INCOME',
                )
              : 'UNCATEGORIZED'),
        },
      });
    }

    const balanceResponse = await this.plaidClient.accountsBalanceGet({
      access_token: account.plaidAccessToken,
    });

    const plaidAccount = balanceResponse.data.accounts.find(
      (a) => a.account_id === account.plaidAccountId,
    );
    const balance = plaidAccount?.balances.current ?? 0;
    await this.prisma.account.update({
      where: { id: accountId },
      data: { balance },
    });

    return { message: `Synced ${transactions.length} transactions` };
  }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  Configuration,
  PlaidApi,
  PlaidEnvironments,
  Products,
  CountryCode,
} from 'plaid';

@Injectable()
export class PlaidService {
  private plaidClient: PlaidApi;
  constructor(private readonly prisma: PrismaService) {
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
    accountName: string,
  ) {
    const exchangeResponse = await this.plaidClient.itemPublicTokenExchange({
      public_token: publicToken,
    });

    const accessToken = exchangeResponse.data.access_token;
    const itemId = exchangeResponse.data.item_id;

    const account = await this.prisma.account.create({
      data: {
        userId,
        accountName,
        balance: 0,
        plaidAccessToken: accessToken,
      },
    });
  }
}

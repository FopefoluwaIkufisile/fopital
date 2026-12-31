import api from "../axios";

export const createAccount = async (body: {
  accountName: string;
  balance?: number;
}) => {
  const result = await api.post<{ message: string; accountName: string }>(
    `/accounts`,
    body,
  );

  const data = result.data;
  return data;
};

export const getAllAccounts = async () => {
  const result = await api.get<{
    accounts: {
      id: string;
      accountName: string;
      balance: string;
      userId: string;
      createdAt: string;
    }[];
  }>(`/accounts`);

  const data = result.data;
  return data.accounts;
};

export const getAccount = async (id: string) => {
  const result = await api.get<{
    account: {
      id: string;
      accountName: string;
      balance: string;
      userId: string;
      createdAt: string;
      isLinked: boolean;
    };
  }>(`/accounts/${id}`);

  const data = result.data;
  return data.account;
};

export const updateAccount = async (
  id: string,
  body: {
    accountName?: string;
    balance?: number;
  },
) => {
  const result = await api.patch<{
    message: string;
    account: {
      id: string;
      accountName: string;
      balance: string;
      userId: string;
      createdAt: string;
    };
  }>(`/accounts/${id}`, body);

  const data = result.data;
  return data;
};

export const deleteAccount = async (id: string) => {
  const result = await api.delete<{ message: string }>(`/accounts/${id}`);
  const data = result.data;

  return data;
};

export const syncAccount = async (accountId: string) => {
  const result = await api.post<{
    added: number;
    modified: number;
    removed: number;
  }>("/plaid/sync-transactions", { accountId });

  return result.data;
};

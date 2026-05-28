import api from "../axios";

export const createTransaction = async (
  accountId: string,
  body: {
    description?: string;
    transactionType: "INCOME" | "EXPENSE";
    amount: number;
    category?: string;
  },
) => {
  const result = await api.post<{ message: string; transaction: string }>(
    `/accounts/${accountId}/transactions`,
    body,
  );

  const data = result.data;
  return data;
};

export const getAllTransactions = async () => {
  const result = await api.get<{
    transactions: {
      id: string;
      accountId: string;
      amount: string;
      description: string;
      transactionType: "INCOME" | "EXPENSE";
      category: string;
      createdAt: string;
    }[];
  }>(`/transactions`);

  const data = result.data;
  return data.transactions;
};

export const getAccountTransactions = async (accountId: string) => {
  const result = await api.get<{
    transactions: {
      id: string;
      accountId: string;
      amount: string;
      description: string;
      transactionType: "INCOME" | "EXPENSE";
      category: string;
      createdAt: string;
    }[];
  }>(`accounts/${accountId}/transactions`);
  return result.data.transactions;
};

export const getTransaction = async (id: string) => {
  const result = await api.get<{
    transaction: {
      id: string;
      accountId: string;
      amount: string;
      description: string;
      transactionType: "INCOME" | "EXPENSE";
      category: string;
      createdAt: string;
    };
  }>(`/transactions/${id}`);

  const data = result.data;
  return data.transaction;
};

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

export const getAllTransactions = async (params?: {
  page?: number;
  limit?: number;
  accountId?: string;
  transactionType?: "INCOME" | "EXPENSE";
  category?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
}) => {
  const query = new URLSearchParams();
  if (params?.page) query.append("page", params.page.toString());
  if (params?.limit) query.append("limit", params.limit.toString());
  if (params?.accountId) query.append("accountId", params.accountId);
  if (params?.transactionType)
    query.append("transactionType", params.transactionType);
  if (params?.category) query.append("category", params.category);
  if (params?.search) query.append("search", params.search);
  if (params?.startDate) query.append("startDate", params.startDate);
  if (params?.endDate) query.append("endDate", params.endDate);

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
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>(`/transactions?${query.toString()}`);

  const data = result.data;
  return data;
};

export const getAccountTransactions = async (
  accountId: string,
  params?: { limit?: number },
) => {
  const query = new URLSearchParams();
  if (params?.limit) query.append("limit", params.limit.toString());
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
  }>(`accounts/${accountId}/transactions?${query.toString()}`);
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

export const getCategories = async () => {
  const result = await api.get<{ categories: string[] }>(
    "/transaction/categories",
  );
  return result.data.categories;
};

export const updateTransactionCategory = async (
  id: string,
  category: string,
) => {
  const result = await api.patch(`/transactions/${id}/category`, { category });
  return result.data;
};

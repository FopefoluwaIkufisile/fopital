import api from "../axios";

type Budget = {
  id: string;
  createdAt: string;
  userId: string;
  category: string;
  amount: string;
  startAt: string;
  endAt: string;
};

export const createBudget = async (body: {
  category: string;
  amount: number;
  startAt: string;
  endAt: string;
}) => {
  const result = await api.post<{ message: string; budget: Budget }>(
    `/budgets`,
    body,
  );

  const data = result.data;
  return data;
};

export const getAllBudgets = async () => {
  const result = await api.get<{
    budgets: Budget[];
  }>(`/budgets`);

  const data = result.data;
  return data.budgets;
};

export const getBudget = async (id: string) => {
  const result = await api.get<{
    budget: Budget;
  }>(`/budgets/${id}`);

  const data = result.data;
  return data.budget;
};

export const updateBudget = async (
  id: string,
  body: {
    category?: string;
    amount?: number;
    startAt?: string;
    endAt?: string;
  },
) => {
  const result = await api.patch<{
    message: string;
    budget: Budget;
  }>(`/budgets/${id}`, body);

  const data = result.data;
  return data;
};

export const deleteBudget = async (id: string) => {
  const result = await api.delete<{ message: string }>(`/budgets/${id}`);
  const data = result.data;

  return data;
};

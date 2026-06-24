import { da } from "date-fns/locale";
import api from "../axios";

type BudgetProgressRow = {
  category: string;
  limit: string | number;
  spent: string | number;
  remaining: number;
};

export const getNetWorth = async () => {
  const result = await api.get<{ netWorth: string }>(`/analytics/netWorth`);
  const data = result.data;

  return data.netWorth;
};
export const getAllIncomeAndExpenses = async (month: string, year: string) => {
  const result = await api.get<{
    incomeSum: { _sum: { amount: string } };
    expenseSum: { _sum: { amount: string } };
  }>(`/analytics/incomeAndExpense?month=${month}&year=${year}`);
  const data = result.data;

  return data;
};
export const getAccountIncomeAndExpenses = async (
  month: string,
  year: string,
  accountId: string,
) => {
  const result = await api.get<{
    incomeSum: { _sum: { amount: string } };
    expenseSum: { _sum: { amount: string } };
  }>(
    `/analytics/account/${accountId}/incomeAndExpense?month=${month}&year=${year}`,
  );
  const data = result.data;

  return data;
};

export const getAllSpendingByCategory = async (month: string, year: string) => {
  const result = await api.get<{
    categories: { _sum: { amount: string }; category: string }[];
  }>(`/analytics/spendingByCategory?month=${month}&year=${year}`);
  const data = result.data;

  return data.categories;
};

export const getAccountSpendingByCategory = async (
  month: string,
  year: string,
  accountId: string,
) => {
  const result = await api.get<{
    categories: { _sum: { amount: string }; category: string }[];
  }>(
    `/analytics/account/${accountId}/spendingByCategory?month=${month}&year=${year}`,
  );
  const data = result.data;

  return data.categories;
};

export const getAllMonthlySpending = async () => {
  const result = await api.get<
    { month: number; year: number; expenses: number | string }[]
  >(`/analytics/monthlySpending`);
  const data = result.data;

  return data;
};

export const getAccountMonthlySpending = async (accountId: string) => {
  const result = await api.get<
    { month: number; year: number; expenses: number | string }[]
  >(`/analytics/account/${accountId}/monthlySpending`);
  const data = result.data;

  return data;
};

export const getBudgetProgress = async () => {
  const result = await api.get<{
    results: BudgetProgressRow[];
  }>(`/analytics/budgetProgress`);
  const data = result.data;

  return data.results;
};

export const getPastMonthsIncomeAndExpense = async (params?: {
  accountId?: string;
}) => {
  const query = new URLSearchParams();
  if (params?.accountId) query.append("accountId", params.accountId);
  const result = await api.get<
    {
      month: number;
      year: number;
      income: number;
      expense: number;
    }[]
  >(`analytics/pastMonthsIncomeAndExpense?${query.toString()}`);

  const data = result.data;

  return data;
};

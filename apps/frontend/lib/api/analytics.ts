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
export const getIncomeAndExpenses = async (
  month: string,
  year: string,
  params?: { accountId?: string },
) => {
  const url = `/analytics/incomeAndExpense?month=${month}&year=${year}${
    params?.accountId ? `&accountId=${params.accountId}` : ""
  }`;
  const result = await api.get<{
    incomeSum: { _sum: { amount: string } };
    expenseSum: { _sum: { amount: string } };
  }>(url);
  const data = result.data;

  return data;
};

export const getSpendingByCategory = async (
  month: string,
  year: string,
  params?: { accountId?: string },
) => {
  const url = `/analytics/spendingByCategory?month=${month}&year=${year}${
    params?.accountId ? `&accountId=${params.accountId}` : ""
  }`;
  const result = await api.get<{
    categories: { _sum: { amount: string }; category: string }[];
  }>(url);
  const data = result.data;

  return data.categories;
};

export const getMonthlySpending = async (params?: {
  accountId?: string;
  year?: string;
}) => {
  const query = new URLSearchParams();
  if (params?.accountId) query.append("accountId", params.accountId);
  if (params?.year) query.append("year", params.year);

  const result = await api.get<
    { month: number; year: number; expenses: number | string }[]
  >(`/analytics/monthlySpending?${query.toString()}`);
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
  year?: string;
}) => {
  const query = new URLSearchParams();
  if (params?.accountId) query.append("accountId", params.accountId);
  if (params?.year) query.append("year", params.year);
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

export const getMonthOverMonthCategoryComparison = async (params?: {
  accountId?: string;
  year?: string;
  month?: string;
}) => {
  const query = new URLSearchParams();
  if (params?.accountId) query.append("accountId", params.accountId);
  if (params?.year) query.append("year", params.year);
  if (params?.month) query.append("month", params.month);
  const result = await api.get<
    { category: string; thisMonth: number; lastMonth: number; change: number }[]
  >(`analytics/monthByMonthCategory?${query.toString()}`);

  const data = result.data;

  return data;
};

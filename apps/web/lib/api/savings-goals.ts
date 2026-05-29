import api from "../axios";

type SavingsGoal = {
  id: string;
  createdAt: string;
  accountId: string | null;
  userId: string;
  currentAmount: string;
  targetAmount: string;
  deadline: string;
  savingGoalName: string;
};

export const createSavingsGoal = async (body: {
  savingGoalName: string;
  currentAmount: number;
  targetAmount: number;
  deadline: string;
}) => {
  const result = await api.post<{ message: string; savingsGoal: SavingsGoal }>(
    `/savings-goals`,
    body,
  );

  const data = result.data;
  return data;
};

export const createSavingsGoalForAccount = async (
  accountId: string,
  body: {
    savingGoalName: string;
    currentAmount: number;
    targetAmount: number;
    deadline: string;
  },
) => {
  const result = await api.post<{ message: string; savingsGoal: SavingsGoal }>(
    `/savings-goals/account/${accountId}`,
    body,
  );

  const data = result.data;
  return data;
};

export const getAllSavingsGoals = async () => {
  const result = await api.get<{
    savingsGoal: SavingsGoal[];
  }>(`/savings-goals`);

  const data = result.data;
  return data.savingsGoal;
};

export const getAllSavingsGoalsPerAccount = async (accountId: string) => {
  const result = await api.get<{
    savingsGoal: SavingsGoal[];
  }>(`/savings-goals/account/${accountId}`);

  const data = result.data;
  return data.savingsGoal;
};

export const getSavingsGoal = async (id: string) => {
  const result = await api.get<{
    savingsGoal: SavingsGoal;
  }>(`/savings-goals/${id}`);

  const data = result.data;
  return data.savingsGoal;
};

export const updateSavingsGoal = async (
  id: string,
  body: {
    savingGoalName?: string;
    currentAmount?: number;
    targetAmount?: number;
    deadline?: string;
  },
) => {
  const result = await api.patch<{
    message: string;
    savingsGoal: SavingsGoal;
  }>(`/savings-goals/${id}`, body);

  const data = result.data;
  return data;
};

export const deleteSavingsGoal = async (id: string) => {
  const result = await api.delete<{ message: string }>(`/savings-goals/${id}`);
  const data = result.data;

  return data;
};

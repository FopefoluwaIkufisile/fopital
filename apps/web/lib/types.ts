// Centralized API response and domain types used by the web app

export type Account = {
  id: string;
  accountName: string;
  balance: string;
  userId: string;
  createdAt: string;
};

export type CreateAccountResponse = { message: string; accountName: string };
export type GetAccountsResponse = { accounts: Account[] };
export type GetAccountResponse = { account: Account };
export type UpdateAccountResponse = { message: string; account: Account };
export type DeleteResponse = { message: string };

export type Transaction = {
  id: string;
  accountId: string;
  amount: string;
  description: string;
  transactionType: "INCOME" | "EXPENSE";
  category: string;
  createdAt: string;
};

export type CreateTransactionResponse = {
  message: string;
  transaction: string;
};
export type GetTransactionsResponse = { transactions: Transaction[] };
export type GetTransactionResponse = { transaction: Transaction };

export type Budget = {
  id: string;
  createdAt: string;
  userId: string;
  category: string;
  amount: string;
  startAt: string;
  endAt: string;
};
export type CreateBudgetResponse = { message: string; budget: Budget };
export type GetBudgetsResponse = { budgets: Budget[] };
export type GetBudgetResponse = { budget: Budget };
export type UpdateBudgetResponse = { message: string; budget: Budget };

export type SavingsGoal = {
  id: string;
  createdAt: string;
  accountId: string | null;
  userId: string;
  currentAmount: string;
  targetAmount: string;
  deadline: string;
  savingGoalName: string;
};
export type CreateSavingsGoalResponse = {
  message: string;
  savingsGoal: SavingsGoal;
};
export type GetSavingsGoalsResponse = { savingsGoal: SavingsGoal[] };
export type GetSavingsGoalResponse = { savingsGoal: SavingsGoal };
export type UpdateSavingsGoalResponse = {
  message: string;
  savingsGoal: SavingsGoal;
};

// Auth
export type RegisterResponse = { message: string; id: string };
export type LoginResponse = { accessToken: string; refreshToken: string };
export type RefreshResponse = { accessToken: string };
export type LogoutResponse = { message: string };
export type AuthMe = { userId: string; email: string };

// Analytics
export type SumAmount = { _sum: { amount: string | number | null } };
export type IncomeExpenseResponse = {
  incomeSum: SumAmount;
  expenseSum: SumAmount;
};
export type CategoryRow = {
  category: string;
  _sum: { amount: string | number | null };
};
export type MonthlySpendingRow = {
  month: number;
  year: number;
  expenses: number | string;
};
export type BudgetProgressRow = {
  category: string;
  limit: string | number;
  spent: string | number;
  remaining: number;
};
export type NetWorthResponse = { netWorth: number | string };

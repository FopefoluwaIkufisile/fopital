import { z } from "zod";

export const createTransactionSchema = z.object({
  accountId: z.string().min(1, "Please select an account"),
  description: z.string().min(2, "Description must have at least 2 characters"),
  amount: z.number().positive("Amount must be greater than 0"),
  transactionType: z.enum(["INCOME", "EXPENSE"]),
  category: z.string().min(1, "Category is required"),
  createdAt: z.string().optional(),
});

export type createTransactionData = z.infer<typeof createTransactionSchema>;

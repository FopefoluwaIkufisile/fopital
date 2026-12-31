import { z } from "zod";

export const createAccountSchema = z.object({
  accountName: z
  .string()
  .min(2, "Account name must have at least two Characters"),
  balance: z.number().gte(0).optional(),
});

export const updateAccountSchema = z.object({
  accountName: z
  .string()
  .min(2, "Account name must have at least two Characters"),
  balance: z
  .string()
  .trim()
  .transform((value) => (value === "" ? undefined : Number(value)))
  .pipe(z.number().gte(0).optional()),
});

export type updateAccountData = z.infer<typeof updateAccountSchema>;
export type createAccountData = z.infer<typeof createAccountSchema>;
export type updateAccountInput = z.input<typeof updateAccountSchema>;

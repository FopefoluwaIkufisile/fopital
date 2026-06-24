type BankFormat = "RBC" | "SCOTIA" | "FOPITAL" | "UNKNOWN";

export const detectBankFormat = (headers: string[]): BankFormat => {
  if (headers.includes("CAD$")) return "RBC";
  if (headers.includes("Sub-description")) return "SCOTIA";
  if (headers.includes("Type")) return "FOPITAL"; // our own export format
  return "UNKNOWN";
};

type NormalizedTransaction = {
  description: string;
  amount: number;
  transactionType: "INCOME" | "EXPENSE";
  category?: string;
  createdAt: string;
};

export const normalizeRBC = (row: any): NormalizedTransaction => ({
  description: `${row["Description 1"]} ${row["Description 2"] ?? ""}`
    .trim()
    .toLocaleLowerCase(),
  amount: Math.abs(parseFloat(row["CAD$"])),
  transactionType: parseFloat(row["CAD$"]) < 0 ? "EXPENSE" : "INCOME",
  createdAt: new Date(row["Transaction Date"]).toISOString(),
});

export const normalizeScotia = (row: any): NormalizedTransaction => ({
  description: `${row["Description"]} ${row["Sub-description"] ?? ""}`
    .trim()
    .toLocaleLowerCase(),
  amount: Math.abs(parseFloat(row["Amount"])),
  transactionType:
    row["Type of Transaction"] === "Debit" ? "EXPENSE" : "INCOME",
  createdAt: new Date(row["Date"]).toISOString(),
});

export const normalizeFopital = (row: any): NormalizedTransaction => ({
  description: row["Description"],
  amount: Math.abs(parseFloat(row["Amount"])),
  transactionType: row["Type"] as "INCOME" | "EXPENSE",
  category: row["Category"],
  createdAt: new Date(row["Date"]).toISOString(),
});

type BankFormat =
  | "RBC"
  | "SCOTIA"
  | "FOPITAL"
  | "UNKNOWN"
  | "PCFINANCIAL"
  | "BMO"
  | "WS";

export const detectBankFormat = (headers: string[]): BankFormat => {
  if (headers.includes("CAD$")) return "RBC";
  if (headers.includes("Sub-description")) return "SCOTIA";
  if (headers.includes("Card Holder Name")) return "PCFINANCIAL";
  if (headers.includes("First Bank Card")) return "BMO";
  if (headers.includes("net_cash_amount")) return "WS";
  if (headers.includes("Type")) return "FOPITAL"; // our own export format
  return "UNKNOWN";
};

export type NormalizedTransaction = {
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

export const normalizePcFinancial = (row: any): NormalizedTransaction => ({
  description: (row["Description"] ?? "").trim().toLocaleLowerCase(),
  amount: Math.abs(parseFloat(row["Amount"])),
  transactionType: parseFloat(row["Amount"]) < 0 ? "EXPENSE" : "INCOME",
  createdAt: new Date(`${row["Date"]} ${row["Time"]}`).toISOString(),
});
export const normalizeBMO = (row: any): NormalizedTransaction => {
  const rawDate = row["Date Posted"] ?? "";
  const year = rawDate.slice(0, 4);
  const month = rawDate.slice(4, 6);
  const day = rawDate.slice(6, 8);

  return {
    description: (row["Description"] ?? row[" Description"] ?? "")
      .replace(/^\[.*?\]/, "")
      .trim()
      .toLowerCase(),
    amount: Math.abs(
      parseFloat(
        (row["Transaction Amount"] ?? row[" Transaction Amount"] ?? "0").trim(),
      ),
    ),
    transactionType: row["Transaction Type"] === "DEBIT" ? "EXPENSE" : "INCOME",
    createdAt: new Date(`${year}-${month}-${day}`).toISOString(),
  };
};

export const normalizeWealthsimple = (row: any): NormalizedTransaction | null => {
  const amount = parseFloat(row["net_cash_amount"] ?? "0");
  const activityType = (
    row["activity_sub_type"] ??
    row["activity_type"] ??
    ""
  ).trim();
  if (row["activity_type"] === "Trade") return null;

  const description =
    activityType === "E_TRFOUT"
      ? "E-Transfer Sent"
      : activityType === "E_TRFIN"
        ? "E-Transfer Received"
        : activityType === "TRANSFER"
          ? "Transfer"
          : activityType === "EFT"
            ? "Electronic Fund Transfer"
            : activityType === "TRANSFER_TF"
              ? "Internal Transfer"
              : activityType === "-"
                ? "Interest"
                : (row["name"] ?? activityType ?? "Wealthsimple Transaction")
                    .trim()
                    .toLowerCase();

  return {
    description,
    amount: Math.abs(amount),
    transactionType: amount < 0 ? "EXPENSE" : "INCOME",
    createdAt: new Date(row["transaction_date"]).toISOString(),
  };
};

export const normalizeFopital = (row: any): NormalizedTransaction => ({
  description: row["Description"],
  amount: Math.abs(parseFloat(row["Amount"])),
  transactionType: row["Type"] as "INCOME" | "EXPENSE",
  category: row["Category"],
  createdAt: new Date(row["Date"]).toISOString(),
});

type BankFormat =
  | "RBC"
  | "SCOTIA"
  | "FOPITAL"
  | "UNKNOWN"
  | "PCFINANCIAL"
  | "BMO"
  | "WS"
  | "WS_CHEQUING";

export const detectBankFormat = (headers: string[]): BankFormat => {
  if (headers.includes("CAD$")) return "RBC";
  if (headers.includes("Sub-description")) return "SCOTIA";
  if (headers.includes("Card Holder Name")) return "PCFINANCIAL";
  if (headers.includes("First Bank Card")) return "BMO";
  if (headers.includes("net_cash_amount")) return "WS";
  if (
    ["transaction_date", "transaction_type", "amount", "status", "payee"].every(
      (header) => headers.includes(header),
    )
  ) return "WS_CHEQUING";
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

export const normalizeWealthsimpleChequing = (
  row: any,
): NormalizedTransaction | null => {
  if (row["status"]?.trim().toLowerCase() !== "completed") return null;

  const rawAmount = row["amount"]?.trim() ?? "";
  const amount = rawAmount ? Number(rawAmount) : NaN;
  const date = row["transaction_date"]?.trim() ?? "";
  const createdAt = new Date(date).toISOString();

  if (createdAt.slice(0, 10) !== date) throw new Error();

  return {
    description: (
      row["payee"]?.trim() ||
      row["transaction_sub_type"]?.trim() ||
      row["transaction_type"]
    ).toLowerCase(),
    amount: Math.abs(amount),
    transactionType: amount < 0 ? "EXPENSE" : "INCOME",
    createdAt,
  };
};

export const normalizeFopital = (row: any): NormalizedTransaction => ({
  description: row["Description"],
  amount: Math.abs(parseFloat(row["Amount"])),
  transactionType: row["Type"] as "INCOME" | "EXPENSE",
  category: row["Category"],
  createdAt: new Date(row["Date"]).toISOString(),
});

export const normalizeTransactions = (
  rows: Record<string, string>[],
  headers: string[],
): NormalizedTransaction[] => {
  const format = detectBankFormat(headers);

  if (format === "UNKNOWN") throw new Error("Unsupported CSV format");

  return rows
    .map((row, i) => {
      try {
        const normalized =
          format === "RBC"
            ? normalizeRBC(row)
            : format === "SCOTIA"
              ? normalizeScotia(row)
              : format === "PCFINANCIAL"
                ? normalizePcFinancial(row)
                : format === "BMO"
                  ? normalizeBMO(row)
                  : format === "WS"
                    ? normalizeWealthsimple(row)
                    : format === "WS_CHEQUING"
                      ? normalizeWealthsimpleChequing(row)
                      : normalizeFopital(row);

        if (normalized && !Number.isFinite(normalized.amount)) throw new Error();
        if (
          normalized &&
          normalized.transactionType !== "INCOME" &&
          normalized.transactionType !== "EXPENSE"
        ) throw new Error();

        return normalized;
      } catch {
        throw new Error(`Invalid transaction on row ${i + 2}`);
      }
    })
    .filter((row): row is NormalizedTransaction => row !== null);
};

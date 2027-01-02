import { describe, test, expect } from "vitest";
import Papa from "papaparse";
import { detectBankFormat, normalizeTransactions } from "../helpers/bank-adapt";

describe("Transaction imports", () => {
  const row = {
    transaction_date: "2026-12-20",
    transaction_time: "10:30:00",
    account_number: "demo-account",
    account_name: "Chequing",
    account_type: "Chequing",
    transaction_type: "Purchase",
    transaction_sub_type: "Card",
    status: "Completed",
    payee: "Demo Cafe",
    payee_email: "demo@example.test",
    amount: "-5.50",
    currency: "CAD",
    notes: "",
    tags: "",
  };
  const headers = Object.keys(row);

  test("should detect both Wealthsimple formats", () => {
    expect(detectBankFormat(headers)).toBe("WS_CHEQUING");
    expect(detectBankFormat(["transaction_date", "net_cash_amount"])).toBe("WS");
  });

  test("should import completed chequing transactions", () => {
    const result = Papa.parse<Record<string, string>>(
      [headers.join(","), Object.values(row).join(",")].join("\n"),
      { header: true },
    );
    expect(result.errors).toEqual([]);
    expect(normalizeTransactions(result.data, result.meta.fields ?? [])).toEqual([
      {
        description: "demo cafe",
        amount: 5.5,
        transactionType: "EXPENSE",
        createdAt: "2026-12-20T00:00:00.000Z",
      },
    ]);
  });

  test("should identify income when the payee is empty", () => {
    const income = {
      ...row,
      amount: "50",
      payee: "",
      transaction_sub_type: "",
      transaction_type: "Deposit",
    };
    expect(normalizeTransactions([income], headers)).toEqual([
      {
        description: "deposit",
        amount: 50,
        transactionType: "INCOME",
        createdAt: "2026-12-20T00:00:00.000Z",
      },
    ]);
  });

  test("should skip non-completed transactions", () => {
    expect(normalizeTransactions([
      { ...row, status: "Pending" },
      { ...row, status: "Failed" },
    ], headers)).toEqual([]);
  });

  test("should reject unsupported CSV files", () => {
    expect(() => normalizeTransactions([], ["unknown"])).toThrow("Unsupported CSV format");
  });

  test.each(["", "invalid", "2026-02-30"])("should reject an invalid date", (date) => {
    expect(() => normalizeTransactions([
      { ...row, transaction_date: date },
    ], headers)).toThrow("Invalid transaction on row 2");
  });

  test("should reject an invalid amount", () => {
    expect(() => normalizeTransactions([{ ...row, amount: "" }], headers)).toThrow("Invalid transaction on row 2");
  });

  test("should still import the original Wealthsimple format", () => {
    const original = {
      transaction_date: "2026-12-20",
      net_cash_amount: "20",
      activity_type: "EFT",
    };
    expect(normalizeTransactions([original], Object.keys(original))).toEqual([
      {
        description: "Electronic Fund Transfer",
        amount: 20,
        transactionType: "INCOME",
        createdAt: "2026-12-20T00:00:00.000Z",
      },
    ]);
  });

  test("should reject a malformed RBC row", () => {
    const invalid = {
      "Transaction Date": "",
      "Description 1": "Demo Grocery",
      "Description 2": "",
      "CAD$": "-30",
    };
    expect(() => normalizeTransactions([invalid], Object.keys(invalid))).toThrow("Invalid transaction on row 2");
  });
});

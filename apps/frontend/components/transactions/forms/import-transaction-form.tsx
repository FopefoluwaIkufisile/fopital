import { Button } from "@/components/ui/button";
import React, { useState } from "react";
import api from "@/lib/axios";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { ErrorText } from "@/components/ui/error-text";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import Papa from "papaparse";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/context/auth-context";
import { getAllAccounts } from "@/lib/api/accounts";
import {
  detectBankFormat,
  normalizeFopital,
  normalizeRBC,
  normalizeScotia,
  normalizePcFinancial,
  normalizeBMO,
  normalizeWealthsimple,
  NormalizedTransaction,
} from "@/lib/helpers/bank-adapt";

function ImportTransactionForm({
  close,
  id,
}: {
  close: () => void;
  id?: string;
}) {
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");
  const [importProgress, setImportProgress] = useState(0);
  const [importResult, setImportResult] = useState<{
    succeeded: number;
    rejected: number;
  } | null>(null);
  const [importing, setImporting] = useState(false);
  const [useAiCategorization, setUseAiCategorization] = useState(false);
  const aiAvailable =
    process.env.NEXT_PUBLIC_ENABLE_GEMINI_CATEGORIZATION === "true";
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const { isInitialized, accessToken } = useAuth();

  const { data: accountData } = useQuery({
    queryKey: ["all-accounts"],
    queryFn: async () => getAllAccounts(),
    enabled: isInitialized && !!accessToken,
  });
  const chunkArray = <T,>(arr: T[], size: number): T[][] => {
    const chunks = [];
    for (let i = 0; i < arr.length; i += size) {
      chunks.push(arr.slice(i, i + size));
    }
    return chunks;
  };
  const onSubmit = async () => {
    try {
      setImporting(true);
      const format = detectBankFormat(Object.keys(parsedRows[0] ?? {}));

      const normalizedRows = parsedRows
        .map((row) =>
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
                    : normalizeFopital(row),
        )
        .filter((row): row is NormalizedTransaction => row !== null);
      const accountId = id ?? selectedAccountId;
      const chunks = chunkArray(normalizedRows, 200);

      const results = { succeeded: 0, rejected: 0 };
      for (let i = 0; i < chunks.length; i++) {
        const response = await api.post(
          `accounts/${accountId}/transactions/bulk`,
          {
            transactions: chunks[i],
            useAiCategorization: aiAvailable && useAiCategorization,
          },
        );
        results.succeeded += response.data.succeeded;
        results.rejected += response.data.rejected;
        setImportProgress(Math.round(((i + 1) / chunks.length) * 100));
      }
      setImportResult(results);

      await queryClient.invalidateQueries({
        queryKey: ["recent-transactions", accountId],
      });
      await queryClient.invalidateQueries({
        queryKey: ["monthly-spending", accountId],
      });
      await queryClient.invalidateQueries({
        queryKey: ["spending-by-category", accountId],
      });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setServerError(error.response?.data?.message ?? "Something went wrong");
      } else {
        setServerError("Something went wrong");
      }
    } finally {
      setImporting(false);
    }
  };

  return (
    <form
      id="import-transaction-form"
      onSubmit={onSubmit}
      className="space-y-4"
    >
      {!importing && !id && (
        <Select
          onValueChange={setSelectedAccountId}
          value={selectedAccountId}
          required
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select Account" />
          </SelectTrigger>
          <SelectContent>
            {accountData?.map((account) => (
              <SelectItem value={account.id} key={account.id}>
                {account.accountName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      <FieldGroup>
        {!importing && !importResult && (
          <Input
            id="csv-file"
            type="file"
            accept=".csv"
            className="h-10"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;

              const reader = new FileReader();
              reader.onload = (event) => {
                let csvText = event.target?.result as string;

                // Strip metadata rows for BMO
                if (csvText.includes("First Bank Card")) {
                  const lines = csvText.split("\n");
                  const headerIndex = lines.findIndex((line) =>
                    line.includes("First Bank Card"),
                  );
                  csvText = lines.slice(headerIndex).join("\n");
                }

                // Strip metadata rows for Wealthsimple
                if (csvText.includes("transaction_date")) {
                  const lines = csvText.split("\n");
                  const headerIndex = lines.findIndex((line) =>
                    line.includes("transaction_date"),
                  );
                  csvText = lines.slice(headerIndex).join("\n");
                }

                // Strip footer row for Wealthsimple
                if (csvText.includes("As of")) {
                  const lines = csvText.split("\n");
                  csvText = lines
                    .filter((line) => !line.includes("As of"))
                    .join("\n");
                }
                const result = Papa.parse(csvText, {
                  header: true,
                  skipEmptyLines: true,
                  delimiter: "",
                });
                setParsedRows(result.data as any[]);
              };
              reader.readAsText(file);
            }}
          />
        )}
        {!importing && !importResult && parsedRows.length > 0 && (
          <div className="max-h-60 overflow-auto border border-[#1A1A1A] rounded">
            <h1 className="ml-2 text-md mb-2">Preview</h1>
            <p className="text-sm text-gray-400">
              {parsedRows.length} transactions found
            </p>
            <table className="w-full text-sm min-w-125">
              <thead>
                <tr className="border-b border-[#1A1A1A]">
                  <th className="p-2 text-left">Description</th>
                  <th className="p-2 text-left">Amount</th>
                  <th className="p-2 text-left">Type</th>
                  <th className="p-2 text-left">Category</th>
                  <th className="p-2 text-left">Date</th>
                </tr>
              </thead>
              <tbody>
                {parsedRows.map((row, i) => {
                  const format = detectBankFormat(
                    Object.keys(parsedRows[0] ?? {}),
                  );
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
                              : normalizeFopital(row);

                  if (!normalized) {
                    return null;
                  }

                  return (
                    <tr key={i} className="border-b border-[#1A1A1A]">
                      <td className="p-2">{normalized.description}</td>
                      <td className="p-2">{normalized.amount}</td>
                      <td className="p-2">{normalized.transactionType}</td>
                      <td className="p-2">Uncategorized</td>
                      <td className="p-2">
                        {normalized.createdAt
                          ? new Date(normalized.createdAt).toLocaleDateString(
                              "en-CA",
                            )
                          : "-"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {importing && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Importing...</span>
              <span>{importProgress}%</span>
            </div>
            <div className="w-full bg-[#1A1A1A] rounded-full h-2">
              <div
                className="bg-[#8B1515] h-2 rounded-full transition-all duration-300"
                style={{ width: `${importProgress}%` }}
              />
            </div>
          </div>
        )}
        {importResult && (
          <>
            <p className="text-sm text-gray-400">
              {importResult.succeeded} imported
            </p>
            <p className="text-sm text-gray-400">
              {importResult.rejected} duplicates found and skipped
            </p>
          </>
        )}
        {aiAvailable && !importing && !importResult && (
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={useAiCategorization}
              onChange={(e) => setUseAiCategorization(e.target.checked)}
              className="mt-1 accent-[#8B1515]"
            />
            <div>
              <p>Use AI categorization</p>
              <p className="text-xs text-muted-foreground">
                Sends transaction descriptions and types to Google Gemini.
                Use synthetic demonstration data only.
              </p>
            </div>
          </label>
        )}
        <Button
          type="button"
          onClick={onSubmit}
          disabled={!!importResult || importing || parsedRows.length === 0}
          className="w-full cursor-pointer hover:bg-[#8B1515] h-10"
        >
          {importing ? "Importing..." : "Import Transactions"}
        </Button>
      </FieldGroup>

      {serverError && <ErrorText error={serverError} />}
    </form>
  );
}

export default ImportTransactionForm;

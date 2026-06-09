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
  const [importing, setImporting] = useState(false);
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const { isInitialized, accessToken } = useAuth();

  const { data: accountData } = useQuery({
    queryKey: ["all-accounts"],
    queryFn: async () => getAllAccounts(),
    enabled: isInitialized && !!accessToken,
  });
  const onSubmit = async () => {
    try {
      const isRBC = parsedRows[0] && "CAD$" in parsedRows[0];
      setImporting(true);
      for (const row of parsedRows) {
        const isRBCFormat = "CAD$" in row;
        try {
          const accountId = id ?? selectedAccountId;
          await api.post(`accounts/${accountId}/transactions`, {
            description: isRBCFormat
              ? `${row["Description 1"]} ${row["Description 2"] ?? ""}`.trim()
              : row.Description,
            amount: isRBCFormat
              ? Math.abs(parseFloat(row["CAD$"]))
              : parseFloat(row.Amount),
            transactionType: isRBCFormat
              ? parseFloat(row["CAD$"]) < 0
                ? "EXPENSE"
                : "INCOME"
              : row.Type,
            category: isRBCFormat ? "Uncategorized" : row.Category,
            createdAt: isRBCFormat
              ? new Date(row["Transaction Date"]).toISOString()
              : row.Date
                ? new Date(row.Date).toISOString()
                : undefined,
          });
        } catch (error) {
          if (axios.isAxiosError(error)) {
            setServerError(
              error.response?.data?.message ?? "Something went wrong",
            );
          } else {
            setServerError("Something went wrong");
          }
        }
      }
      await queryClient.invalidateQueries({ queryKey: ["transactions"] });
      close();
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
      {!id && (
        <Select onValueChange={setSelectedAccountId} value={selectedAccountId}>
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
              const csvText = event.target?.result as string;
              const result = Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                delimiter: "",
              });
              console.log(result.data);
              console.log("headers:", result.meta.fields);
              console.log("first row:", result.data[0]);
              console.log("total rows:", result.data.length);
              setParsedRows(result.data as any[]);
            };
            reader.readAsText(file);
          }}
        />
        {parsedRows.length > 0 && (
          <div className="max-h-60 overflow-auto border border-[#1A1A1A] rounded">
            <h1 className="ml-2 text-md mb-2">Preview</h1>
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
                  const isRBC = "CAD$" in row;
                  return (
                    <tr key={i} className="border-b border-[#1A1A1A]">
                      <td className="p-2">
                        {isRBC
                          ? `${row["Description 1"]} ${row["Description 2"] ?? ""}`.trim()
                          : row.Description}
                      </td>
                      <td className="p-2">
                        {isRBC ? row["CAD$"] : row.Amount}
                      </td>
                      <td className="p-2">
                        {isRBC
                          ? parseFloat(row["CAD$"]) < 0
                            ? "EXPENSE"
                            : "INCOME"
                          : row.Type}
                      </td>
                      <td className="p-2">
                        {isRBC ? "Uncategorized" : row.Category}
                      </td>
                      <td className="p-2">
                        {isRBC ? row["Transaction Date"] : row.Date}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <Button
          type="button"
          onClick={onSubmit}
          disabled={importing || parsedRows.length === 0}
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

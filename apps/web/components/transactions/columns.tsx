import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { getAccount } from "@/lib/api/accounts";

type Transaction = {
  id: string;
  accountId: string;
  description: string;
  amount: string;
  transactionType: "INCOME" | "EXPENSE";
  category: string;
  createdAt: string;
};

export const columns: ColumnDef<Transaction>[] = [
  {
    accessorKey: "description",
    header: "Description",
  },
  {
    accessorKey: "amount",
    header: "Amount",
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("amount"));
      const type = row.getValue("transactionType") as string;
      return (
        <span className={type === "INCOME" ? "text-green-400" : "text-red-400"}>
          {type === "INCOME" ? "+" : "-"}$
          {amount.toLocaleString("en-CA", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </span>
      );
    },
  },
  {
    accessorKey: "transactionType",
    header: "Type",
    cell: ({ row }) => {
      const type = row.getValue("transactionType") as string;
      return (
        <Badge
          className={
            type === "INCOME"
              ? "bg-green-900 text-green-400"
              : "bg-red-900 text-red-400"
          }
        >
          {type}
        </Badge>
      );
    },
  },
  {
    accessorKey: "category",
    header: "Category",
  },
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ row }) => {
      return new Date(row.getValue("createdAt")).toLocaleString("en-CA", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    },
  },
];

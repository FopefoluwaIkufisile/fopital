import { getAccount } from "@/lib/api/accounts";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";

function TransactionRow({
  transaction,
  accountId,
}: {
  transaction: {
    id: string;
    accountId: string;
    amount: string;
    description: string;
    transactionType: "INCOME" | "EXPENSE";
    category: string;
    createdAt: string;
  };
  accountId?: string;
}) {
  const { accessToken, isInitialized } = useAuth();
  const { data } = useQuery({
    queryKey: ["get-account"],
    queryFn: async () => getAccount(transaction.accountId),
    enabled: isInitialized && !!accessToken,
  });
  return (
    <div
      className="flex justify-between items-center py-3"
      key={transaction.id}
    >
      <div>
        <p className="font-medium text-lg">
          {transaction.description ?? transaction.category ?? "Transaction"}
          {accountId ? null : " - "} {accountId ? null : data?.accountName}
        </p>
        <p>
          {new Date(transaction.createdAt).toLocaleString("en-CA", {
            month: "long",
            weekday: "long",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "numeric",
            hour12: true,
          })}
        </p>
      </div>
      <p
        className={
          transaction.transactionType === "INCOME"
            ? "text-green-400"
            : "text-red-400"
        }
      >
        {transaction.transactionType === "INCOME" ? "+" : "-"}$
        {Number(transaction.amount).toLocaleString("en-CA", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </p>
    </div>
  );
}

export default TransactionRow;

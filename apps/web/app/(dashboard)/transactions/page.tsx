import Transactions from "@/components/transactions/transactions";
import { Suspense } from "react";

export default function TransactionsPage() {
  return (
    <Suspense>
      <Transactions />
    </Suspense>
  );
}

"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";

function AccountRow({
  account,
}: {
  account: {
    id: string;
    accountName: string;
    balance: string;
    userId: string;
    createdAt: string;
  };
}) {
  return (
    <Link
      href={`/accounts/${account.id}`}
      className="py-4 flex justify-between items-center hover:bg-[#1A1A1A] px-3 rounded-lg transition-colors cursor-pointer border-l-2 border-l-[#8B1515] pl-4"
    >
      <div className=" py-4 flex justify-between items-center w-full">
        <p className="text-lg">{account.accountName}</p>
        <div className="flex items-center gap-2">
          <p>
            $
            {Number(account.balance).toLocaleString("en-CA", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
          <ChevronRight size={16} className="text-gray-400" />
        </div>
      </div>
    </Link>
  );
}

export default AccountRow;

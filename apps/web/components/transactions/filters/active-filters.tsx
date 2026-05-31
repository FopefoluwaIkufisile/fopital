"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { getAllAccounts } from "@/lib/api/accounts";
import { X } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useQuery } from "@tanstack/react-query";

export function ActiveFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { isInitialized, accessToken } = useAuth();
  const { data } = useQuery({
    queryKey: ["all-accounts"],
    queryFn: getAllAccounts,
    enabled: !!accessToken && isInitialized,
  });
  const filters = [
    { key: "type", label: searchParams.get("type") },
    { key: "category", label: searchParams.get("category") },
    {
      key: "accountId",
      label: searchParams.get("accountId")
        ? (data?.find((a) => a.id === searchParams.get("accountId"))
            ?.accountName ?? searchParams.get("accountId"))
        : null,
    },
    {
      key: "search",
      label: searchParams.get("search")
        ? `"${searchParams.get("search")}"`
        : null,
    },
    {
      key: "date",
      label:
        searchParams.get("startDate") && searchParams.get("endDate")
          ? `${format(new Date(searchParams.get("startDate")!), "MMM d")} - ${format(new Date(searchParams.get("endDate")!), "MMM d")}`
          : null,
    },
  ].filter((f) => f.label !== null);

  const removeFilter = (key: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete(key);
    if (key === "date") {
      params.delete("startDate");
      params.delete("endDate");
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="flex gap-2">
      {filters.map((filter) => (
        <Badge
          key={filter.key}
          className="px-3 py-1 h-8 gap-2 flex items-center cursor-pointer hover:bg-[#8B1515] transition-colors"
        >
          {filter.label}
          <button
            onClick={() => removeFilter(filter.key)}
            className="cursor-pointer hover:opacity-70 ml-1"
          >
            <X size={14} />
          </button>
        </Badge>
      ))}
    </div>
  );
}

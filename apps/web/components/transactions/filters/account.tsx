"use client";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { getAllAccounts } from "@/lib/api/accounts";

export function Accounts() {
  const searchParam = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const params = new URLSearchParams(searchParam.toString());

  const { isInitialized, accessToken } = useAuth();
  const { data } = useQuery({
    queryKey: ["account"],
    queryFn: () => getAllAccounts(),
    enabled: isInitialized && !!accessToken,
  });

  const changeType = (value: string) => {
    if (value === "all") {
      params.delete("accountId");
    } else {
      params.set("accountId", value);
    }
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };
  return (
    <Select
      onValueChange={changeType}
      defaultValue={searchParam.get("accountId") ?? "all"}
    >
      <SelectTrigger className="w-45">
        <SelectValue placeholder="All Accounts"></SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="all">All Accounts</SelectItem>
          {data?.map((account) => (
            <SelectItem value={account.id} key={account.id}>
              {account.accountName}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

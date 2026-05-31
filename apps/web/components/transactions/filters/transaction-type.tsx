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

export function TransactionType() {
  const searchParam = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const params = new URLSearchParams(searchParam.toString());

  const changeType = (value: string) => {
    if (value === "all") {
      params.delete("type");
    } else {
      params.set("type", value);
    }
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };
  return (
    <Select
      onValueChange={changeType}
      defaultValue={searchParam.get("type") ?? "all"}
    >
      <SelectTrigger className="w-45">
        <SelectValue placeholder="All Types"></SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="all">All Types</SelectItem>
          <SelectItem value="INCOME">INCOME</SelectItem>
          <SelectItem value="EXPENSE">EXPENSE</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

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
import { getCategories } from "@/lib/api/transactions";

export function Category() {
  const searchParam = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const { isInitialized, accessToken } = useAuth();
  const { data } = useQuery({
    queryKey: ["category"],
    queryFn: () => getCategories(),
    enabled: isInitialized && !!accessToken,
  });

  const changeType = (value: string) => {
    const params = new URLSearchParams(searchParam.toString());
    if (value === "all") {
      params.delete("category");
    } else {
      params.set("category", value);
    }
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };
  return (
    <Select
      onValueChange={changeType}
      value={searchParam.get("category") ?? "all"}
    >
      <SelectTrigger className="w-45">
        <SelectValue placeholder="All Categories"></SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="all">All Categories</SelectItem>
          {data?.map((category) => (
            <SelectItem value={category} key={category}>
              {category}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

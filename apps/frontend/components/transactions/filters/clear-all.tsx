import { Button } from "@/components/ui/button";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function ClearAllFilters() {
  const searchParam = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const hasFilters =
    searchParam.toString().length > 0 && searchParam.toString() !== "page=1";
  return (
    hasFilters ? 
    <Button
      className="cursor-pointer border border-input bg-transparent"
      onClick={() => router.push(pathname)}
    >
      Clear All Filters
    </Button> : null
  )
}

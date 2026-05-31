import { Input } from "../../ui/input";
import { useState, useEffect } from "react";
import { useDebounce } from "use-debounce";
import { usePathname, useSearchParams, useRouter } from "next/navigation";

export function SearchFilter() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParam = useSearchParams();
  const [value, setValue] = useState(searchParam.get("search") ?? "");
  const [debouncedValue] = useDebounce(value, 500);

  useEffect(() => {
    const params = new URLSearchParams(searchParam.toString());

    if (debouncedValue) {
      params.set("search", debouncedValue);
    } else {
      params.delete("search");
    }

    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  }, [debouncedValue]);

  useEffect(() => {
    setValue(searchParam.get("search") ?? "");
  }, [searchParam]);
  return (
    <Input
      value={value}
      placeholder="Search transactions..."
      onChange={(e) => setValue(e.target.value)}
      className="flex-1"
    />
  );
}

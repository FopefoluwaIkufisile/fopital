import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { type DateRange } from "react-day-picker";
import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function DateRange() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>();

  const searchParam = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const onSelect = (range: DateRange | undefined) => {
    const params = new URLSearchParams(searchParam.toString());
    setDateRange(range);

    if (range?.from && range.to) {
      params.set("startDate", range.from.toISOString());
      params.set("endDate", range.to.toISOString());
    } else {
      params.delete("startDate");
      params.delete("endDate");
    }

    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button className="cursor-pointer border border-white bg-transparent">
          Date-Range
        </Button>
      </PopoverTrigger>
      <PopoverContent align="center" className="w-fit">
        <Calendar
          className="w-auto p-0"
          mode="range"
          selected={dateRange}
          numberOfMonths={2}
          onSelect={onSelect}
          modifiers={{ today: [] }}
          disabled={(date) => date > new Date()}
        />
      </PopoverContent>
    </Popover>
  );
}

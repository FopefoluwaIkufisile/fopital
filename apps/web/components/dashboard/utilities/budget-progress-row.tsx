"use client";

import { Field, FieldLabel } from "@/components/ui/field";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

function BudgetProgressRow({
  budget,
}: {
  budget: {
    category: string;
    limit: string | number;
    spent: string | number;
    remaining: number;
  };
}) {
  const percentage = (Number(budget.spent) / Number(budget.limit)) * 100;

  return (
    <Field className="space-y-2">
      <FieldLabel className="flex justify-between">
        <p>{budget.category}</p>
        <p>{Math.min(percentage, 100)}%</p>
      </FieldLabel>
      <Progress
        value={percentage}
        className={cn("h-5")}
        indicatorClassName={cn(
          percentage >= 80
            ? "bg-red-500"
            : percentage >= 50
              ? "bg-yellow-500"
              : "bg-green-500",
        )}
      />
    </Field>
  );
}

export default BudgetProgressRow;

"use client";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

function SavingsGoalsOverviewRow({
  savingsGoal,
}: {
  savingsGoal: {
    id: string;
    createdAt: string;
    accountId: string | null;
    userId: string;
    currentAmount: string;
    targetAmount: string;
    deadline: string;
    savingGoalName: string;
  };
}) {
  const percentage =
    (Number(savingsGoal.currentAmount) / Number(savingsGoal.targetAmount)) *
    100;

  return (
    <Field className="space-y-2">
      <FieldLabel className="flex justify-between">
        <p>{savingsGoal.savingGoalName}</p>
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
      <div className="flex justify-between">
        <p className="text-gray-400 text-sm">
          Due{" "}
          {new Date(savingsGoal.deadline).toLocaleString("default", {
            month: "long",
            weekday: "long",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "numeric",
            hour12: true,
          })}
        </p>
        <p>
          {savingsGoal.currentAmount} / {savingsGoal.targetAmount}
        </p>
      </div>
      <FieldDescription className="flex justify-between"></FieldDescription>
    </Field>
  );
}

export default SavingsGoalsOverviewRow;

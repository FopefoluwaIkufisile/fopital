import { cn } from "@/lib/utils";
import { BarChart3, Info } from "lucide-react";
import React from "react";

interface ChartEmptyStateProps {
  title?: string;
  description?: string;
  className?: string;
  minRecordsRequired?: number;
  currentRecordsCount?: number;
}

export const ChartEmptyState = ({
  title = "Not enough data yet",
  description = "We need a bit more data to map out this visual breakdown accurately.",
  className,
  minRecordsRequired,
  currentRecordsCount,
}: ChartEmptyStateProps) => {
  return (
    <div
      className={cn(
        "flex min-h-[300px] w-full flex-col items-center justify-center rounded-xl border border-[#1A1A1A] bg-[#0E0E0E] p-6 text-center transition-all",
        className,
      )}
    >
      {/* Decorative Icon Glow Area */}
      <div className="relative mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900/50 text-zinc-500 border border-zinc-800">
        <BarChart3 className="h-5 w-5 stroke-[1.5]" />
        <div className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#8B1515] text-white">
          <Info className="h-2.5 w-2.5" />
        </div>
      </div>

      {/* Messaging */}
      <h3 className="text-sm font-semibold text-zinc-200">{title}</h3>
      <p className="mt-1 max-w-[280px] text-xs text-zinc-500 leading-relaxed">
        {description}
      </p>

      {/* Optional Progress Track / Data Counter indicator */}
      {minRecordsRequired !== undefined &&
        currentRecordsCount !== undefined && (
          <div className="mt-5 w-full max-w-[200px]">
            <div className="flex justify-between text-[10px] font-medium text-zinc-500 mb-1.5">
              <span>Data point progress</span>
              <span>
                {currentRecordsCount} / {minRecordsRequired}
              </span>
            </div>
            <div className="h-1 w-full rounded-full bg-zinc-900 overflow-hidden border border-zinc-800/50">
              <div
                className="h-full bg-[#8B1515] rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${Math.min(
                    100,
                    (currentRecordsCount / minRecordsRequired) * 100,
                  )}%`,
                }}
              />
            </div>
          </div>
        )}
    </div>
  );
};

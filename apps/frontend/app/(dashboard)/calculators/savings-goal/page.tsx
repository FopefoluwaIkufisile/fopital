"use client";

import { CompoundInterestCustomTooltip } from "@/components/shared/custom-tooltip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function SavingsGoalCalculator() {
  const [targetGoal, setTargetGoal] = useState<number>(50000);
  const [principal, setPrincipal] = useState<number>(10000);
  const [rate, setRate] = useState<number>(5);
  const [years, setYears] = useState<number>(5);
  const [compoundingFrequency, setCompoundingFrequency] = useState<number>(1);
  const [viewMode, setViewMode] = useState<"yearly" | "monthly">("yearly");

  // Helper to determine the precise effective monthly interest factor
  function getMonthlyRateFactor() {
    const r = rate / 100;
    if (compoundingFrequency === 0) return Math.exp(r / 12) - 1; // Continuous
    if (compoundingFrequency === 1) return Math.pow(1 + r, 1 / 12) - 1; // Annual
    if (compoundingFrequency === 2) return Math.pow(1 + r / 2, 2 / 12) - 1; // Semi-Annual
    if (compoundingFrequency === 4) return Math.pow(1 + r / 4, 4 / 12) - 1; // Quarterly
    if (compoundingFrequency === 12) return r / 12; // Monthly
    if (compoundingFrequency === 365)
      return Math.pow(1 + r / 365, 365 / 12) - 1; // Daily
    return 0;
  }

  // Chronological simulation engine to project balances given a specific monthly addition
  function simulatePeriod(totalMonths: number, monthlyContribution: number) {
    let currentBalance = principal;
    let totalDeposits = principal;
    const monthlyRateFactor = getMonthlyRateFactor();

    for (let m = 1; m <= totalMonths; m++) {
      currentBalance *= 1 + monthlyRateFactor;
      currentBalance += monthlyContribution;
      totalDeposits += monthlyContribution;
    }

    const totalInterest = Math.max(0, currentBalance - totalDeposits);
    return {
      totalBalance: currentBalance,
      totalDeposits,
      totalInterest,
    };
  }

  // Calculate the precise monthly contribution needed to hit the target goal
  const totalMonths = years * 12;
  const monthlyRateFactor = getMonthlyRateFactor();

  // Future value of initial principal alone
  const fvPrincipal = principal * Math.pow(1 + monthlyRateFactor, totalMonths);

  // Remaining amount needed from monthly savings
  const amountNeededFromContributions = Math.max(0, targetGoal - fvPrincipal);

  // Calculate annuity factor: Sum((1 + r_m)^i) for i from 0 to totalMonths - 1
  let annuityFactor = 0;
  for (let i = 0; i < totalMonths; i++) {
    annuityFactor += Math.pow(1 + monthlyRateFactor, i);
  }

  const requiredMonthlyContribution =
    annuityFactor > 0 ? amountNeededFromContributions / annuityFactor : 0;

  // Final outcome datasets using the calculated requirement
  const {
    totalBalance: finalBalance,
    totalDeposits: totalContributions,
    totalInterest,
  } = simulatePeriod(totalMonths, requiredMonthlyContribution);

  const isGoalMetAlready = principal >= targetGoal;
  const interestPercentage =
    finalBalance > 0
      ? ((totalInterest / finalBalance) * 100).toFixed(1)
      : "0.0";

  const frequencyLabel =
    compoundingFrequency === 0
      ? "moment (instant)"
      : compoundingFrequency === 365
        ? "day"
        : compoundingFrequency === 12
          ? "month"
          : compoundingFrequency === 4
            ? "quarter"
            : compoundingFrequency === 2
              ? "semi annual"
              : "year";

  const periodicRateText =
    compoundingFrequency === 0
      ? "Continuous"
      : `${(rate / compoundingFrequency).toFixed(2)}%`;

  const totalSteps = viewMode === "yearly" ? years : years * 12;
  const chartData = Array.from({ length: totalSteps + 1 }, (_, i) => {
    const currentMonth = viewMode === "yearly" ? i * 12 : i;
    const data = simulatePeriod(currentMonth, requiredMonthlyContribution);

    return {
      name: viewMode === "yearly" ? `Year ${i}` : `Mo ${i}`,
      year: i,
      principal: Math.round(data.totalDeposits),
      interest: Math.round(data.totalInterest),
      total: Math.round(data.totalBalance),
    };
  });

  return (
    <Card className="w-full bg-[#111111] border-[#1A1A1A] text-white shadow-xl">
      <CardHeader className="border-b border-[#1A1A1A] pb-6 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-xl font-bold tracking-tight">
          Savings Goal Calculator
        </CardTitle>

        <div className="flex bg-[#161616] p-1 rounded-lg border border-[#222222]">
          <button
            onClick={() => setViewMode("yearly")}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
              viewMode === "yearly"
                ? "bg-[#222222] text-white shadow"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Yearly
          </button>
          <button
            onClick={() => setViewMode("monthly")}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
              viewMode === "monthly"
                ? "bg-[#222222] text-white shadow"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Monthly
          </button>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-8 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Inputs Panel */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                Target Savings Goal
              </label>
              <Input
                type="number"
                value={targetGoal || ""}
                onChange={(e) => setTargetGoal(parseFloat(e.target.value) || 0)}
                placeholder="e.g. 50000"
                className="bg-[#161616] border-[#222222] text-white focus-visible:ring-emerald-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                Initial Investment (Current Savings)
              </label>
              <Input
                type="number"
                value={principal || ""}
                onChange={(e) => setPrincipal(parseFloat(e.target.value) || 0)}
                placeholder="e.g. 10000"
                className="bg-[#161616] border-[#222222] text-white focus-visible:ring-emerald-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                Estimated Annual Interest Rate (%)
              </label>
              <Input
                type="number"
                step="0.1"
                value={rate || ""}
                onChange={(e) => setRate(parseFloat(e.target.value) || 0)}
                placeholder="e.g. 7"
                className="bg-[#161616] border-[#222222] text-white focus-visible:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Time Horizon (Years)
                </label>
                <Input
                  type="number"
                  value={years || ""}
                  onChange={(e) =>
                    setYears(Math.min(100, parseInt(e.target.value) || 0))
                  }
                  placeholder="e.g. 5"
                  className="bg-[#161616] border-[#222222] text-white focus-visible:ring-emerald-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Compounding
                </label>
                <Select
                  value={compoundingFrequency.toString()}
                  onValueChange={(v) => setCompoundingFrequency(parseInt(v))}
                >
                  <SelectTrigger className="bg-[#161616] border-[#222222] text-white focus:ring-emerald-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#161616] border-[#222222] text-white">
                    <SelectItem value="0">Continuously</SelectItem>
                    <SelectItem value="365">Daily</SelectItem>
                    <SelectItem value="12">Monthly</SelectItem>
                    <SelectItem value="4">Quarterly</SelectItem>
                    <SelectItem value="2">Semi Annually</SelectItem>
                    <SelectItem value="1">Annually</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-[11px] text-gray-500 pl-0.5 mt-0.5">
                  {compoundingFrequency === 0 ? (
                    <span>
                      Compounded{" "}
                      <span className="text-gray-300 font-medium">
                        infinitely
                      </span>{" "}
                      over time.
                    </span>
                  ) : (
                    <span>
                      Yields exactly{" "}
                      <span className="text-gray-300 font-medium">
                        {periodicRateText}
                      </span>{" "}
                      interest added per single{" "}
                      <span className="text-gray-300 font-medium">
                        {frequencyLabel}
                      </span>
                      .
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Clean Summary Cards Dashboard Grid */}
          <div className="lg:col-span-7 grid grid-cols-2 gap-4 bg-[#161616] p-6 rounded-xl border border-[#222222] auto-rows-min">
            <div className="col-span-2 border-b border-[#222222] pb-4">
              <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">
                Required Monthly Contribution
              </p>
              <p className="text-3xl font-extrabold mt-1 text-emerald-400">
                {isGoalMetAlready
                  ? "$ 0.00"
                  : `$ ${requiredMonthlyContribution.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              </p>
              {isGoalMetAlready && (
                <p className="text-xs text-gray-400 mt-1">
                  Your initial savings already exceed or meet your target goal!
                </p>
              )}
            </div>
            <div className="pt-2">
              <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">
                Total Out-of-Pocket
              </p>
              <p className="text-lg font-semibold text-gray-200 mt-0.5">
                ${" "}
                {totalContributions.toLocaleString("en-CA", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
            <div className="pt-2">
              <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">
                Earned Interest Help
              </p>
              <p className="text-lg font-semibold text-emerald-400 mt-0.5">
                ${" "}
                {totalInterest.toLocaleString("en-CA", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
            <div className="col-span-2 border-t border-[#222222] pt-4 mt-2">
              <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">
                Interest Share of Target
              </p>
              <p className="text-lg font-semibold mt-0.5 text-emerald-500">
                {interestPercentage}%
              </p>
            </div>
          </div>
        </div>

        {/* Chart Viewport Display window */}
        <div className="w-full h-80 bg-[#161616] p-4 rounded-xl border border-[#222222] mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 5, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="principalGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4B5563" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#4B5563" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="interestGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#222222"
                vertical={false}
              />

              <XAxis
                dataKey="name"
                tick={{ fill: "#6B7280", fontSize: 12 }}
                axisLine={{ stroke: "#222222" }}
                tickLine={false}
                dy={10}
              />
              <YAxis
                tick={{ fill: "#6B7280", fontSize: 12 }}
                axisLine={{ stroke: "#222222" }}
                tickLine={false}
                tickFormatter={(val) =>
                  `$${val.toLocaleString("en-CA", { notation: "compact" })}`
                }
              />
              <Tooltip
                cursor={false}
                content={<CompoundInterestCustomTooltip />}
              />

              <Area
                type="monotone"
                dataKey="principal"
                stackId="1"
                stroke="#4B5563"
                strokeWidth={2}
                fill="url(#principalGrad)"
                dot={false}
              />
              <Area
                type="monotone"
                dataKey="interest"
                stackId="1"
                stroke="#10B981"
                strokeWidth={2}
                fill="url(#interestGrad)"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

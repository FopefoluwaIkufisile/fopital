export interface ChartDataItem {
  name: string;
  value: number;
  fill?: string;
  income?: number;
  expense?: number;
  change?: number;
  total?: number;
  year?: number;
  principal?: number;
  label?: string;
}

export interface RechartsPayloadEntry {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string | number;
  payload: ChartDataItem;
}

export interface CustomTooltipProps {
  active?: boolean;
  payload?: RechartsPayloadEntry[];
  label?: string;
}

export interface SliceShapeProps {
  cx: number;
  cy: number;
  innerRadius: number;
  outerRadius: number;
  startAngle: number;
  endAngle: number;
  fill: string;
  isActive?: boolean;
}

export const LineChartCustomTooltip = ({
  active,

  payload,
}: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0];

    return (
      <div className="bg-[#161616] border border-[#262626] p-3 rounded-md shadow-2xl text-xs">
        <p className="text-gray-400 font-medium mb-1">{data?.payload.name}</p>

        <p className="font-semibold text-white">
          Expenses:{" "}
          <span className="text-[#A31D1D]">
            ${(data?.value ?? 0).toLocaleString()}
          </span>
        </p>
      </div>
    );
  }

  return null;
};

export const PieChartCustomTooltip = ({
  active,

  payload,
}: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0];

    return (
      <div className="bg-[#161616] border border-[#262626] p-3 rounded-md shadow-2xl text-xs">
        <p className="font-semibold text-white mb-1">{data?.name}</p>

        <p className="text-gray-400">
          Amount:{" "}
          <span
            style={{ color: data?.payload.fill || "#white" }}
            className="font-medium"
          >
            ${(data?.value ?? 0).toLocaleString()}
          </span>
        </p>
      </div>
    );
  }

  return null;
};

export const BarChartCustomTooltip = ({
  active,
  payload,
  label,
}: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#161616] border border-[#262626] p-3 rounded-md shadow-2xl text-xs min-w-35">
        <p className="text-gray-400 font-medium mb-2">{label}</p>
        <div className="flex flex-col gap-1.5">
          {payload.map((item) => (
            <div
              key={item.dataKey}
              className="flex justify-between items-center gap-4"
            >
              <span className="capitalize text-gray-300">{item.dataKey}:</span>
              <span style={{ color: item.color }} className="font-semibold">
                ${(item.value ?? 0).toLocaleString()}
              </span>
            </div>
          ))}
          {payload[0]?.payload.change !== undefined && (
            <div className="flex justify-between items-center gap-4 mt-1 pt-1 border-t border-[#262626]">
              <span className="text-gray-300">Change:</span>
              <span
                className={
                  payload[0].payload.change > 0
                    ? "text-red-400 font-semibold"
                    : "text-green-400 font-semibold"
                }
              >
                {payload[0].payload.change > 0 ? "+" : ""}
                {payload[0].payload.change}%
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }
  return null;
};

export const CompoundInterestCustomTooltip = ({
  active,
  payload,
  label,
}: CustomTooltipProps) => {
  if (active && payload && payload.length > 0) {
    const rawData = payload[0]?.payload ?? ({} as ChartDataItem);

    const total = rawData.total ?? 0;
    const principal = rawData.principal ?? 0;
    const interest = total - principal;

    const isLoss = total < principal;

    return (
      <div className="bg-[#161616] border border-[#262626] p-3 rounded-md shadow-2xl text-xs min-w-48 flex flex-col gap-2">
        <p className="text-gray-400 font-medium border-b border-[#262626] pb-1.5">
          {label || rawData.year || rawData.name || ""}
        </p>

        <div className="flex flex-col gap-1">
          <div className="flex justify-between items-center gap-4">
            <span className="text-gray-400">Net Principal:</span>
            <span className="font-semibold text-gray-200">
              ${principal.toLocaleString("en-CA")}
            </span>
          </div>
          <div className="flex justify-between items-center gap-4">
            <span className="text-gray-400">Total Interest:</span>
            <span
              className={`font-semibold ${isLoss ? "text-red-400" : "text-emerald-400"}`}
            >
              {isLoss ? "-" : ""}${Math.abs(interest).toLocaleString("en-CA")}
            </span>
          </div>
        </div>

        <div className="flex justify-between items-center gap-4 pt-1.5 border-t border-[#262626]">
          <span className="text-gray-200 font-medium">Balance:</span>
          <span
            className={`font-bold ${isLoss ? "text-red-400" : "text-white"}`}
          >
            ${total.toLocaleString("en-CA")}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

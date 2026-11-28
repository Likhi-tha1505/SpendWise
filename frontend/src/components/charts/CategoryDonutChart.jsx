import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { formatCurrency, getCategoryColor } from '../../utils/formatters';

const CustomPieTooltip = ({ active, payload, currency = 'INR' }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-[#1B2740] border border-border rounded-lg p-2.5 shadow-dropdown text-xs">
        <p className="font-semibold text-primaryText flex items-center gap-1.5 mb-1">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: getCategoryColor(data.category) }} />
          {data.category}
        </p>
        <p className="text-secondaryText">
          Amount: <span className="font-semibold text-primaryText">{formatCurrency(data.amount, currency)}</span>
        </p>
        {data.percentage !== undefined && (
          <p className="text-secondaryText">
            Share: <span className="font-semibold text-accent">{data.percentage}%</span>
          </p>
        )}
      </div>
    );
  }
  return null;
};

const CategoryDonutChart = ({ data = [], currency = 'INR', height = 260 }) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-56 flex items-center justify-center text-secondaryText text-xs">
        No expense records in this timeframe.
      </div>
    );
  }

  const totalAmount = data.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
      {/* Donut Chart */}
      <div className="w-full sm:w-1/2 relative" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<CustomPieTooltip currency={currency} />} />
            <Pie
              data={data}
              dataKey="amount"
              nameKey="category"
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={getCategoryColor(entry.category)}
                  className="transition-opacity hover:opacity-80 cursor-pointer"
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        {/* Center Total Label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[10px] text-secondaryText uppercase tracking-wider font-medium">Total</span>
          <span className="text-sm font-bold text-primaryText">{formatCurrency(totalAmount, currency)}</span>
        </div>
      </div>

      {/* Legend Column */}
      <div className="w-full sm:w-1/2 space-y-1.5 max-h-56 overflow-y-auto pr-1">
        {data.slice(0, 6).map((item) => (
          <div key={item.category} className="flex items-center justify-between text-xs py-1 px-1.5 rounded hover:bg-elevated/40">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: getCategoryColor(item.category) }}
              />
              <span className="text-secondaryText truncate">{item.category}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0 ml-2">
              <span className="font-medium text-primaryText">{formatCurrency(item.amount, currency)}</span>
              {item.percentage !== undefined && (
                <span className="text-[10px] text-secondaryText font-mono">{item.percentage}%</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategoryDonutChart;

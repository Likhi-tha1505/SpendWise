import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { formatCurrency } from '../../utils/formatters';

const CustomTrendTooltip = ({ active, payload, label, currency = 'INR' }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1B2740] border border-border rounded-lg p-2.5 shadow-dropdown text-xs">
        <p className="font-semibold text-primaryText mb-1">{label}</p>
        <p className="text-secondaryText">
          Expense: <span className="font-semibold text-danger">{formatCurrency(payload[0].value, currency)}</span>
        </p>
      </div>
    );
  }
  return null;
};

const SpendingTrendChart = ({ data = [], currency = 'INR', height = 240 }) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-secondaryText text-xs">
        No weekly spending distribution available.
      </div>
    );
  }

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="expenseTrendGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#E46D78" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#E46D78" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#28344B" vertical={false} opacity={0.6} />
          <XAxis
            dataKey="week"
            stroke="#94A3B8"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: '#28344B' }}
          />
          <YAxis
            stroke="#94A3B8"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `₹${val >= 1000 ? `${Math.round(val / 1000)}k` : val}`}
          />
          <Tooltip content={<CustomTrendTooltip currency={currency} />} />
          <Area
            type="monotone"
            dataKey="expense"
            stroke="#E46D78"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#expenseTrendGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SpendingTrendChart;

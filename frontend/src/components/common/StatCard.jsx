import React from 'react';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const StatCard = ({
  title,
  amount,
  changePercent = null,
  changeLabel = 'vs last month',
  icon: Icon,
  variant = 'neutral',
  currency = 'INR',
  invertDeltaColor = false, // for expenses: higher is red, lower is green
}) => {
  const iconVariants = {
    neutral: 'bg-elevated text-secondary border-border',
    accent: 'bg-accent/15 text-accent border-accent/25',
    success: 'bg-success/15 text-success border-success/25',
    danger: 'bg-danger/15 text-danger border-danger/25',
  };

  const isPositive = changePercent > 0;
  const isNegative = changePercent < 0;
  const isNeutral = changePercent === 0 || changePercent === null;

  // Good or bad interpretation of delta
  let isGood = isPositive;
  if (invertDeltaColor) {
    isGood = !isPositive;
  }

  return (
    <div className="bg-card border border-border rounded-xl p-5 shadow-card hover:border-border/90 transition-all">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-secondaryText">
          {title}
        </span>
        {Icon && (
          <div className={`p-2 rounded-lg border ${iconVariants[variant] || iconVariants.neutral}`}>
            <Icon className="w-4.5 h-4.5" />
          </div>
        )}
      </div>

      <div className="mt-3">
        <div className="text-2xl font-bold tracking-tight text-primaryText">
          {formatCurrency(amount, currency)}
        </div>
      </div>

      {changePercent !== null && (
        <div className="mt-3 flex items-center gap-1.5 text-xs">
          <span
            className={`inline-flex items-center font-medium px-1.5 py-0.5 rounded text-[11px] ${
              isNeutral
                ? 'bg-elevated text-secondaryText'
                : isGood
                ? 'bg-success/15 text-success'
                : 'bg-danger/15 text-danger'
            }`}
          >
            {isPositive ? (
              <ArrowUpRight className="w-3 h-3 mr-0.5" />
            ) : isNegative ? (
              <ArrowDownRight className="w-3 h-3 mr-0.5" />
            ) : (
              <Minus className="w-3 h-3 mr-0.5" />
            )}
            {Math.abs(changePercent)}%
          </span>
          <span className="text-secondaryText text-[11px]">{changeLabel}</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;

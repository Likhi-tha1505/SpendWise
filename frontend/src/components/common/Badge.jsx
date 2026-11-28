import React from 'react';

const Badge = ({
  children,
  variant = 'neutral',
  size = 'md',
  className = '',
  dot = false,
}) => {
  const variants = {
    neutral: 'bg-elevated text-secondaryText border-border',
    primary: 'bg-accent/15 text-accent border-accent/20',
    secondary: 'bg-secondary/15 text-secondary border-secondary/20',
    success: 'bg-success/15 text-success border-success/20',
    danger: 'bg-danger/15 text-danger border-danger/20',
    warning: 'bg-warning/15 text-warning border-warning/20',
  };

  const sizes = {
    sm: 'text-[11px] px-2 py-0.5 rounded',
    md: 'text-xs px-2.5 py-1 rounded-md',
    lg: 'text-sm px-3 py-1.5 rounded-md',
  };

  const dotColors = {
    neutral: 'bg-secondaryText',
    primary: 'bg-accent',
    secondary: 'bg-secondary',
    success: 'bg-success',
    danger: 'bg-danger',
    warning: 'bg-warning',
  };

  return (
    <span
      className={`inline-flex items-center font-medium border ${variants[variant] || variants.neutral} ${sizes[size] || sizes.md} ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full mr-1.5 ${dotColors[variant] || 'bg-secondaryText'}`}
        />
      )}
      {children}
    </span>
  );
};

export default Badge;

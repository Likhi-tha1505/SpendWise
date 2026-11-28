import React from 'react';

const Card = ({
  children,
  className = '',
  title,
  subtitle,
  action,
  icon: Icon,
  noPadding = false,
  ...props
}) => {
  return (
    <div
      className={`bg-card border border-border rounded-xl transition-all shadow-card ${className}`}
      {...props}
    >
      {(title || action || Icon) && (
        <div className="flex items-center justify-between px-5 py-4 border-b border-border/80">
          <div className="flex items-center gap-2.5">
            {Icon && (
              <div className="p-1.5 rounded-lg bg-elevated text-accent border border-border">
                <Icon className="w-4 h-4" />
              </div>
            )}
            <div>
              {title && <h3 className="font-semibold text-sm tracking-wide text-primaryText">{title}</h3>}
              {subtitle && <p className="text-xs text-secondaryText mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-5'}>{children}</div>
    </div>
  );
};

export default Card;

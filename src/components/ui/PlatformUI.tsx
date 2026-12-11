import React from 'react';

interface SectionHeaderProps {
  eyebrow?: string;
  eyebrowColor?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  headingAs?: 'h2' | 'h3';
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  eyebrowColor = 'var(--co)',
  title,
  subtitle,
  actionLabel,
  onAction,
  headingAs = 'h2',
}) => {
  const HeadingTag = headingAs;
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div className="space-y-1 text-start">
        {eyebrow && (
          <div
            className="text-xs font-extrabold uppercase tracking-wider"
            style={{ color: eyebrowColor }}
          >
            {eyebrow}
          </div>
        )}
        <HeadingTag
          className="a text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight m-0"
          style={{ textWrap: 'balance' }}
        >
          {title}
        </HeadingTag>
        {subtitle && <p className="a text-sm sm:text-base text-[var(--mut)] m-0 max-w-2xl">{subtitle}</p>}
      </div>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="bb-btn gh sm shrink-0">
          {actionLabel}
        </button>
      )}
    </div>
  );
};

interface PageBannerProps {
  eyebrow: string;
  eyebrowColor?: string;
  title: string;
  description: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}

export const PageBanner: React.FC<PageBannerProps> = ({
  eyebrow,
  eyebrowColor = 'var(--co)',
  title,
  description,
  icon,
  children,
}) => {
  return (
    <div className="bb-panel a space-y-4 text-start">
      <div
        className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider"
        style={{ color: eyebrowColor }}
      >
        {icon}
        <span>{eyebrow}</span>
      </div>
      <h1
        className="text-3xl sm:text-4xl font-extrabold tracking-tight m-0"
        style={{ textWrap: 'balance' }}
      >
        {title}
      </h1>
      <p className="text-sm sm:text-base text-[var(--mut)] leading-relaxed max-w-4xl m-0">
        {description}
      </p>
      {children && <div className="flex flex-wrap gap-3 pt-1">{children}</div>}
    </div>
  );
};

export interface MetricTile {
  label: string;
  value: React.ReactNode;
  background?: string;
  accentColor?: string;
  solid?: boolean;
}

export const MetricStrip: React.FC<{ items: MetricTile[] }> = ({ items }) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((item) =>
        item.solid ? (
          <div
            key={item.label}
            className="a p-6 rounded-3xl text-center text-white"
            style={{ background: item.background || 'var(--co)' }}
          >
            <b className="block text-3xl sm:text-4xl font-extrabold tabular-nums">{item.value}</b>
            <span className="text-xs sm:text-sm font-semibold opacity-95 mt-1 block">{item.label}</span>
          </div>
        ) : (
          <div
            key={item.label}
            className="bb-card a text-center"
            style={{ '--c': item.accentColor || 'var(--co)' } as React.CSSProperties}
          >
            <div
              className="text-3xl font-extrabold tabular-nums"
              style={{ color: item.accentColor || 'var(--co)' }}
            >
              {item.value}
            </div>
            <div className="text-xs sm:text-sm font-bold text-[var(--mut)] mt-1">{item.label}</div>
          </div>
        )
      )}
    </div>
  );
};

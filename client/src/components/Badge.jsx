import React from 'react';

const VARIANT_CLASSES = {
  success: 'border-success/30 bg-primary-tint text-success',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  danger: 'border-danger/30 bg-danger/10 text-danger',
  info: 'border-blue-700/30 bg-blue-50 text-blue-700',
  neutral: 'border-border bg-background text-muted',
};

export default function Badge({ variant = 'neutral', className = '', children }) {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral;

  return (
    <span
      className={`inline-flex items-center rounded-[6px] border px-2 py-0.5 text-xs font-medium ${variantClass} ${className}`}
    >
      {children}
    </span>
  );
}

import React from 'react';

const VARIANT_CLASSES = {
  primary: 'bg-primary text-white border-primary hover:opacity-90',
  secondary: 'bg-white text-text border-border hover:bg-primary-tint',
  danger: 'bg-danger text-white border-danger hover:opacity-90',
};

export default function Button({
  variant = 'primary',
  type = 'button',
  className = '',
  disabled = false,
  children,
  ...props
}) {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-[6px] border px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-50 ${variantClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

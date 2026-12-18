import React from 'react';

export default function Select({
  label,
  id,
  options = [],
  placeholder,
  error,
  className = '',
  children,
  ...props
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-text">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`w-full rounded-[6px] border bg-white px-3 py-2 text-sm text-text focus:border-primary focus:outline-none ${
          error ? 'border-danger' : 'border-border'
        } ${className}`}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
        {children}
      </select>
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}

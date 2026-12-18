import React from 'react';

export default function Input({
  label,
  id,
  error,
  helperText,
  className = '',
  ...props
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-text">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full rounded-[6px] border bg-white px-3 py-2 text-sm text-text placeholder:text-muted focus:border-primary focus:outline-none ${
          error ? 'border-danger' : 'border-border'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
      {!error && helperText && (
        <p className="text-xs text-muted">{helperText}</p>
      )}
    </div>
  );
}

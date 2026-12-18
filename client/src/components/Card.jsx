import React from 'react';

export default function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`rounded-[6px] border border-border bg-white p-5 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

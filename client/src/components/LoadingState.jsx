import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingState({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center rounded-[6px] border border-border bg-white px-6 py-12">
      <div className="flex items-center gap-2.5 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        <span>{label}</span>
      </div>
    </div>
  );
}

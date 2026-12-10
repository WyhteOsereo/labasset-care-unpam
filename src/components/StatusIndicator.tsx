import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { AssetCondition } from '../types/asset';

interface StatusIndicatorProps {
  status: AssetCondition;
}

export function StatusIndicator({ status }: StatusIndicatorProps) {
  if (status === 'Baik') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 whitespace-nowrap shrink-0">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
        <span>Baik</span>
      </span>
    );
  }

  if (status === 'Perlu Cek') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 whitespace-nowrap shrink-0">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
        <span>Perlu Cek</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-800 whitespace-nowrap shrink-0">
      <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-600" aria-hidden="true" />
      <span>Perlu Servis</span>
    </span>
  );
}

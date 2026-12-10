import type { SummaryMetrics } from '../types/asset';

interface SummaryCardsProps {
  metrics: SummaryMetrics;
  overdueCount: number;
  checkCount: number;
}

export function SummaryCards({
  metrics,
  overdueCount,
  checkCount,
}: SummaryCardsProps) {
  const hasUrgent = metrics.needsImmediateAttention > 0;

  return (
    <section
      aria-label="Ringkasan kondisi aset laboratorium"
      className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-5"
    >
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <p className="text-xs font-medium text-slate-600 sm:text-sm">Total Aset Lab</p>
        <p
          data-testid="summary-total-assets"
          className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:mt-2 sm:text-3xl"
        >
          {metrics.totalAssets}
        </p>
        <p className="mt-1.5 text-xs text-slate-500 sm:mt-2">
          Perangkat terdaftar aktif di Lab Viktor
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <p className="text-xs font-medium text-slate-600 sm:text-sm">Perlu Perawatan Segera</p>
        <p
          data-testid="summary-needs-attention"
          className={`mt-1.5 font-mono text-2xl font-semibold tracking-tight tabular-nums sm:mt-2 sm:text-3xl ${
            overdueCount > 0
              ? 'text-red-700'
              : hasUrgent
                ? 'text-amber-700'
                : 'text-emerald-700'
          }`}
        >
          {metrics.needsImmediateAttention}
        </p>
        <p className="mt-1.5 text-xs text-slate-500 sm:mt-2">
          {hasUrgent
            ? `${overdueCount} perlu servis · ${checkCount} perlu cek`
            : 'Seluruh unit dalam kondisi optimal'}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <p className="text-xs font-medium text-slate-600 sm:text-sm">Riwayat Servis Bulan Ini</p>
        <p
          data-testid="summary-services-month"
          className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:mt-2 sm:text-3xl"
        >
          {metrics.servicesThisMonth}
        </p>
        <p className="mt-1.5 text-xs text-slate-500 sm:mt-2">
          Tindakan perawatan &amp; perbaikan tercatat
        </p>
      </div>
    </section>
  );
}

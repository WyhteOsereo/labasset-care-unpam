import { useEffect } from 'react';
import { Calendar, MapPin, Wrench, X } from 'lucide-react';
import type { AssetEvaluation, LabAsset } from '../types/asset';
import {
  formatIndonesianDate,
  formatScheduleDeltaText,
  sortServiceHistoryDesc,
} from '../utils/assetLifecycle';
import { StatusIndicator } from './StatusIndicator';

interface AssetDetailDrawerProps {
  asset: LabAsset | null;
  evaluation: AssetEvaluation | null;
  onClose: () => void;
  onLogService: (asset: LabAsset) => void;
}

export function AssetDetailDrawer({
  asset,
  evaluation,
  onClose,
  onLogService,
}: AssetDetailDrawerProps) {
  useEffect(() => {
    if (!asset) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [asset, onClose]);

  if (!asset || !evaluation) return null;

  const sortedHistory = sortServiceHistoryDesc(asset.riwayatServis);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-drawer-title"
        className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs font-semibold text-blue-700">
                {asset.kodeAset}
              </span>
              <StatusIndicator status={evaluation.status} />
            </div>
            <h2
              id="detail-drawer-title"
              className="mt-2 text-lg font-semibold text-slate-900 leading-snug"
            >
              {asset.namaPerangkat}
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {asset.kategori} <span aria-hidden="true">·</span> {asset.lokasiLab}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail aset"
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Evaluation Reason */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
            <span className="font-semibold text-slate-900">Evaluasi Kondisi: </span>
            <span>{evaluation.reason}</span>
          </div>

          {/* Lifecycle Specs Grid */}
          <dl className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-5 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-500">Umur Pakai</dt>
              <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                {evaluation.age.label}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500">
                Tanggal Pengadaan
              </dt>
              <dd className="mt-1 font-mono font-medium text-slate-900 tabular-nums">
                {formatIndonesianDate(asset.tanggalPengadaan)}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500">
                Jadwal Servis Berikutnya
              </dt>
              <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                {formatIndonesianDate(evaluation.nextServiceDate)}
              </dd>
              <dd className="mt-0.5 text-xs text-slate-500">
                {formatScheduleDeltaText(evaluation.daysUntilService)}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500">
                Siklus Perawatan
              </dt>
              <dd className="mt-1 font-mono font-medium text-slate-900 tabular-nums">
                Setiap {asset.intervalPerawatanHari} hari
              </dd>
            </div>
          </dl>

          {/* Notes / Specs */}
          <div>
            <h3 className="text-xs font-semibold text-slate-700">
              Spesifikasi &amp; Catatan Awal
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {asset.catatanAwal || 'Tidak ada catatan spesifikasi tambahan.'}
            </p>
          </div>

          {/* Service History */}
          <div className="border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Kronologi Riwayat Servis ({sortedHistory.length})
              </h3>
              <button
                type="button"
                onClick={() => onLogService(asset)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Catat Servis Baru</span>
              </button>
            </div>

            {sortedHistory.length === 0 ? (
              <div className="mt-4 rounded-lg border border-dashed border-slate-200 px-4 py-6 text-center text-xs text-slate-500">
                Belum ada riwayat servis atau perbaikan teknis yang tercatat untuk
                perangkat ini.
              </div>
            ) : (
              <ol className="mt-4 space-y-4">
                {sortedHistory.map((record, index) => (
                  <li
                    key={record.id}
                    className="relative rounded-lg border border-slate-200 bg-white p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">
                        {record.jenisTindakan}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-500 tabular-nums">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        {formatIndonesianDate(record.tanggalServis)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {record.catatan}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      Teknisi: <span className="font-medium text-slate-700">{record.teknisi}</span>
                      {index === 0 && (
                        <>
                          {' '}
                          <span aria-hidden="true">·</span>{' '}
                          <span className="font-medium text-blue-700">Terbaru</span>
                        </>
                      )}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

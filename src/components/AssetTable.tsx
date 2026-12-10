import { Eye, SearchX, Wrench } from 'lucide-react';
import type { AssetEvaluation, LabAsset } from '../types/asset';
import {
  formatIndonesianDate,
  formatScheduleDeltaText,
} from '../utils/assetLifecycle';
import { StatusIndicator } from './StatusIndicator';

export interface EvaluatedAssetRow {
  asset: LabAsset;
  evaluation: AssetEvaluation;
}

interface AssetTableProps {
  rows: EvaluatedAssetRow[];
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onLogService: (asset: LabAsset) => void;
  onViewDetail: (asset: LabAsset) => void;
  onOpenAddModal: () => void;
}

export function AssetTable({
  rows,
  hasActiveFilters,
  onResetFilters,
  onLogService,
  onViewDetail,
  onOpenAddModal,
}: AssetTableProps) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
          <SearchX className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900">
          {hasActiveFilters
            ? 'Tidak ada aset yang cocok dengan pencarian atau filter'
            : 'Belum ada data aset laboratorium'}
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
          {hasActiveFilters
            ? 'Coba ubah kata kunci lokasi atau tampilkan semua status kondisi perangkat.'
            : 'Tambahkan perangkat keras laboratorium pertama untuk mulai memantau umur pakai dan jadwal perawatannya.'}
        </p>
        <div className="mt-5">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Tampilkan Semua Aset
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex min-h-[40px] items-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Tambah Aset Pertama
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
              <th scope="col" className="px-5 py-3.5 whitespace-nowrap">
                Kode &amp; Nama Aset
              </th>
              <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                Kategori &amp; Lokasi Lab
              </th>
              <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                Umur Pakai
              </th>
              <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                Status Kondisi
              </th>
              <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                Jadwal Servis Berikutnya
              </th>
              <th scope="col" className="px-5 py-3.5 text-right whitespace-nowrap">
                Aksi Cepat
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {rows.map(({ asset, evaluation }) => {
              const deltaText = formatScheduleDeltaText(evaluation.daysUntilService);
              const isOverdue = evaluation.daysUntilService < 0;
              const isSoon =
                evaluation.daysUntilService >= 0 && evaluation.daysUntilService <= 14;

              return (
                <tr
                  key={asset.id}
                  data-testid={`asset-row-${asset.kodeAset}`}
                  className="transition-colors hover:bg-slate-50/80"
                >
                  <td className="px-5 py-3.5 align-top">
                    <div className="font-mono text-xs font-semibold text-blue-700">
                      {asset.kodeAset}
                    </div>
                    <div className="mt-0.5 font-medium text-slate-900 leading-snug">
                      {asset.namaPerangkat}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 align-top">
                    <div className="font-medium text-slate-800">{asset.lokasiLab}</div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {asset.kategori}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    <div className="font-mono text-sm font-medium text-slate-900 tabular-nums">
                      {evaluation.age.label}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                      Sejak {formatIndonesianDate(asset.tanggalPengadaan)}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 align-top">
                    <StatusIndicator status={evaluation.status} />
                    <div className="mt-1 max-w-[200px] text-xs text-slate-500 leading-snug">
                      {evaluation.reason}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    <div className="font-mono text-sm font-medium text-slate-900 tabular-nums">
                      {formatIndonesianDate(evaluation.nextServiceDate)}
                    </div>
                    <div
                      className={`mt-0.5 text-xs font-medium tabular-nums ${
                        isOverdue
                          ? 'text-red-700'
                          : isSoon
                            ? 'text-amber-700'
                            : 'text-slate-500'
                      }`}
                    >
                      {deltaText}
                    </div>
                  </td>

                  <td className="px-5 py-3.5 align-top text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onLogService(asset)}
                        aria-label={`Catat servis untuk ${asset.kodeAset}`}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-300 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
                      >
                        <Wrench className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                        <span>Catat Servis</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onViewDetail(asset)}
                        aria-label={`Lihat detail ${asset.kodeAset}`}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200 hover:text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
                      >
                        <Eye className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                        <span>Detail</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="divide-y divide-slate-200 md:hidden">
        {rows.map(({ asset, evaluation }) => {
          const deltaText = formatScheduleDeltaText(evaluation.daysUntilService);
          const isOverdue = evaluation.daysUntilService < 0;
          const isSoon =
            evaluation.daysUntilService >= 0 && evaluation.daysUntilService <= 14;

          return (
            <article
              key={asset.id}
              data-testid={`asset-card-${asset.kodeAset}`}
              className="p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-mono text-xs font-semibold text-blue-700">
                    {asset.kodeAset}
                  </div>
                  <h3 className="mt-0.5 text-sm font-semibold text-slate-900 leading-snug">
                    {asset.namaPerangkat}
                  </h3>
                </div>
                <StatusIndicator status={evaluation.status} />
              </div>

              <p className="mt-2 text-xs text-slate-600">
                {asset.kategori} <span aria-hidden="true">·</span> {asset.lokasiLab}
              </p>

              <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs">
                <div>
                  <span className="text-slate-500">Umur Pakai</span>
                  <div className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                    {evaluation.age.label}
                  </div>
                </div>
                <div>
                  <span className="text-slate-500">Servis Berikutnya</span>
                  <div className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                    {formatIndonesianDate(evaluation.nextServiceDate)}
                  </div>
                  <div
                    className={`mt-0.5 font-medium tabular-nums ${
                      isOverdue
                        ? 'text-red-700'
                        : isSoon
                          ? 'text-amber-700'
                          : 'text-slate-500'
                    }`}
                  >
                    {deltaText}
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onLogService(asset)}
                  aria-label={`Catat servis untuk ${asset.kodeAset}`}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Catat Servis</span>
                </button>
                <button
                  type="button"
                  onClick={() => onViewDetail(asset)}
                  aria-label={`Lihat detail ${asset.kodeAset}`}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-200"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Detail</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

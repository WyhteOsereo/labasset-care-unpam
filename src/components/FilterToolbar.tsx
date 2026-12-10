import { Search, X } from 'lucide-react';
import type { AssetCondition } from '../types/asset';

export type StatusFilter = 'Semua' | AssetCondition;

interface FilterToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeFilter: StatusFilter;
  onFilterChange: (filter: StatusFilter) => void;
  counts: {
    Semua: number;
    Baik: number;
    'Perlu Cek': number;
    'Perlu Servis': number;
  };
}

const FILTER_OPTIONS: StatusFilter[] = [
  'Semua',
  'Baik',
  'Perlu Cek',
  'Perlu Servis',
];

export function FilterToolbar({
  searchQuery,
  onSearchChange,
  activeFilter,
  onFilterChange,
  counts,
}: FilterToolbarProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="relative flex-1 lg:max-w-md">
        <label htmlFor="asset-search-input" className="sr-only">
          Cari kode aset, nama perangkat, atau lokasi lab
        </label>
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          id="asset-search-input"
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Cari kode aset, nama perangkat, atau lokasi meja/rak..."
          className="min-h-[42px] w-full rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Hapus kata kunci pencarian"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div
        role="group"
        aria-label="Filter berdasarkan status kondisi"
        className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
      >
        {FILTER_OPTIONS.map((option) => {
          const isActive = activeFilter === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onFilterChange(option)}
              aria-pressed={isActive}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${
                isActive
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{option}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isActive ? 'text-slate-700' : 'text-slate-500'
                }`}
              >
                {counts[option]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

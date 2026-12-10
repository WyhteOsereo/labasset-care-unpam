import { useEffect, useMemo, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { AddAssetModal } from './components/AddAssetModal';
import { AssetDetailDrawer } from './components/AssetDetailDrawer';
import { AssetTable, type EvaluatedAssetRow } from './components/AssetTable';
import { FilterToolbar, type StatusFilter } from './components/FilterToolbar';
import { Header } from './components/Header';
import { LogServiceModal } from './components/LogServiceModal';
import { ResetConfirmModal } from './components/ResetConfirmModal';
import { SummaryCards } from './components/SummaryCards';
import { Toast } from './components/Toast';
import type {
  AssetCondition,
  LabAsset,
  NewAssetInput,
  NewServiceInput,
} from './types/asset';
import {
  computeSummaryMetrics,
  createNewAsset,
  evaluateAssetStatus,
  generateAssetCsv,
  getTodayIso,
  recordServiceOnAsset,
} from './utils/assetLifecycle';
import {
  loadAssetsFromStorage,
  resetAssetsInStorage,
  saveAssetsToStorage,
} from './utils/storage';

const STATUS_PRIORITY: Record<AssetCondition, number> = {
  'Perlu Servis': 0,
  'Perlu Cek': 1,
  Baik: 2,
};

export default function App() {
  const [assets, setAssets] = useState<LabAsset[]>(() => loadAssetsFromStorage());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Semua');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [serviceTargetId, setServiceTargetId] = useState<string | null>(null);
  const [detailTargetId, setDetailTargetId] = useState<string | null>(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const todayIso = getTodayIso();

  useEffect(() => {
    saveAssetsToStorage(assets);
  }, [assets]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const evaluatedRows = useMemo<EvaluatedAssetRow[]>(() => {
    return assets
      .map((asset) => ({
        asset,
        evaluation: evaluateAssetStatus(asset, todayIso),
      }))
      .sort((a, b) => {
        const rankDiff =
          STATUS_PRIORITY[a.evaluation.status] -
          STATUS_PRIORITY[b.evaluation.status];
        if (rankDiff !== 0) return rankDiff;
        return a.evaluation.daysUntilService - b.evaluation.daysUntilService;
      });
  }, [assets, todayIso]);

  const statusCounts = useMemo(() => {
    let baik = 0;
    let perluCek = 0;
    let perluServis = 0;

    for (const row of evaluatedRows) {
      if (row.evaluation.status === 'Baik') baik += 1;
      else if (row.evaluation.status === 'Perlu Cek') perluCek += 1;
      else perluServis += 1;
    }

    return {
      Semua: evaluatedRows.length,
      Baik: baik,
      'Perlu Cek': perluCek,
      'Perlu Servis': perluServis,
    };
  }, [evaluatedRows]);

  const summaryMetrics = useMemo(
    () => computeSummaryMetrics(assets, todayIso),
    [assets, todayIso]
  );

  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return evaluatedRows.filter(({ asset, evaluation }) => {
      if (statusFilter !== 'Semua' && evaluation.status !== statusFilter) {
        return false;
      }
      if (!query) return true;

      return (
        asset.kodeAset.toLowerCase().includes(query) ||
        asset.namaPerangkat.toLowerCase().includes(query) ||
        asset.lokasiLab.toLowerCase().includes(query) ||
        asset.kategori.toLowerCase().includes(query)
      );
    });
  }, [evaluatedRows, searchQuery, statusFilter]);

  const serviceTargetAsset = useMemo(
    () => assets.find((a) => a.id === serviceTargetId) ?? null,
    [assets, serviceTargetId]
  );

  const detailTargetRow = useMemo(
    () => evaluatedRows.find((r) => r.asset.id === detailTargetId) ?? null,
    [evaluatedRows, detailTargetId]
  );

  const existingCodes = useMemo(
    () => assets.map((a) => a.kodeAset.toUpperCase()),
    [assets]
  );

  const handleAddAsset = (input: NewAssetInput) => {
    const newAsset = createNewAsset(input);
    setAssets((prev) => [newAsset, ...prev]);
    setIsAddModalOpen(false);
    setToastMessage(`Aset ${newAsset.kodeAset} berhasil ditambahkan.`);
  };

  const handleLogService = (assetId: string, serviceInput: NewServiceInput) => {
    let updatedCode = '';
    setAssets((prev) =>
      prev.map((item) => {
        if (item.id !== assetId) return item;
        updatedCode = item.kodeAset;
        return recordServiceOnAsset(item, serviceInput);
      })
    );
    setServiceTargetId(null);
    setToastMessage(
      `Servis ${updatedCode} tercatat. Status diperbarui menjadi Baik.`
    );
  };

  const handleExportCsv = () => {
    const targetAssets = filteredRows.map((row) => row.asset);
    const csvContent = generateAssetCsv(targetAssets, todayIso);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-aset-lab-unpam-${todayIso}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setToastMessage(
      `Laporan CSV berhasil diunduh (${targetAssets.length} unit aset).`
    );
  };

  const handleResetToSeed = () => {
    const resetList = resetAssetsInStorage();
    setAssets(resetList);
    setSearchQuery('');
    setStatusFilter('Semua');
    setDetailTargetId(null);
    setServiceTargetId(null);
    setIsResetModalOpen(false);
    setToastMessage('Data berhasil dikembalikan ke data contoh awal.');
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header onOpenAddModal={() => setIsAddModalOpen(true)} />

      <main className="mx-auto w-full max-w-[1200px] flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Page Heading + Workspace Actions */}
        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 text-balance sm:text-[28px]">
              Pemantauan Kesehatan &amp; Perawatan Aset Lab
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Laboratorium Komputer <span aria-hidden="true">·</span> Fakultas Ilmu
              Komputer Universitas Pamulang Kampus Viktor
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <Download className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
              <span>Ekspor Laporan CSV</span>
            </button>

            <button
              type="button"
              onClick={() => setIsResetModalOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
              <span>Reset ke Data Contoh Awal</span>
            </button>
          </div>
        </section>

        {/* 3 Summary Cards */}
        <SummaryCards
          metrics={summaryMetrics}
          overdueCount={statusCounts['Perlu Servis']}
          checkCount={statusCounts['Perlu Cek']}
        />

        {/* Search & Filter + Asset Table */}
        <section aria-label="Daftar aset laboratorium" className="space-y-4">
          <FilterToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            activeFilter={statusFilter}
            onFilterChange={setStatusFilter}
            counts={statusCounts}
          />

          <AssetTable
            rows={filteredRows}
            hasActiveFilters={searchQuery.trim() !== '' || statusFilter !== 'Semua'}
            onResetFilters={() => {
              setSearchQuery('');
              setStatusFilter('Semua');
            }}
            onLogService={(asset) => setServiceTargetId(asset.id)}
            onViewDetail={(asset) => setDetailTargetId(asset.id)}
            onOpenAddModal={() => setIsAddModalOpen(true)}
          />
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-1 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>
            LabAsset Care UNPAM <span aria-hidden="true">·</span> Pengelolaan Umur Pakai
            Perangkat Laboratorium
          </span>
          <span>Data tersimpan lokal di browser</span>
        </div>
      </footer>

      <AddAssetModal
        isOpen={isAddModalOpen}
        existingCodes={existingCodes}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddAsset}
      />

      <LogServiceModal
        asset={serviceTargetAsset}
        onClose={() => setServiceTargetId(null)}
        onSubmit={handleLogService}
      />

      <AssetDetailDrawer
        asset={detailTargetRow?.asset ?? null}
        evaluation={detailTargetRow?.evaluation ?? null}
        onClose={() => setDetailTargetId(null)}
        onLogService={(asset) => {
          setServiceTargetId(asset.id);
        }}
      />

      <ResetConfirmModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={handleResetToSeed}
      />

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
}

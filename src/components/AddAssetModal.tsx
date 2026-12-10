import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { AssetCategory, NewAssetInput } from '../types/asset';
import { getTodayIso } from '../utils/assetLifecycle';

interface AddAssetModalProps {
  isOpen: boolean;
  existingCodes: string[];
  onClose: () => void;
  onSubmit: (input: NewAssetInput) => void;
}

const CATEGORIES: AssetCategory[] = [
  'Komputer Desktop',
  'Monitor',
  'Proyektor',
  'Perangkat Jaringan',
  'Catu Daya (UPS)',
  'Server & Penyimpanan',
  'Periferal Lainnya',
];

export function AddAssetModal({
  isOpen,
  existingCodes,
  onClose,
  onSubmit,
}: AddAssetModalProps) {
  const [kodeAset, setKodeAset] = useState('');
  const [namaPerangkat, setNamaPerangkat] = useState('');
  const [kategori, setKategori] = useState<AssetCategory>('Komputer Desktop');
  const [lokasiLab, setLokasiLab] = useState('');
  const [tanggalPengadaan, setTanggalPengadaan] = useState(getTodayIso());
  const [intervalHari, setIntervalHari] = useState('90');
  const [catatanAwal, setCatatanAwal] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    setKodeAset('');
    setNamaPerangkat('');
    setKategori('Komputer Desktop');
    setLokasiLab('');
    setTanggalPengadaan(getTodayIso());
    setIntervalHari('90');
    setCatatanAwal('');
    setErrors({});
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const normalizedCode = kodeAset.trim().toUpperCase();
    const parsedInterval = Number(intervalHari);
    const today = getTodayIso();

    if (!normalizedCode) {
      nextErrors.kodeAset = 'Kode aset wajib diisi (contoh: LAB-VKT-PC09).';
    } else if (existingCodes.includes(normalizedCode)) {
      nextErrors.kodeAset = `Kode aset ${normalizedCode} sudah terdaftar.`;
    }

    if (!namaPerangkat.trim()) {
      nextErrors.namaPerangkat = 'Nama perangkat wajib diisi.';
    }

    if (!lokasiLab.trim()) {
      nextErrors.lokasiLab =
        'Lokasi spesifik di lab wajib diisi (contoh: Lab Komputer 1 - Meja 09).';
    }

    if (!tanggalPengadaan) {
      nextErrors.tanggalPengadaan = 'Tanggal pengadaan wajib dipilih.';
    } else if (tanggalPengadaan > today) {
      nextErrors.tanggalPengadaan = 'Tanggal pengadaan tidak boleh melebihi hari ini.';
    }

    if (
      !Number.isInteger(parsedInterval) ||
      parsedInterval < 7 ||
      parsedInterval > 730
    ) {
      nextErrors.intervalHari =
        'Interval perawatan harus berupa angka antara 7 sampai 730 hari.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      kodeAset: normalizedCode,
      namaPerangkat: namaPerangkat.trim(),
      kategori,
      lokasiLab: lokasiLab.trim(),
      tanggalPengadaan,
      intervalPerawatanHari: parsedInterval,
      catatanAwal: catatanAwal.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-asset-modal-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="add-asset-modal-title"
              className="text-base font-semibold text-slate-900"
            >
              Tambah Aset Lab Baru
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Daftarkan perangkat keras untuk pemantauan umur pakai &amp; jadwal servis.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal tambah aset"
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-6 py-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="input-kode-aset"
                className="block text-xs font-semibold text-slate-700"
              >
                Kode Aset <span className="text-red-600">*</span>
              </label>
              <input
                id="input-kode-aset"
                type="text"
                value={kodeAset}
                onChange={(e) => setKodeAset(e.target.value)}
                placeholder="LAB-VKT-PC09"
                className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 uppercase placeholder:normal-case placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
              {errors.kodeAset && (
                <p className="mt-1 text-xs text-red-600" role="alert">
                  {errors.kodeAset}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="input-kategori"
                className="block text-xs font-semibold text-slate-700"
              >
                Kategori Perangkat <span className="text-red-600">*</span>
              </label>
              <select
                id="input-kategori"
                value={kategori}
                onChange={(e) => setKategori(e.target.value as AssetCategory)}
                className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              >
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="input-nama-perangkat"
              className="block text-xs font-semibold text-slate-700"
            >
              Nama Perangkat <span className="text-red-600">*</span>
            </label>
            <input
              id="input-nama-perangkat"
              type="text"
              value={namaPerangkat}
              onChange={(e) => setNamaPerangkat(e.target.value)}
              placeholder="Contoh: PC Praktikum Node 09 (Core i5-13400 / 16GB)"
              className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
            {errors.namaPerangkat && (
              <p className="mt-1 text-xs text-red-600" role="alert">
                {errors.namaPerangkat}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="input-lokasi-lab"
              className="block text-xs font-semibold text-slate-700"
            >
              Lokasi Spesifik di Lab <span className="text-red-600">*</span>
            </label>
            <input
              id="input-lokasi-lab"
              type="text"
              value={lokasiLab}
              onChange={(e) => setLokasiLab(e.target.value)}
              placeholder="Contoh: Lab Komputer 1 - Meja 09"
              className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
            {errors.lokasiLab && (
              <p className="mt-1 text-xs text-red-600" role="alert">
                {errors.lokasiLab}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="input-tanggal-pengadaan"
                className="block text-xs font-semibold text-slate-700"
              >
                Tanggal Pengadaan <span className="text-red-600">*</span>
              </label>
              <input
                id="input-tanggal-pengadaan"
                type="date"
                value={tanggalPengadaan}
                max={getTodayIso()}
                onChange={(e) => setTanggalPengadaan(e.target.value)}
                className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
              {errors.tanggalPengadaan && (
                <p className="mt-1 text-xs text-red-600" role="alert">
                  {errors.tanggalPengadaan}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="input-interval-hari"
                className="block text-xs font-semibold text-slate-700"
              >
                Interval Perawatan (Hari) <span className="text-red-600">*</span>
              </label>
              <input
                id="input-interval-hari"
                type="number"
                min={7}
                max={730}
                value={intervalHari}
                onChange={(e) => setIntervalHari(e.target.value)}
                className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
              {errors.intervalHari && (
                <p className="mt-1 text-xs text-red-600" role="alert">
                  {errors.intervalHari}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="input-catatan-awal"
              className="block text-xs font-semibold text-slate-700"
            >
              Spesifikasi Singkat / Catatan Awal
            </label>
            <textarea
              id="input-catatan-awal"
              rows={3}
              value={catatanAwal}
              onChange={(e) => setCatatanAwal(e.target.value)}
              placeholder="Contoh: RAM 16GB DDR4, SSD 512GB, PSU 500W. Digunakan untuk praktikum jaringan."
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Simpan Aset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

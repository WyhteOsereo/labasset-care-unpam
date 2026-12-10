import { useEffect, useState, type FormEvent } from 'react';
import { CalendarCheck2, X } from 'lucide-react';
import type { LabAsset, NewServiceInput, ServiceActionType } from '../types/asset';
import {
  addDaysToIso,
  formatIndonesianDate,
  getTodayIso,
} from '../utils/assetLifecycle';

interface LogServiceModalProps {
  asset: LabAsset | null;
  onClose: () => void;
  onSubmit: (assetId: string, serviceInput: NewServiceInput) => void;
}

const ACTION_TYPES: ServiceActionType[] = [
  'Perawatan Rutin',
  'Pembersihan & Repasta',
  'Perbaikan Komponen',
  'Kalibrasi & Uji Fungsi',
];

export function LogServiceModal({
  asset,
  onClose,
  onSubmit,
}: LogServiceModalProps) {
  const [tanggalServis, setTanggalServis] = useState(getTodayIso());
  const [jenisTindakan, setJenisTindakan] =
    useState<ServiceActionType>('Perawatan Rutin');
  const [teknisi, setTeknisi] = useState('Rizky Pratama, S.Kom.');
  const [catatan, setCatatan] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!asset) return;
    setTanggalServis(getTodayIso());
    setJenisTindakan('Perawatan Rutin');
    setTeknisi('Rizky Pratama, S.Kom.');
    setCatatan('');
    setErrors({});
  }, [asset]);

  useEffect(() => {
    if (!asset) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [asset, onClose]);

  if (!asset) return null;

  const predictedNextDate =
    tanggalServis && /^\d{4}-\d{2}-\d{2}$/.test(tanggalServis)
      ? addDaysToIso(tanggalServis, asset.intervalPerawatanHari)
      : '';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const today = getTodayIso();

    if (!tanggalServis) {
      nextErrors.tanggalServis = 'Tanggal servis wajib dipilih.';
    } else if (tanggalServis > today) {
      nextErrors.tanggalServis = 'Tanggal servis tidak boleh di masa depan.';
    }

    if (!teknisi.trim()) {
      nextErrors.teknisi = 'Nama teknisi atau laboran wajib diisi.';
    }

    if (!catatan.trim()) {
      nextErrors.catatan =
        'Catatan tindakan wajib diisi agar riwayat teknis terdokumentasi.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit(asset.id, {
      tanggalServis,
      jenisTindakan,
      teknisi: teknisi.trim(),
      catatan: catatan.trim(),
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
        aria-labelledby="log-service-modal-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="log-service-modal-title"
              className="text-base font-semibold text-slate-900"
            >
              Catat Servis / Perbaikan
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              <span className="font-mono font-semibold text-blue-700">
                {asset.kodeAset}
              </span>{' '}
              <span aria-hidden="true">·</span> {asset.namaPerangkat}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal catat servis"
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-6 py-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="service-date-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Tanggal Servis <span className="text-red-600">*</span>
              </label>
              <input
                id="service-date-input"
                type="date"
                value={tanggalServis}
                max={getTodayIso()}
                onChange={(e) => setTanggalServis(e.target.value)}
                className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
              {errors.tanggalServis && (
                <p className="mt-1 text-xs text-red-600" role="alert">
                  {errors.tanggalServis}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="service-type-select"
                className="block text-xs font-semibold text-slate-700"
              >
                Jenis Tindakan <span className="text-red-600">*</span>
              </label>
              <select
                id="service-type-select"
                value={jenisTindakan}
                onChange={(e) =>
                  setJenisTindakan(e.target.value as ServiceActionType)
                }
                className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              >
                {ACTION_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="service-tech-input"
              className="block text-xs font-semibold text-slate-700"
            >
              Teknisi / Laboran Pelaksana <span className="text-red-600">*</span>
            </label>
            <input
              id="service-tech-input"
              type="text"
              value={teknisi}
              onChange={(e) => setTeknisi(e.target.value)}
              placeholder="Nama teknisi atau laboran"
              className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
            {errors.teknisi && (
              <p className="mt-1 text-xs text-red-600" role="alert">
                {errors.teknisi}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="service-notes-input"
              className="block text-xs font-semibold text-slate-700"
            >
              Catatan Teknis <span className="text-red-600">*</span>
            </label>
            <textarea
              id="service-notes-input"
              rows={3}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Contoh: Pembersihan debu kipas heatsink, ganti thermal paste, dan uji suhu normal."
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
            {errors.catatan && (
              <p className="mt-1 text-xs text-red-600" role="alert">
                {errors.catatan}
              </p>
            )}
          </div>

          {predictedNextDate && (
            <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-900">
              <CalendarCheck2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <span>
                Setelah disimpan, status aset diperbarui menjadi{' '}
                <strong className="font-semibold">Baik</strong> dan jadwal servis
                berikutnya ditetapkan ke{' '}
                <strong className="font-mono font-semibold">
                  {formatIndonesianDate(predictedNextDate)}
                </strong>{' '}
                (interval {asset.intervalPerawatanHari} hari).
              </span>
            </div>
          )}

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
              Simpan Riwayat Servis
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

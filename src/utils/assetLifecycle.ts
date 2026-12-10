import type {
  AssetAge,
  AssetEvaluation,
  LabAsset,
  NewAssetInput,
  NewServiceInput,
  ServiceRecord,
  SummaryMetrics,
} from '../types/asset';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const INDONESIAN_MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function parseIsoDateUtc(isoDate: string): Date {
  const [yearStr, monthStr, dayStr] = isoDate.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  return new Date(Date.UTC(year, month - 1, day));
}

export function toIsoDateUtc(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayIso(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToIso(isoDate: string, days: number): string {
  const utc = parseIsoDateUtc(isoDate);
  const shifted = new Date(utc.getTime() + days * MS_PER_DAY);
  return toIsoDateUtc(shifted);
}

export function diffDaysBetweenIso(targetIso: string, baseIso: string): number {
  const targetMs = parseIsoDateUtc(targetIso).getTime();
  const baseMs = parseIsoDateUtc(baseIso).getTime();
  return Math.round((targetMs - baseMs) / MS_PER_DAY);
}

export function formatIndonesianDate(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return isoDate || '-';
  }
  const [yearStr, monthStr, dayStr] = isoDate.split('-');
  const monthIndex = Number(monthStr) - 1;
  const monthName = INDONESIAN_MONTHS_SHORT[monthIndex] ?? monthStr;
  return `${Number(dayStr)} ${monthName} ${yearStr}`;
}

export function calculateAssetAge(
  procurementDate: string,
  referenceDate: string = getTodayIso()
): AssetAge {
  const start = parseIsoDateUtc(procurementDate);
  const ref = parseIsoDateUtc(referenceDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(ref.getTime()) || ref < start) {
    return { years: 0, months: 0, totalMonths: 0, label: 'Baru (< 1 bln)' };
  }

  let totalMonths =
    (ref.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    (ref.getUTCMonth() - start.getUTCMonth());

  if (ref.getUTCDate() < start.getUTCDate()) {
    totalMonths = Math.max(0, totalMonths - 1);
  }

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  let label: string;
  if (totalMonths === 0) {
    label = '< 1 bln';
  } else if (years === 0) {
    label = `${months} bln`;
  } else if (months === 0) {
    label = `${years} thn`;
  } else {
    label = `${years} thn ${months} bln`;
  }

  return { years, months, totalMonths, label };
}

export function sortServiceHistoryDesc(history: ServiceRecord[]): ServiceRecord[] {
  return [...history].sort((a, b) => {
    if (a.tanggalServis === b.tanggalServis) {
      return b.id.localeCompare(a.id);
    }
    return b.tanggalServis.localeCompare(a.tanggalServis);
  });
}

export function countRecentRepairs(
  history: ServiceRecord[],
  referenceDate: string = getTodayIso(),
  windowDays: number = 180
): number {
  return history.filter((record) => {
    if (record.jenisTindakan !== 'Perbaikan Komponen') {
      return false;
    }
    const ageDays = diffDaysBetweenIso(referenceDate, record.tanggalServis);
    return ageDays >= 0 && ageDays <= windowDays;
  }).length;
}

export function evaluateAssetStatus(
  asset: LabAsset,
  referenceDate: string = getTodayIso()
): AssetEvaluation {
  const age = calculateAssetAge(asset.tanggalPengadaan, referenceDate);
  const sortedHistory = sortServiceHistoryDesc(asset.riwayatServis);
  const latestService = sortedHistory[0] ?? null;

  const nextServiceDate =
    asset.jadwalServisBerikutnya ||
    addDaysToIso(
      latestService ? latestService.tanggalServis : asset.tanggalPengadaan,
      asset.intervalPerawatanHari
    );

  const daysUntilService = diffDaysBetweenIso(nextServiceDate, referenceDate);
  const recentRepairCount = countRecentRepairs(sortedHistory, referenceDate, 180);

  const daysSinceLatestService = latestService
    ? diffDaysBetweenIso(referenceDate, latestService.tanggalServis)
    : Number.POSITIVE_INFINITY;

  const recentlyServiced = daysSinceLatestService >= 0 && daysSinceLatestService <= 14;

  // 1. Overdue scheduled maintenance -> Perlu Servis
  if (daysUntilService < 0) {
    const overdueDays = Math.abs(daysUntilService);
    return {
      status: 'Perlu Servis',
      reason: `Jadwal perawatan terlewat ${overdueDays} hari`,
      daysUntilService,
      nextServiceDate,
      age,
      recentRepairCount,
      lastServiceDate: latestService?.tanggalServis ?? null,
    };
  }

  // 2. Repeated component failures (>= 2 within 180 days) and not verified clean within last 14 days
  if (recentRepairCount >= 2 && !recentlyServiced) {
    return {
      status: 'Perlu Servis',
      reason: `Frekuensi perbaikan tinggi (${recentRepairCount}× dalam 6 bulan)`,
      daysUntilService,
      nextServiceDate,
      age,
      recentRepairCount,
      lastServiceDate: latestService?.tanggalServis ?? null,
    };
  }

  // 3. Due today or approaching within 14 days -> Perlu Cek
  if (daysUntilService === 0) {
    return {
      status: 'Perlu Cek',
      reason: 'Jatuh tempo perawatan hari ini',
      daysUntilService,
      nextServiceDate,
      age,
      recentRepairCount,
      lastServiceDate: latestService?.tanggalServis ?? null,
    };
  }

  if (daysUntilService <= 14) {
    return {
      status: 'Perlu Cek',
      reason: `Jadwal servis dalam ${daysUntilService} hari`,
      daysUntilService,
      nextServiceDate,
      age,
      recentRepairCount,
      lastServiceDate: latestService?.tanggalServis ?? null,
    };
  }

  // 4. Aged hardware (>= 5 years) approaching cycle without recent service -> Perlu Servis
  if (age.totalMonths >= 60 && daysUntilService <= 21 && !recentlyServiced) {
    return {
      status: 'Perlu Servis',
      reason: 'Usia pakai ≥ 5 tahun · Prioritas peremajaan & servis',
      daysUntilService,
      nextServiceDate,
      age,
      recentRepairCount,
      lastServiceDate: latestService?.tanggalServis ?? null,
    };
  }

  // 5. Aged hardware (>= 4 years) or post-repair monitoring -> Perlu Cek
  if (age.totalMonths >= 48 && daysUntilService <= 30 && !recentlyServiced) {
    return {
      status: 'Perlu Cek',
      reason: 'Usia pakai ≥ 4 tahun · Pemeriksaan berkala lebih awal',
      daysUntilService,
      nextServiceDate,
      age,
      recentRepairCount,
      lastServiceDate: latestService?.tanggalServis ?? null,
    };
  }

  if (recentRepairCount === 1 && daysUntilService <= 30 && !recentlyServiced) {
    return {
      status: 'Perlu Cek',
      reason: 'Pasca-perbaikan komponen · Perlu pengecekan lanjutan',
      daysUntilService,
      nextServiceDate,
      age,
      recentRepairCount,
      lastServiceDate: latestService?.tanggalServis ?? null,
    };
  }

  // 6. Nominal / Healthy
  const reason = recentlyServiced
    ? 'Baru diservis · Kondisi perangkat terverifikasi baik'
    : `Terjadwal rutin (${daysUntilService} hari lagi)`;

  return {
    status: 'Baik',
    reason,
    daysUntilService,
    nextServiceDate,
    age,
    recentRepairCount,
    lastServiceDate: latestService?.tanggalServis ?? null,
  };
}

export function computeSummaryMetrics(
  assets: LabAsset[],
  referenceDate: string = getTodayIso()
): SummaryMetrics {
  const currentMonthPrefix = referenceDate.slice(0, 7); // YYYY-MM

  let needsImmediateAttention = 0;
  let servicesThisMonth = 0;

  for (const asset of assets) {
    const evaluation = evaluateAssetStatus(asset, referenceDate);
    if (evaluation.status === 'Perlu Servis' || evaluation.status === 'Perlu Cek') {
      needsImmediateAttention += 1;
    }
    for (const record of asset.riwayatServis) {
      if (record.tanggalServis.startsWith(currentMonthPrefix)) {
        servicesThisMonth += 1;
      }
    }
  }

  return {
    totalAssets: assets.length,
    needsImmediateAttention,
    servicesThisMonth,
  };
}

export function createNewAsset(input: NewAssetInput): LabAsset {
  const cleanCode = input.kodeAset.trim().toUpperCase();
  const nextServiceDate = addDaysToIso(
    input.tanggalPengadaan,
    input.intervalPerawatanHari
  );

  return {
    id: `asset-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kodeAset: cleanCode,
    namaPerangkat: input.namaPerangkat.trim(),
    kategori: input.kategori,
    lokasiLab: input.lokasiLab.trim(),
    tanggalPengadaan: input.tanggalPengadaan,
    intervalPerawatanHari: input.intervalPerawatanHari,
    jadwalServisBerikutnya: nextServiceDate,
    catatanAwal: input.catatanAwal.trim(),
    riwayatServis: [],
  };
}

export function recordServiceOnAsset(
  asset: LabAsset,
  serviceInput: NewServiceInput
): LabAsset {
  const newRecord: ServiceRecord = {
    id: `srv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    tanggalServis: serviceInput.tanggalServis,
    jenisTindakan: serviceInput.jenisTindakan,
    teknisi: serviceInput.teknisi.trim() || 'Teknisi Lab UNPAM',
    catatan: serviceInput.catatan.trim(),
  };

  const updatedHistory = sortServiceHistoryDesc([newRecord, ...asset.riwayatServis]);
  const latestDate = updatedHistory[0]?.tanggalServis ?? serviceInput.tanggalServis;
  const nextServiceDate = addDaysToIso(latestDate, asset.intervalPerawatanHari);

  return {
    ...asset,
    jadwalServisBerikutnya: nextServiceDate,
    riwayatServis: updatedHistory,
  };
}

export function formatScheduleDeltaText(daysUntilService: number): string {
  if (daysUntilService < 0) {
    return `Terlewat ${Math.abs(daysUntilService)} hari`;
  }
  if (daysUntilService === 0) {
    return 'Jatuh tempo hari ini';
  }
  return `${daysUntilService} hari lagi`;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateAssetCsv(
  assets: LabAsset[],
  referenceDate: string = getTodayIso()
): string {
  const headers = [
    'Kode Aset',
    'Nama Perangkat',
    'Kategori',
    'Lokasi Lab',
    'Tanggal Pengadaan',
    'Umur Pakai',
    'Status Kondisi',
    'Keterangan Kondisi',
    'Interval Perawatan (Hari)',
    'Jadwal Servis Berikutnya',
    'Total Riwayat Servis',
    'Servis Terakhir',
  ];

  const rows = assets.map((asset) => {
    const evalResult = evaluateAssetStatus(asset, referenceDate);
    return [
      asset.kodeAset,
      asset.namaPerangkat,
      asset.kategori,
      asset.lokasiLab,
      asset.tanggalPengadaan,
      evalResult.age.label,
      evalResult.status,
      evalResult.reason,
      asset.intervalPerawatanHari,
      evalResult.nextServiceDate,
      asset.riwayatServis.length,
      evalResult.lastServiceDate ?? 'Belum pernah',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  // Prefix UTF-8 BOM for Microsoft Excel compatibility with Indonesian text
  return `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\r\n')}`;
}

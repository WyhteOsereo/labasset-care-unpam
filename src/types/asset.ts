export type AssetCategory =
  | 'Komputer Desktop'
  | 'Monitor'
  | 'Proyektor'
  | 'Perangkat Jaringan'
  | 'Catu Daya (UPS)'
  | 'Server & Penyimpanan'
  | 'Periferal Lainnya';

export type AssetCondition = 'Baik' | 'Perlu Cek' | 'Perlu Servis';

export type ServiceActionType =
  | 'Perawatan Rutin'
  | 'Pembersihan & Repasta'
  | 'Perbaikan Komponen'
  | 'Kalibrasi & Uji Fungsi';

export interface ServiceRecord {
  id: string;
  tanggalServis: string; // YYYY-MM-DD
  jenisTindakan: ServiceActionType;
  teknisi: string;
  catatan: string;
}

export interface LabAsset {
  id: string;
  kodeAset: string;
  namaPerangkat: string;
  kategori: AssetCategory;
  lokasiLab: string;
  tanggalPengadaan: string; // YYYY-MM-DD
  intervalPerawatanHari: number;
  jadwalServisBerikutnya: string; // YYYY-MM-DD
  catatanAwal: string;
  riwayatServis: ServiceRecord[];
}

export interface AssetAge {
  years: number;
  months: number;
  totalMonths: number;
  label: string;
}

export interface AssetEvaluation {
  status: AssetCondition;
  reason: string;
  daysUntilService: number;
  nextServiceDate: string;
  age: AssetAge;
  recentRepairCount: number;
  lastServiceDate: string | null;
}

export interface SummaryMetrics {
  totalAssets: number;
  needsImmediateAttention: number;
  servicesThisMonth: number;
}

export interface NewAssetInput {
  kodeAset: string;
  namaPerangkat: string;
  kategori: AssetCategory;
  lokasiLab: string;
  tanggalPengadaan: string;
  intervalPerawatanHari: number;
  catatanAwal: string;
}

export interface NewServiceInput {
  tanggalServis: string;
  jenisTindakan: ServiceActionType;
  teknisi: string;
  catatan: string;
}

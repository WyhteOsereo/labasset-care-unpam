import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysToIso,
  calculateAssetAge,
  computeSummaryMetrics,
  createNewAsset,
  evaluateAssetStatus,
  generateAssetCsv,
  recordServiceOnAsset,
} from './assetLifecycle';
import type { LabAsset } from '../types/asset';

const REF_DATE = '2026-12-10';

test('calculateAssetAge computes years and months accurately', () => {
  assert.deepEqual(calculateAssetAge('2023-06-15', REF_DATE), {
    years: 3,
    months: 5,
    totalMonths: 41,
    label: '3 thn 5 bln',
  });

  assert.deepEqual(calculateAssetAge('2026-04-10', REF_DATE), {
    years: 0,
    months: 8,
    totalMonths: 8,
    label: '8 bln',
  });

  assert.deepEqual(calculateAssetAge('2024-12-10', REF_DATE), {
    years: 2,
    months: 0,
    totalMonths: 24,
    label: '2 thn',
  });
});

test('evaluateAssetStatus marks overdue asset as Perlu Servis', () => {
  const overdueAsset: LabAsset = {
    id: 'a-1',
    kodeAset: 'LAB-VKT-PC01',
    namaPerangkat: 'PC Praktikum Workstation 01',
    kategori: 'Komputer Desktop',
    lokasiLab: 'Lab Komputer 1 - Meja 01',
    tanggalPengadaan: '2023-01-10',
    intervalPerawatanHari: 90,
    jadwalServisBerikutnya: addDaysToIso(REF_DATE, -12),
    catatanAwal: 'Core i5-12400, RAM 16GB',
    riwayatServis: [],
  };

  const result = evaluateAssetStatus(overdueAsset, REF_DATE);
  assert.equal(result.status, 'Perlu Servis');
  assert.equal(result.daysUntilService, -12);
  assert.match(result.reason, /terlewat 12 hari/i);
});

test('evaluateAssetStatus marks approaching schedule (<=14 days) as Perlu Cek', () => {
  const upcomingAsset: LabAsset = {
    id: 'a-2',
    kodeAset: 'LAB-VKT-MON01',
    namaPerangkat: 'Monitor Dell 24 inci',
    kategori: 'Monitor',
    lokasiLab: 'Lab Komputer 1 - Meja 01',
    tanggalPengadaan: '2024-05-01',
    intervalPerawatanHari: 120,
    jadwalServisBerikutnya: addDaysToIso(REF_DATE, 7),
    catatanAwal: 'Panel IPS Full HD',
    riwayatServis: [],
  };

  const result = evaluateAssetStatus(upcomingAsset, REF_DATE);
  assert.equal(result.status, 'Perlu Cek');
  assert.equal(result.daysUntilService, 7);
});

test('evaluateAssetStatus detects frequent repairs (>=2 Perbaikan Komponen in 180 days)', () => {
  const troubledAsset: LabAsset = {
    id: 'a-3',
    kodeAset: 'LAB-VKT-UPS01',
    namaPerangkat: 'UPS APC Smart-UPS 1500VA',
    kategori: 'Catu Daya (UPS)',
    lokasiLab: 'Lab Komputer 2 - Rak Jaringan',
    tanggalPengadaan: '2023-03-01',
    intervalPerawatanHari: 90,
    jadwalServisBerikutnya: addDaysToIso(REF_DATE, 45),
    catatanAwal: 'Backup daya switch utama',
    riwayatServis: [
      {
        id: 's-2',
        tanggalServis: addDaysToIso(REF_DATE, -30),
        jenisTindakan: 'Perbaikan Komponen',
        teknisi: 'Rizky Pratama',
        catatan: 'Penggantian kipas pendingin internal',
      },
      {
        id: 's-1',
        tanggalServis: addDaysToIso(REF_DATE, -95),
        jenisTindakan: 'Perbaikan Komponen',
        teknisi: 'Rizky Pratama',
        catatan: 'Penggantian modul relay AVR',
      },
    ],
  };

  const result = evaluateAssetStatus(troubledAsset, REF_DATE);
  assert.equal(result.status, 'Perlu Servis');
  assert.equal(result.recentRepairCount, 2);
});

test('recordServiceOnAsset updates next service date and resets condition to Baik', () => {
  const overdueAsset: LabAsset = {
    id: 'a-4',
    kodeAset: 'LAB-VKT-PRJ01',
    namaPerangkat: 'Proyektor Epson EB-X500',
    kategori: 'Proyektor',
    lokasiLab: 'Lab Komputer 3 - Area Dosen',
    tanggalPengadaan: '2022-02-15',
    intervalPerawatanHari: 90,
    jadwalServisBerikutnya: addDaysToIso(REF_DATE, -20),
    catatanAwal: 'Lampu 3600 lumens',
    riwayatServis: [],
  };

  const updated = recordServiceOnAsset(overdueAsset, {
    tanggalServis: REF_DATE,
    jenisTindakan: 'Pembersihan & Repasta',
    teknisi: 'Dimas Saputra',
    catatan: 'Pembersihan filter debu dan kalibrasi fokus lensa',
  });

  assert.equal(updated.riwayatServis.length, 1);
  assert.equal(updated.jadwalServisBerikutnya, addDaysToIso(REF_DATE, 90));

  const evalAfter = evaluateAssetStatus(updated, REF_DATE);
  assert.equal(evalAfter.status, 'Baik');
  assert.equal(evalAfter.daysUntilService, 90);
});

test('createNewAsset initializes next schedule from procurement date and interval', () => {
  const created = createNewAsset({
    kodeAset: 'lab-vkt-pc10',
    namaPerangkat: 'PC Praktikum Node 10',
    kategori: 'Komputer Desktop',
    lokasiLab: 'Lab Komputer 1 - Meja 10',
    tanggalPengadaan: '2026-10-01',
    intervalPerawatanHari: 90,
    catatanAwal: 'Unit baru pengadaan semester ganjil',
  });

  assert.equal(created.kodeAset, 'LAB-VKT-PC10');
  assert.equal(created.jadwalServisBerikutnya, '2026-12-30');
});

test('computeSummaryMetrics counts total, attention needed, and services this month', () => {
  const assets: LabAsset[] = [
    {
      id: '1',
      kodeAset: 'LAB-VKT-PC01',
      namaPerangkat: 'PC 01',
      kategori: 'Komputer Desktop',
      lokasiLab: 'Lab 1',
      tanggalPengadaan: '2024-01-01',
      intervalPerawatanHari: 90,
      jadwalServisBerikutnya: addDaysToIso(REF_DATE, 40),
      catatanAwal: '',
      riwayatServis: [
        {
          id: 's1',
          tanggalServis: '2026-12-03',
          jenisTindakan: 'Perawatan Rutin',
          teknisi: 'Andi',
          catatan: 'Cek rutin',
        },
      ],
    },
    {
      id: '2',
      kodeAset: 'LAB-VKT-SWT01',
      namaPerangkat: 'Switch 01',
      kategori: 'Perangkat Jaringan',
      lokasiLab: 'Rak',
      tanggalPengadaan: '2023-01-01',
      intervalPerawatanHari: 90,
      jadwalServisBerikutnya: addDaysToIso(REF_DATE, -3),
      catatanAwal: '',
      riwayatServis: [],
    },
  ];

  const metrics = computeSummaryMetrics(assets, REF_DATE);
  assert.deepEqual(metrics, {
    totalAssets: 2,
    needsImmediateAttention: 1,
    servicesThisMonth: 1,
  });
});

test('generateAssetCsv formats UTF-8 BOM CSV and escapes commas/quotes', () => {
  const assets: LabAsset[] = [
    {
      id: '1',
      kodeAset: 'LAB-VKT-PC01',
      namaPerangkat: 'PC "Utama", Lab 1',
      kategori: 'Komputer Desktop',
      lokasiLab: 'Lab Komputer 1 - Meja 01',
      tanggalPengadaan: '2025-01-10',
      intervalPerawatanHari: 90,
      jadwalServisBerikutnya: '2027-01-20',
      catatanAwal: 'Catatan',
      riwayatServis: [],
    },
  ];

  const csv = generateAssetCsv(assets, REF_DATE);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"PC ""Utama"", Lab 1"'));
  assert.ok(csv.includes('LAB-VKT-PC01'));
});

import type { LabAsset } from '../types/asset';
import { addDaysToIso, getTodayIso } from '../utils/assetLifecycle';

function clampToCurrentMonthPast(referenceDate: string, daysBack: number): string {
  const monthStart = `${referenceDate.slice(0, 7)}-01`;
  const candidate = addDaysToIso(referenceDate, -daysBack);
  return candidate < monthStart ? monthStart : candidate;
}

export function createSeedAssets(referenceDate: string = getTodayIso()): LabAsset[] {
  const serviceRecentA = clampToCurrentMonthPast(referenceDate, 2);
  const serviceRecentB = clampToCurrentMonthPast(referenceDate, 5);

  return [
    {
      id: 'seed-pc-01',
      kodeAset: 'LAB-VKT-PC01',
      namaPerangkat: 'PC Workstation Praktikum 01 (Core i5-11400 / 16GB)',
      kategori: 'Komputer Desktop',
      lokasiLab: 'Lab Komputer 1 - Meja 01',
      tanggalPengadaan: addDaysToIso(referenceDate, -(4 * 365 + 95)),
      intervalPerawatanHari: 90,
      jadwalServisBerikutnya: addDaysToIso(referenceDate, -11),
      catatanAwal:
        'Intel Core i5-11400, RAM 16GB DDR4, SSD NVMe 512GB. Digunakan untuk praktikum Pemrograman Web & Basis Data.',
      riwayatServis: [
        {
          id: 'srv-pc01-2',
          tanggalServis: addDaysToIso(referenceDate, -101),
          jenisTindakan: 'Pembersihan & Repasta',
          teknisi: 'Rizky Pratama, S.Kom.',
          catatan:
            'Pembersihan debu heatsink prosesor, penggantian pasta termal Arctic MX-4, dan pembersihan filter casing.',
        },
        {
          id: 'srv-pc01-1',
          tanggalServis: addDaysToIso(referenceDate, -210),
          jenisTindakan: 'Perbaikan Komponen',
          teknisi: 'Dimas Saputra',
          catatan:
            'Penggantian kipas exhaust belakang 120mm karena suara bising dan putaran melambat.',
        },
      ],
    },
    {
      id: 'seed-mon-01',
      kodeAset: 'LAB-VKT-MON01',
      namaPerangkat: 'Monitor LED ASUS ProArt 24" IPS',
      kategori: 'Monitor',
      lokasiLab: 'Lab Komputer 1 - Meja 04',
      tanggalPengadaan: addDaysToIso(referenceDate, -(2 * 365 + 185)),
      intervalPerawatanHari: 120,
      jadwalServisBerikutnya: addDaysToIso(serviceRecentB, 120),
      catatanAwal:
        'Resolusi Full HD 1920×1080, koneksi DisplayPort & HDMI. Digunakan di meja praktikum desain antarmuka.',
      riwayatServis: [
        {
          id: 'srv-mon01-2',
          tanggalServis: serviceRecentB,
          jenisTindakan: 'Kalibrasi & Uji Fungsi',
          teknisi: 'Fajar Hidayat',
          catatan:
            'Kalibrasi tingkat kecerahan panel, pengecekan port HDMI, dan pembersihan layar dengan cairan antistatis.',
        },
        {
          id: 'srv-mon01-1',
          tanggalServis: addDaysToIso(referenceDate, -135),
          jenisTindakan: 'Perawatan Rutin',
          teknisi: 'Fajar Hidayat',
          catatan: 'Pemeriksaan kabel daya dan stabilitas dudukan VESA meja.',
        },
      ],
    },
    {
      id: 'seed-prj-01',
      kodeAset: 'LAB-VKT-PRJ01',
      namaPerangkat: 'Proyektor Epson EB-X500 XGA 3600 Lumens',
      kategori: 'Proyektor',
      lokasiLab: 'Lab Komputer 1 - Area Dosen',
      tanggalPengadaan: addDaysToIso(referenceDate, -(3 * 365 + 260)),
      intervalPerawatanHari: 90,
      jadwalServisBerikutnya: addDaysToIso(referenceDate, 6),
      catatanAwal:
        'Terpasang di bracket plafon depan ruang Lab 1 dengan kabel HDMI 15 meter ke meja dosen.',
      riwayatServis: [
        {
          id: 'srv-prj01-2',
          tanggalServis: addDaysToIso(referenceDate, -84),
          jenisTindakan: 'Pembersihan & Repasta',
          teknisi: 'Dimas Saputra',
          catatan:
            'Pembersihan filter udara samping dan penyedotan debu ruang optik untuk mencegah overheat lampu.',
        },
        {
          id: 'srv-prj01-1',
          tanggalServis: addDaysToIso(referenceDate, -178),
          jenisTindakan: 'Kalibrasi & Uji Fungsi',
          teknisi: 'Rizky Pratama, S.Kom.',
          catatan: 'Kalibrasi keystone, fokus lensa, dan pengecekan jam pakai lampu (1.840 jam).',
        },
      ],
    },
    {
      id: 'seed-swt-01',
      kodeAset: 'LAB-VKT-SWT01',
      namaPerangkat: 'Switch Managed Cisco Catalyst 2960-X 24-Port',
      kategori: 'Perangkat Jaringan',
      lokasiLab: 'Lab Komputer 2 - Rak Jaringan',
      tanggalPengadaan: addDaysToIso(referenceDate, -(3 * 365 + 65)),
      intervalPerawatanHari: 90,
      jadwalServisBerikutnya: addDaysToIso(serviceRecentA, 90),
      catatanAwal:
        'Switch distribusi VLAN praktikum Jaringan Komputer untuk 24 node workstation Lab 2.',
      riwayatServis: [
        {
          id: 'srv-swt01-2',
          tanggalServis: serviceRecentA,
          jenisTindakan: 'Perawatan Rutin',
          teknisi: 'Rizky Pratama, S.Kom.',
          catatan:
            'Inspeksi konektor RJ45 seluruh port, pembersihan debu blower rak, dan verifikasi suhu operasional.',
        },
        {
          id: 'srv-swt01-1',
          tanggalServis: addDaysToIso(referenceDate, -92),
          jenisTindakan: 'Perawatan Rutin',
          teknisi: 'Rizky Pratama, S.Kom.',
          catatan: 'Backup konfigurasi VLAN dan pembersihan kabel patch cord di rak.',
        },
      ],
    },
    {
      id: 'seed-ups-01',
      kodeAset: 'LAB-VKT-UPS01',
      namaPerangkat: 'UPS APC Smart-UPS 1500VA Rackmount',
      kategori: 'Catu Daya (UPS)',
      lokasiLab: 'Lab Komputer 2 - Rak Jaringan',
      tanggalPengadaan: addDaysToIso(referenceDate, -(3 * 365 + 310)),
      intervalPerawatanHari: 90,
      jadwalServisBerikutnya: addDaysToIso(referenceDate, 24),
      catatanAwal:
        'Cadangan daya utama untuk switch jaringan dan router Lab Komputer 2.',
      riwayatServis: [
        {
          id: 'srv-ups01-3',
          tanggalServis: addDaysToIso(referenceDate, -34),
          jenisTindakan: 'Perbaikan Komponen',
          teknisi: 'Dimas Saputra',
          catatan:
            'Penggantian kipas pendingin internal UPS karena indikator overheat sempat menyala saat beban puncak.',
        },
        {
          id: 'srv-ups01-2',
          tanggalServis: addDaysToIso(referenceDate, -108),
          jenisTindakan: 'Perbaikan Komponen',
          teknisi: 'Dimas Saputra',
          catatan:
            'Penggantian modul relay AVR dan pengecekan tegangan baterai (24,4V nominal).',
        },
        {
          id: 'srv-ups01-1',
          tanggalServis: addDaysToIso(referenceDate, -205),
          jenisTindakan: 'Perawatan Rutin',
          teknisi: 'Fajar Hidayat',
          catatan: 'Uji beban simulasi pemadaman listrik selama 10 menit.',
        },
      ],
    },
    {
      id: 'seed-pc-04',
      kodeAset: 'LAB-VKT-PC04',
      namaPerangkat: 'PC Praktikum Jaringan Node 04 (Core i5-12400 / 16GB)',
      kategori: 'Komputer Desktop',
      lokasiLab: 'Lab Komputer 2 - Meja 04',
      tanggalPengadaan: addDaysToIso(referenceDate, -(2 * 365 + 35)),
      intervalPerawatanHari: 90,
      jadwalServisBerikutnya: addDaysToIso(referenceDate, 56),
      catatanAwal:
        'Dual NIC Gigabit LAN terpasang untuk praktikum simulasi routing dan keamanan jaringan.',
      riwayatServis: [
        {
          id: 'srv-pc04-1',
          tanggalServis: addDaysToIso(referenceDate, -34),
          jenisTindakan: 'Pembersihan & Repasta',
          teknisi: 'Fajar Hidayat',
          catatan: 'Pembersihan debu motherboard, perapian kabel SATA/power, dan uji kestabilan NIC.',
        },
      ],
    },
    {
      id: 'seed-srv-01',
      kodeAset: 'LAB-VKT-SRV01',
      namaPerangkat: 'Server Lokal Praktikum Basis Data Dell PowerEdge T340',
      kategori: 'Server & Penyimpanan',
      lokasiLab: 'Lab Komputer 3 - Area Dosen',
      tanggalPengadaan: addDaysToIso(referenceDate, -(4 * 365 + 185)),
      intervalPerawatanHari: 60,
      jadwalServisBerikutnya: addDaysToIso(referenceDate, 10),
      catatanAwal:
        'Intel Xeon E-2224, RAM ECC 32GB, RAID-1 2×2TB SAS. Hosting repository lokal dan server PostgreSQL praktikum.',
      riwayatServis: [
        {
          id: 'srv-srv01-2',
          tanggalServis: addDaysToIso(referenceDate, -50),
          jenisTindakan: 'Pembersihan & Repasta',
          teknisi: 'Rizky Pratama, S.Kom.',
          catatan: 'Pembersihan blower fan depan, pengecekan status SMART disk RAID-1 (sehat).',
        },
        {
          id: 'srv-srv01-1',
          tanggalServis: addDaysToIso(referenceDate, -142),
          jenisTindakan: 'Perbaikan Komponen',
          teknisi: 'Rizky Pratama, S.Kom.',
          catatan: 'Penggantian satu modul PSU redundant 495W yang gagal deteksi daya.',
        },
      ],
    },
    {
      id: 'seed-pc-08',
      kodeAset: 'LAB-VKT-PC08',
      namaPerangkat: 'PC Praktikum Pemrograman Visual 08 (Core i3-10100 / 8GB)',
      kategori: 'Komputer Desktop',
      lokasiLab: 'Lab Komputer 3 - Meja 08',
      tanggalPengadaan: addDaysToIso(referenceDate, -(5 * 365 + 40)),
      intervalPerawatanHari: 90,
      jadwalServisBerikutnya: addDaysToIso(referenceDate, -18),
      catatanAwal:
        'Unit generasi awal Lab 3. Rencana evaluasi peningkatan kapasitas RAM atau peremajaan PSU.',
      riwayatServis: [
        {
          id: 'srv-pc08-2',
          tanggalServis: addDaysToIso(referenceDate, -108),
          jenisTindakan: 'Perbaikan Komponen',
          teknisi: 'Dimas Saputra',
          catatan: 'Penggantian PSU 500W 80+ Bronze setelah kendala mati mendadak saat praktikum.',
        },
        {
          id: 'srv-pc08-1',
          tanggalServis: addDaysToIso(referenceDate, -200),
          jenisTindakan: 'Pembersihan & Repasta',
          teknisi: 'Fajar Hidayat',
          catatan: 'Repasta prosesor, pembersihan pin RAM dengan contact cleaner.',
        },
      ],
    },
    {
      id: 'seed-mon-02',
      kodeAset: 'LAB-VKT-MON02',
      namaPerangkat: 'Monitor LG IPS 24MP400 Full HD',
      kategori: 'Monitor',
      lokasiLab: 'Lab Komputer 3 - Meja 02',
      tanggalPengadaan: addDaysToIso(referenceDate, -(1 * 365 + 125)),
      intervalPerawatanHari: 120,
      jadwalServisBerikutnya: addDaysToIso(referenceDate, 62),
      catatanAwal: 'Unit pengadaan baru untuk meja praktikum pemrograman web mahasiswa.',
      riwayatServis: [
        {
          id: 'srv-mon02-1',
          tanggalServis: addDaysToIso(referenceDate, -58),
          jenisTindakan: 'Perawatan Rutin',
          teknisi: 'Fajar Hidayat',
          catatan: 'Pembersihan panel dan pengecekan adaptor daya DC 19V.',
        },
      ],
    },
    {
      id: 'seed-rtr-01',
      kodeAset: 'LAB-VKT-RTR01',
      namaPerangkat: 'Router MikroTik RB4011iGS+RM',
      kategori: 'Perangkat Jaringan',
      lokasiLab: 'Lab Komputer 1 - Rak Jaringan',
      tanggalPengadaan: addDaysToIso(referenceDate, -(2 * 365 + 280)),
      intervalPerawatanHari: 90,
      jadwalServisBerikutnya: addDaysToIso(referenceDate, 38),
      catatanAwal:
        'Gateway utama bandwidth praktikum Lab 1 dan Lab 2 dengan port SFP+ 10G uplink.',
      riwayatServis: [
        {
          id: 'srv-rtr01-1',
          tanggalServis: addDaysToIso(referenceDate, -52),
          jenisTindakan: 'Perawatan Rutin',
          teknisi: 'Rizky Pratama, S.Kom.',
          catatan: 'Pembersihan kisi ventilasi pasif, cek kestabilan port SFP+, dan ekspor backup config.',
        },
      ],
    },
  ];
}

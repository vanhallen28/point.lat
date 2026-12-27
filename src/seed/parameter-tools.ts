import type { ParameterTersimpan } from '@/modules/hitung'
import { kunciGajiPokok } from '@/modules/hitung/gaji-pns'

/**
 * Parameter awal kalkulator (spesifikasi §3: aturan pajak dan iuran diverifikasi ke sumber resmi dan
 * disimpan sebagai parameter bertanggal). Persen ditulis seperti di peraturan (1,5 berarti 1,5%).
 * Diverifikasi 5 November 2026 (gaji PNS 27 Desember 2026); sumber dan catatan ikut tersimpan di CMS supaya pemilik tahu kapan
 * harus memperbarui. Tes unit modul hitung memakai data yang sama.
 */
export type ParameterAwal = ParameterTersimpan & { sumber: { judul: string; url: string }; catatan?: string }

const SUMBER = {
  ter: {
    judul: 'Lampiran PP 58 Tahun 2023 tentang Tarif Pemotongan PPh Pasal 21 (DJP)',
    url: 'https://www.pajak.go.id/sites/default/files/lampiran/Lampiran%20PP58TAHUN2023.pdf',
  },
  ptkp: { judul: 'Penghasilan Tidak Kena Pajak (DJP)', url: 'https://pajak.go.id/penghasilan-tidak-kena-pajak' },
  pasal17: {
    judul: 'Memotret Keberpihakan UU HPP pada Rakyat Kecil (DJP)',
    url: 'https://www.pajak.go.id/id/artikel/memotret-keberpihakan-uu-hpp-pada-rakyat-kecil',
  },
  pmk168: { judul: 'PMK 168 Tahun 2023 Pasal 10 (JDIH)', url: 'https://peraturan.go.id/files/permenkeu-no-168-tahun-2023.pdf' },
  bpjsKesehatan: {
    judul: 'Perpres 64 Tahun 2020 Pasal 30 dan 32 (JDIH Kemenkeu)',
    url: 'https://jdih.kemenkeu.go.id/download/179608f7-a2a0-41c0-aaec-e7d60eb36054/64TAHUN2020PERPRES.pdf',
  },
  bpjsTk: {
    judul: 'Berapa Besaran Iuran JHT, JKK, JKM, JP dan JKP? (BPJS Ketenagakerjaan)',
    url: 'https://www.bpjsketenagakerjaan.go.id/artikel/18913/artikel-berapa-besaran-iuran-jht,-jkk,-jkm,-jp-dan-jkp',
  },
  jp2026: {
    judul: 'Surat BPJS Ketenagakerjaan B/1226/022026: Batas Upah dan Manfaat Jaminan Pensiun 2026',
    url: 'https://494075.fs1.hubspotusercontent-na1.net/hubfs/494075/compliance-portal/notification-number-b1226022026.pdf',
  },
}

/** Baris tabel dari pasangan [batas atas, tarif]; batas `null` berarti tanpa batas. */
const tabel = (baris: [number | null, number][]) => baris.map(([batas, nilai]) => ({ batas: batas === null ? null : Math.round(batas), nilai }))

const JT = 1_000_000

export const PARAMETER_GAJI: ParameterAwal[] = [
  { toolId: 'gaji-bersih', kunci: 'ptkp-dasar', nilai: 54 * JT, berlakuMulai: '2016-01-01', sumber: SUMBER.ptkp, catatan: 'PMK 101/PMK.010/2016, berlaku sejak tahun pajak 2016.' },
  { toolId: 'gaji-bersih', kunci: 'ptkp-kawin', nilai: 4_500_000, berlakuMulai: '2016-01-01', sumber: SUMBER.ptkp },
  { toolId: 'gaji-bersih', kunci: 'ptkp-tanggungan', nilai: 4_500_000, berlakuMulai: '2016-01-01', sumber: SUMBER.ptkp, catatan: 'Paling banyak 3 tanggungan.' },
  {
    toolId: 'gaji-bersih',
    kunci: 'ter-a',
    berlakuMulai: '2024-01-01',
    sumber: SUMBER.ter,
    catatan: 'Status TK/0, TK/1, dan K/0.',
    tabel: tabel([
      [5.4 * JT, 0], [5.65 * JT, 0.25], [5.95 * JT, 0.5], [6.3 * JT, 0.75], [6.75 * JT, 1], [7.5 * JT, 1.25], [8.55 * JT, 1.5],
      [9.65 * JT, 1.75], [10.05 * JT, 2], [10.35 * JT, 2.25], [10.7 * JT, 2.5], [11.05 * JT, 3], [11.6 * JT, 3.5], [12.5 * JT, 4],
      [13.75 * JT, 5], [15.1 * JT, 6], [16.95 * JT, 7], [19.75 * JT, 8], [24.15 * JT, 9], [26.45 * JT, 10], [28 * JT, 11],
      [30.05 * JT, 12], [32.4 * JT, 13], [35.4 * JT, 14], [39.1 * JT, 15], [43.85 * JT, 16], [47.8 * JT, 17], [51.4 * JT, 18],
      [56.3 * JT, 19], [62.2 * JT, 20], [68.6 * JT, 21], [77.5 * JT, 22], [89 * JT, 23], [103 * JT, 24], [125 * JT, 25],
      [157 * JT, 26], [206 * JT, 27], [337 * JT, 28], [454 * JT, 29], [550 * JT, 30], [695 * JT, 31], [910 * JT, 32],
      [1400 * JT, 33], [null, 34],
    ]),
  },
  {
    toolId: 'gaji-bersih',
    kunci: 'ter-b',
    berlakuMulai: '2024-01-01',
    sumber: SUMBER.ter,
    catatan: 'Status TK/2, TK/3, K/1, dan K/2.',
    tabel: tabel([
      [6.2 * JT, 0], [6.5 * JT, 0.25], [6.85 * JT, 0.5], [7.3 * JT, 0.75], [9.2 * JT, 1], [10.75 * JT, 1.5], [11.25 * JT, 2],
      [11.6 * JT, 2.5], [12.6 * JT, 3], [13.6 * JT, 4], [14.95 * JT, 5], [16.4 * JT, 6], [18.45 * JT, 7], [21.85 * JT, 8],
      [26 * JT, 9], [27.7 * JT, 10], [29.35 * JT, 11], [31.45 * JT, 12], [33.95 * JT, 13], [37.1 * JT, 14], [41.1 * JT, 15],
      [45.8 * JT, 16], [49.5 * JT, 17], [53.8 * JT, 18], [58.5 * JT, 19], [64 * JT, 20], [71 * JT, 21], [80 * JT, 22],
      [93 * JT, 23], [109 * JT, 24], [129 * JT, 25], [163 * JT, 26], [211 * JT, 27], [374 * JT, 28], [459 * JT, 29],
      [555 * JT, 30], [704 * JT, 31], [957 * JT, 32], [1405 * JT, 33], [null, 34],
    ]),
  },
  {
    toolId: 'gaji-bersih',
    kunci: 'ter-c',
    berlakuMulai: '2024-01-01',
    sumber: SUMBER.ter,
    catatan: 'Status K/3.',
    tabel: tabel([
      [6.6 * JT, 0], [6.95 * JT, 0.25], [7.35 * JT, 0.5], [7.8 * JT, 0.75], [8.85 * JT, 1], [9.8 * JT, 1.25], [10.95 * JT, 1.5],
      [11.2 * JT, 1.75], [12.05 * JT, 2], [12.95 * JT, 3], [14.15 * JT, 4], [15.55 * JT, 5], [17.05 * JT, 6], [19.5 * JT, 7],
      [22.7 * JT, 8], [26.6 * JT, 9], [28.1 * JT, 10], [30.1 * JT, 11], [32.6 * JT, 12], [35.4 * JT, 13], [38.9 * JT, 14],
      [43 * JT, 15], [47.4 * JT, 16], [51.2 * JT, 17], [55.8 * JT, 18], [60.4 * JT, 19], [66.7 * JT, 20], [74.5 * JT, 21],
      [83.2 * JT, 22], [95.6 * JT, 23], [110 * JT, 24], [134 * JT, 25], [169 * JT, 26], [221 * JT, 27], [390 * JT, 28],
      [463 * JT, 29], [561 * JT, 30], [709 * JT, 31], [965 * JT, 32], [1419 * JT, 33], [null, 34],
    ]),
  },
  {
    toolId: 'gaji-bersih',
    kunci: 'tarif-pasal-17',
    berlakuMulai: '2022-01-01',
    sumber: SUMBER.pasal17,
    catatan: 'UU 7/2021 (HPP), berlaku sejak tahun pajak 2022.',
    tabel: tabel([[60 * JT, 5], [250 * JT, 15], [500 * JT, 25], [5000 * JT, 30], [null, 35]]),
  },
  { toolId: 'gaji-bersih', kunci: 'biaya-jabatan', nilai: 5, berlakuMulai: '2024-01-01', sumber: SUMBER.pmk168 },
  { toolId: 'gaji-bersih', kunci: 'biaya-jabatan-maks', nilai: 6 * JT, berlakuMulai: '2024-01-01', sumber: SUMBER.pmk168, catatan: 'Rp500.000 sebulan.' },
  { toolId: 'gaji-bersih', kunci: 'bpjs-kesehatan-kantor', nilai: 4, berlakuMulai: '2020-05-06', sumber: SUMBER.bpjsKesehatan },
  { toolId: 'gaji-bersih', kunci: 'bpjs-kesehatan-karyawan', nilai: 1, berlakuMulai: '2020-05-06', sumber: SUMBER.bpjsKesehatan },
  {
    toolId: 'gaji-bersih',
    kunci: 'bpjs-kesehatan-batas',
    nilai: 12 * JT,
    berlakuMulai: '2020-05-06',
    sumber: SUMBER.bpjsKesehatan,
    catatan: 'Batas bawahnya upah minimum kabupaten atau kota. Per Oktober 2026 iuran belum berubah.',
  },
  { toolId: 'gaji-bersih', kunci: 'jht-karyawan', nilai: 2, berlakuMulai: '2015-07-01', sumber: SUMBER.bpjsTk, catatan: 'Kantor menambah 3,7%.' },
  { toolId: 'gaji-bersih', kunci: 'jp-karyawan', nilai: 1, berlakuMulai: '2015-07-01', sumber: SUMBER.bpjsTk, catatan: 'Kantor menambah 2%.' },
  {
    toolId: 'gaji-bersih',
    kunci: 'jp-batas',
    nilai: 10_547_400,
    berlakuMulai: '2025-03-01',
    berlakuSampai: '2026-02-28',
    sumber: SUMBER.jp2026,
    catatan: 'Batas tahun 2025, disebut di surat batas upah 2026.',
  },
  {
    toolId: 'gaji-bersih',
    kunci: 'jp-batas',
    nilai: 11_086_300,
    berlakuMulai: '2026-03-01',
    berlakuSampai: '2027-02-28',
    sumber: SUMBER.jp2026,
    catatan: 'Disesuaikan setiap Maret dengan pertumbuhan PDB (PP 45/2015 Pasal 29). Tambahkan batas 2027 setelah BPJS Ketenagakerjaan mengumumkannya.',
  },
  {
    toolId: 'gaji-bersih',
    kunci: 'jkk',
    nilai: 0.24,
    berlakuMulai: '2015-07-01',
    sumber: SUMBER.bpjsTk,
    catatan: 'Tingkat risiko sangat rendah (kerja kantor). Tingkat lain: 0,54%, 0,89%, 1,27%, 1,74%.',
  },
  { toolId: 'gaji-bersih', kunci: 'jkm', nilai: 0.3, berlakuMulai: '2015-07-01', sumber: SUMBER.bpjsTk },
]

const SUMBER_PNS = {
  gajiPokok: { judul: 'PP 5 Tahun 2024 tentang Peraturan Gaji PNS, Lampiran', url: 'https://luk.tsipil.ugm.ac.id/atur/PP5-2024GajiPNS.pdf' },
  pp7: { judul: 'PP 7 Tahun 1977 tentang Peraturan Gaji PNS', url: 'https://peraturan.go.id/files/PP+NO+7+TH+1977.pdf' },
  pp51: { judul: 'PP 51 Tahun 1992 tentang perubahan PP 7 Tahun 1977', url: 'https://peraturan.go.id/files/PP+NO+51+TH+1992.pdf' },
  beras: {
    judul: 'Cara Menghitung Tunjangan Beras PNS (Tirto, mengutip PER-3/PB/2015)',
    url: 'https://tirto.id/cara-menghitung-tunjangan-beras-pangan-pns-2024-dan-besarannya-gWxW',
  },
  umum: { judul: 'Perpres 12 Tahun 2006 tentang Tunjangan Umum PNS (JDIH Kemenkeu)', url: 'https://jdih.kemenkeu.go.id/fulltext/2006/12tahun2006perpres.htm' },
  struktural: { judul: 'Perpres 26 Tahun 2007 tentang Tunjangan Jabatan Struktural', url: 'https://peraturan.go.id/files/ps26-2007.pdf' },
  iwp: { judul: 'Keppres 8 Tahun 1977', url: 'https://peraturan.go.id/files/kp8-1977.pdf' },
}

/** Lampiran PP 5/2024: pasangan [masa kerja golongan (tahun), gaji pokok sebulan] per golongan. */
const GAJI_POKOK_PNS: Record<string, [number, number][]> = {
  'I/a': [[0, 1_685_700], [2, 1_738_800], [4, 1_793_500], [6, 1_850_000], [8, 1_908_300], [10, 1_968_400], [12, 2_030_400], [14, 2_094_300], [16, 2_160_300], [18, 2_228_300], [20, 2_298_500], [22, 2_370_900], [24, 2_445_500], [26, 2_522_600]],
  'I/b': [[3, 1_840_800], [5, 1_898_800], [7, 1_958_600], [9, 2_020_300], [11, 2_083_900], [13, 2_149_600], [15, 2_217_300], [17, 2_287_100], [19, 2_359_100], [21, 2_433_400], [23, 2_510_100], [25, 2_589_100], [27, 2_670_700]],
  'I/c': [[3, 1_918_700], [5, 1_979_100], [7, 2_041_500], [9, 2_105_800], [11, 2_172_100], [13, 2_240_500], [15, 2_311_100], [17, 2_383_900], [19, 2_458_900], [21, 2_536_400], [23, 2_616_300], [25, 2_698_700], [27, 2_783_700]],
  'I/d': [[3, 1_999_900], [5, 2_062_900], [7, 2_127_800], [9, 2_194_800], [11, 2_264_000], [13, 2_335_300], [15, 2_408_800], [17, 2_484_700], [19, 2_562_900], [21, 2_643_700], [23, 2_726_900], [25, 2_812_800], [27, 2_901_400]],
  'II/a': [[0, 2_184_000], [1, 2_218_400], [3, 2_288_200], [5, 2_360_300], [7, 2_434_600], [9, 2_511_300], [11, 2_590_400], [13, 2_672_000], [15, 2_756_200], [17, 2_843_000], [19, 2_932_500], [21, 3_024_900], [23, 3_120_100], [25, 3_218_400], [27, 3_319_800], [29, 3_424_300], [31, 3_532_200], [33, 3_643_400]],
  'II/b': [[3, 2_385_000], [5, 2_460_100], [7, 2_537_600], [9, 2_617_500], [11, 2_700_000], [13, 2_785_000], [15, 2_872_700], [17, 2_963_200], [19, 3_056_500], [21, 3_152_800], [23, 3_252_100], [25, 3_354_500], [27, 3_460_200], [29, 3_569_200], [31, 3_681_600], [33, 3_797_500]],
  'II/c': [[3, 2_485_900], [5, 2_564_200], [7, 2_645_000], [9, 2_728_300], [11, 2_814_200], [13, 2_902_800], [15, 2_994_300], [17, 3_088_600], [19, 3_185_800], [21, 3_286_200], [23, 3_389_700], [25, 3_496_400], [27, 3_606_500], [29, 3_720_100], [31, 3_837_300], [33, 3_958_200]],
  'II/d': [[3, 2_591_100], [5, 2_672_700], [7, 2_756_800], [9, 2_843_700], [11, 2_933_200], [13, 3_025_600], [15, 3_120_900], [17, 3_219_200], [19, 3_320_600], [21, 3_425_200], [23, 3_533_100], [25, 3_644_300], [27, 3_759_100], [29, 3_877_500], [31, 3_999_600], [33, 4_125_600]],
  'III/a': [[0, 2_785_700], [2, 2_873_500], [4, 2_964_000], [6, 3_057_300], [8, 3_153_600], [10, 3_252_900], [12, 3_355_400], [14, 3_461_100], [16, 3_570_100], [18, 3_682_500], [20, 3_798_500], [22, 3_918_100], [24, 4_041_500], [26, 4_168_800], [28, 4_300_100], [30, 4_435_500], [32, 4_575_200]],
  'III/b': [[0, 2_903_600], [2, 2_995_000], [4, 3_089_300], [6, 3_186_600], [8, 3_287_000], [10, 3_390_500], [12, 3_497_300], [14, 3_607_500], [16, 3_721_100], [18, 3_838_300], [20, 3_959_200], [22, 4_083_900], [24, 4_212_500], [26, 4_345_100], [28, 4_482_000], [30, 4_623_200], [32, 4_768_800]],
  'III/c': [[0, 3_026_400], [2, 3_121_700], [4, 3_220_000], [6, 3_321_400], [8, 3_426_000], [10, 3_533_900], [12, 3_645_200], [14, 3_760_100], [16, 3_878_500], [18, 4_000_600], [20, 4_126_600], [22, 4_256_600], [24, 4_390_700], [26, 4_528_900], [28, 4_671_600], [30, 4_818_700], [32, 4_970_500]],
  'III/d': [[0, 3_154_400], [2, 3_253_700], [4, 3_356_200], [6, 3_461_900], [8, 3_571_000], [10, 3_683_400], [12, 3_799_400], [14, 3_919_100], [16, 4_042_500], [18, 4_169_900], [20, 4_301_200], [22, 4_436_700], [24, 4_576_400], [26, 4_720_500], [28, 4_869_200], [30, 5_022_500], [32, 5_180_700]],
  'IV/a': [[0, 3_287_800], [2, 3_391_400], [4, 3_498_200], [6, 3_608_400], [8, 3_722_000], [10, 3_839_200], [12, 3_960_200], [14, 4_084_900], [16, 4_213_500], [18, 4_346_200], [20, 4_483_100], [22, 4_624_300], [24, 4_770_000], [26, 4_920_200], [28, 5_075_200], [30, 5_235_000], [32, 5_399_900]],
  'IV/b': [[0, 3_426_900], [2, 3_534_800], [4, 3_646_200], [6, 3_761_000], [8, 3_879_500], [10, 4_001_600], [12, 4_127_700], [14, 4_257_700], [16, 4_391_800], [18, 4_530_100], [20, 4_672_800], [22, 4_819_900], [24, 4_971_700], [26, 5_128_300], [28, 5_289_800], [30, 5_456_400], [32, 5_628_300]],
  'IV/c': [[0, 3_571_900], [2, 3_684_400], [4, 3_800_400], [6, 3_920_100], [8, 4_043_600], [10, 4_170_900], [12, 4_302_300], [14, 4_437_800], [16, 4_577_500], [18, 4_721_700], [20, 4_870_400], [22, 5_023_800], [24, 5_182_000], [26, 5_345_200], [28, 5_513_600], [30, 5_687_200], [32, 5_866_400]],
  'IV/d': [[0, 3_723_000], [2, 3_840_200], [4, 3_961_200], [6, 4_085_900], [8, 4_214_600], [10, 4_347_300], [12, 4_484_300], [14, 4_625_500], [16, 4_771_200], [18, 4_921_400], [20, 5_076_400], [22, 5_236_300], [24, 5_401_200], [26, 5_571_400], [28, 5_746_800], [30, 5_927_800], [32, 6_114_500]],
  'IV/e': [[0, 3_880_400], [2, 4_002_700], [4, 4_128_700], [6, 4_258_700], [8, 4_392_900], [10, 4_531_200], [12, 4_673_900], [14, 4_821_100], [16, 4_973_000], [18, 5_129_600], [20, 5_291_200], [22, 5_457_800], [24, 5_629_700], [26, 5_807_000], [28, 5_989_900], [30, 6_178_600], [32, 6_373_200]],
}

export const PARAMETER_GAJI_PNS: ParameterAwal[] = [
  ...Object.entries(GAJI_POKOK_PNS).map(
    ([golongan, baris]): ParameterAwal => ({
      toolId: 'gaji-pns',
      kunci: kunciGajiPokok(golongan),
      berlakuMulai: '2024-01-01',
      sumber: SUMBER_PNS.gajiPokok,
      catatan: 'Kolom batas = masa kerja mulai (tahun). Masa kerja di antara dua baris memakai baris terakhir yang sudah dicapai.',
      tabel: tabel(baris),
    }),
  ),
  { toolId: 'gaji-pns', kunci: 'cpns', nilai: 80, berlakuMulai: '1977-04-01', sumber: SUMBER_PNS.pp7, catatan: 'Pasal 5.' },
  { toolId: 'gaji-pns', kunci: 'tunjangan-pasangan', nilai: 10, berlakuMulai: '1992-04-01', sumber: SUMBER_PNS.pp51, catatan: 'Mengganti 5% di PP 7/1977.' },
  { toolId: 'gaji-pns', kunci: 'tunjangan-anak', nilai: 2, berlakuMulai: '1977-04-01', sumber: SUMBER_PNS.pp7, catatan: 'Pasal 16. Paling banyak 2 anak (Keppres 16/1994 dan Keppres 42/2002).' },
  { toolId: 'gaji-pns', kunci: 'beras-kg', nilai: 10, berlakuMulai: '2015-01-01', sumber: SUMBER_PNS.beras },
  {
    toolId: 'gaji-pns',
    kunci: 'beras-harga',
    nilai: 7242,
    berlakuMulai: '2015-01-01',
    sumber: SUMBER_PNS.beras,
    catatan: 'PER-3/PB/2015, tanggal mulai diisi awal tahun aturannya. Aturan yang lebih baru belum ditemukan per 27 Desember 2026; cocokkan dengan slip gaji.',
  },
  {
    toolId: 'gaji-pns',
    kunci: 'tunjangan-umum',
    berlakuMulai: '2006-01-01',
    sumber: SUMBER_PNS.umum,
    tabel: [
      { label: 'I', nilai: 175_000 },
      { label: 'II', nilai: 180_000 },
      { label: 'III', nilai: 185_000 },
      { label: 'IV', nilai: 190_000 },
    ],
  },
  {
    toolId: 'gaji-pns',
    kunci: 'tunjangan-struktural',
    berlakuMulai: '2007-01-01',
    sumber: SUMBER_PNS.struktural,
    tabel: [
      { label: 'I.a', nilai: 5_500_000 },
      { label: 'I.b', nilai: 4_375_000 },
      { label: 'II.a', nilai: 3_250_000 },
      { label: 'II.b', nilai: 2_025_000 },
      { label: 'III.a', nilai: 1_260_000 },
      { label: 'III.b', nilai: 980_000 },
      { label: 'IV.a', nilai: 540_000 },
      { label: 'IV.b', nilai: 490_000 },
      { label: 'V.a', nilai: 360_000 },
    ],
  },
  { toolId: 'gaji-pns', kunci: 'iwp', nilai: 8, berlakuMulai: '1977-04-01', sumber: SUMBER_PNS.iwp, catatan: 'Pensiun 4,75% dan tabungan hari tua 3,25%. Iuran kesehatan 2% di aturan ini diganti BPJS Kesehatan.' },
  { toolId: 'gaji-pns', kunci: 'bpjs-kesehatan', nilai: 1, berlakuMulai: '2020-05-06', sumber: SUMBER.bpjsKesehatan },
  { toolId: 'gaji-pns', kunci: 'bpjs-kesehatan-batas', nilai: 12 * JT, berlakuMulai: '2020-05-06', sumber: SUMBER.bpjsKesehatan },
]

export const PARAMETER_DANA_DARURAT: ParameterAwal[] = [
  {
    toolId: 'dana-darurat',
    kunci: 'kelipatan',
    berlakuMulai: '2026-01-01',
    sumber: {
      judul: 'Tidak Ada Kata Terlambat untuk Dana Darurat (OJK, Sikapi Uangmu)',
      url: 'https://sikapiuangmu.ojk.go.id/FrontEnd/CMS/Article/20586',
    },
    catatan: 'Aturan praktis, bukan peraturan. OJK: lajang 6 kali, berkeluarga atau punya tanggungan 9 sampai 12 kali pengeluaran bulanan.',
    tabel: [
      { label: 'Lajang tanpa tanggungan', nilai: 6 },
      { label: 'Menikah tanpa anak', nilai: 9 },
      { label: 'Menikah dengan anak atau punya tanggungan', nilai: 12 },
    ],
  },
]

export const PARAMETER_BMI: ParameterAwal[] = [
  {
    toolId: 'bmi-kalori',
    kunci: 'kategori-imt',
    berlakuMulai: '2026-01-01',
    sumber: { judul: 'Metadata indikator Indeks Massa Tubuh (BPS SIRUSA)', url: 'https://sirusa.web.bps.go.id/metadata/indikator/21524' },
    catatan:
      'Klasifikasi IMT dewasa Indonesia (Kemenkes): batas atas termasuk, IMT dibulatkan satu desimal. WHO memakai 25 untuk berat badan lebih dan 30 untuk obesitas. Label Normal dipakai untuk rentang berat normal.',
    tabel: [
      { label: 'Sangat kurus', batas: 16.9 },
      { label: 'Kurus', batas: 18.4 },
      { label: 'Normal', batas: 25 },
      { label: 'Gemuk', batas: 27 },
      { label: 'Obesitas', batas: null },
    ],
  },
  {
    toolId: 'bmi-kalori',
    kunci: 'faktor-aktivitas',
    berlakuMulai: '2026-01-01',
    sumber: { judul: 'Human Energy Requirements, FAO/WHO/UNU Expert Consultation, bab 5', url: 'https://www.fao.org/4/Y5686e/y5686e07.htm' },
    catatan: 'Nilai PAL contoh FAO untuk gaya hidup ringan (1,40 sampai 1,69), sedang (1,70 sampai 1,99), dan berat (2,00 sampai 2,40).',
    tabel: [
      { label: 'Ringan: kerja duduk, jarang olahraga', nilai: 1.53 },
      { label: 'Sedang: kerja tidak berat, olahraga sekitar satu jam sehari', nilai: 1.76 },
      { label: 'Berat: kerja fisik berat atau olahraga berat sekitar dua jam sehari', nilai: 2.25 },
    ],
  },
]

export const PARAMETER_IPK: ParameterAwal[] = [
  {
    toolId: 'ipk',
    kunci: 'konversi-nilai',
    berlakuMulai: '2026-01-01',
    sumber: {
      judul: 'Permendikbud 3 Tahun 2020 Pasal 26 (LLDIKTI Wilayah III)',
      url: 'https://lldikti3.kemdiktisaintek.go.id/wp-content/uploads/2024/07/Permendikbud-No.-3-Tahun-2020-Standar-Nasional-Pendidikan-Tinggi.pdf',
    },
    catatan:
      'A = 4 sampai E = 0 dari Permendikbud 3/2020; Permendiktisaintek 39/2025 tetap membolehkan nilai antara. Nilai antara di sini pola yang umum, sesuaikan dengan kampus.',
    tabel: [
      { label: 'A', nilai: 4 },
      { label: 'A-', nilai: 3.7 },
      { label: 'B+', nilai: 3.3 },
      { label: 'B', nilai: 3 },
      { label: 'B-', nilai: 2.7 },
      { label: 'C+', nilai: 2.3 },
      { label: 'C', nilai: 2 },
      { label: 'D', nilai: 1 },
      { label: 'E', nilai: 0 },
    ],
  },
]

export const PARAMETER_AWAL: ParameterAwal[] = [...PARAMETER_GAJI, ...PARAMETER_GAJI_PNS, ...PARAMETER_DANA_DARURAT, ...PARAMETER_BMI, ...PARAMETER_IPK]

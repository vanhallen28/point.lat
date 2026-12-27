import type { KodeTerpasang } from '@/modules/sematan/tipe'

/**
 * Tipe bersama modul iklan (spesifikasi §11). Aman dipakai di server, komponen publik, dan admin.
 */

/**
 * Tempat slot iklan. Setiap posisi milik satu jenis halaman, jadi editor tidak bisa memilih pasangan
 * halaman dan posisi yang tidak ada. Tidak ada posisi di dalam kotak Intinya, di atas H1, atau di dalam
 * kalkulator (spesifikasi §11).
 */
export const POSISI_IKLAN = ['artikel-tengah', 'artikel-akhir', 'rubrik', 'tools', 'beranda'] as const
export type PosisiIklan = (typeof POSISI_IKLAN)[number]

export const LABEL_POSISI_IKLAN: Record<PosisiIklan, string> = {
  'artikel-tengah': 'Artikel: di tengah isi, setelah paragraf ke-N',
  'artikel-akhir': 'Artikel: setelah isi, sebelum sumber dan FAQ',
  rubrik: 'Rubrik: setelah daftar tulisan',
  tools: 'Tools: setelah penjelasan, di luar kalkulator',
  beranda: 'Beranda: di tempat blok Slot iklan',
}

/** Nama posisi singkat untuk label baris slot di admin. */
export const LABEL_POSISI_SINGKAT: Record<PosisiIklan, string> = {
  'artikel-tengah': 'Artikel, tengah isi',
  'artikel-akhir': 'Artikel, setelah isi',
  rubrik: 'Rubrik',
  tools: 'Tools',
  beranda: 'Beranda',
}

/**
 * Ukuran tetap dari daftar ukuran iklan display AdSense. Lebar paling besar 336 px supaya muat di layar
 * 375 px (kontainer 343 px), dan tinggi tetap supaya ruangnya bisa dipesan tanpa pergeseran tata letak.
 */
export const UKURAN_IKLAN = ['persegi', 'persegi-besar', 'banner'] as const
export type UkuranIklan = (typeof UKURAN_IKLAN)[number]

export const DIMENSI_IKLAN: Record<UkuranIklan, { lebar: number; tinggi: number }> = {
  persegi: { lebar: 300, tinggi: 250 },
  'persegi-besar': { lebar: 336, tinggi: 280 },
  banner: { lebar: 320, tinggi: 100 },
}

export const LABEL_UKURAN_IKLAN: Record<UkuranIklan, string> = {
  persegi: 'Persegi 300 x 250',
  'persegi-besar': 'Persegi besar 336 x 280',
  banner: 'Banner 320 x 100',
}

/** Satu slot di global `iklan`. */
export type PengaturanSlot = {
  id: string
  posisi: PosisiIklan
  ukuran: UkuranIklan
  /** `data-ad-slot` unit iklan AdSense. */
  unit: string
  /** Hanya untuk `artikel-tengah`: iklan dipasang setelah paragraf ke berapa. */
  setelahParagraf?: number | null
  aktif: boolean
}

/**
 * Pixel dan tag pelacak (spesifikasi §28, panel Iklan & Ads). Pemilik hanya mengisi ID; kode pemasangnya ditulis
 * `pelacak.ts` dari kode resmi tiap layanan, lalu dipasang pemuat Kode sematan setelah pembaca memilih Izinkan semua.
 */
export const PLATFORM_PELACAK = ['ga4', 'gtm', 'googleAds', 'meta', 'tiktok', 'pinterest', 'linkedin', 'x', 'snapchat', 'clarity', 'uet'] as const
export type PlatformPelacak = (typeof PLATFORM_PELACAK)[number]

/** ID per layanan (sudah dirapikan); layanan tanpa ID tidak dipasang. */
export type IdPelacak = Partial<Record<PlatformPelacak, string>>

/**
 * Peristiwa situs yang bisa dikirim sebagai event konversi. Kunci tetap supaya kode situs (form, kalkulator, banner)
 * cukup memanggil `pointKonversi(kunci)`; nama event per layanan diatur pemilik.
 */
export const PERISTIWA_KONVERSI = ['daftar-newsletter', 'kirim-kontak', 'pakai-kalkulator', 'klik-sponsor'] as const
export type PeristiwaKonversi = (typeof PERISTIWA_KONVERSI)[number]

/** Nama event per layanan untuk satu peristiwa. Kosong berarti tidak dikirim ke layanan itu. */
export type EventKonversi = {
  aktif: boolean
  /** Nama event GA4 (juga dipakai Tag Manager, Microsoft Clarity, dan Microsoft Advertising). */
  ga4: string | null
  /** Label konversi Google Ads (bagian setelah garis miring di `AW-123/label`). */
  labelAds: string | null
  meta: string | null
  tiktok: string | null
  /** ID konversi LinkedIn (angka dari Campaign Manager). */
  linkedin: string | null
  /** ID event X (`tw-xxxxx-xxxxx` dari Events Manager X). */
  x: string | null
}

/** Banner sponsor (spesifikasi §28): gambar bertautan di posisi slot iklan, tanpa skrip pihak ketiga. */
export type BannerSponsor = {
  /** Id baris array Payload: kunci laporan tayangan dan klik. */
  id: string
  nama: string
  aktif: boolean
  /** URL gambar Cloudinary yang sudah disusun di server, atau `null` bila gambar belum lengkap. */
  gambar: { src: string; alt: string } | null
  tautan: string | null
  posisi: PosisiIklan
  ukuran: UkuranIklan
  setelahParagraf?: number | null
  /** Hanya posisi beranda: ID blok Slot iklan beranda tempat banner tampil. */
  idSlot?: string | null
  /** Tanggal ISO; kosong berarti sejak disimpan atau tanpa batas. */
  mulai?: string | null
  selesai?: string | null
}

/** Kode verifikasi domain di `<head>` beranda (tetap terpasang walau saklar utama mati). */
export type VerifikasiDomain = {
  google: string | null
  bing: string | null
  meta: string | null
  pinterest: string | null
  yandex: string | null
}

/** Isi global `iklan` yang dipakai situs. */
export type PengaturanIklan = {
  /**
   * Saklar utama panel Iklan & Ads: mati berarti semua pixel, kode khusus, AdSense, banner sponsor, dan event konversi
   * berhenti tanpa menghapus pengaturan. Tidak diisi dianggap menyala (data sebelum v1.7.0).
   */
  utama?: boolean
  /** Saklar Tampilkan iklan AdSense. */
  aktif: boolean
  penyedia: 'adsense'
  /** ID penerbit AdSense, `ca-pub-` diikuti 16 angka. */
  idPenerbit: string | null
  /** `data-adtest="on"`: permintaan uji (pratinjau), bukan tayangan sungguhan. */
  modeUji: boolean
  slot: PengaturanSlot[]
  adsTxtTambahan: string | null
  /** Halaman Kebijakan Privasi sudah terbit. Banner persetujuan menautkannya, jadi tanpa itu iklan tidak tampil. */
  kebijakanTerbit: boolean
  pelacak?: IdPelacak
  konversi?: Partial<Record<PeristiwaKonversi, EventKonversi>>
  sponsor?: BannerSponsor[]
  /** Kode khusus aktif yang siap dipasang pemuat Kode sematan (lihat `susunKode`). */
  kodeKhusus?: KodeTerpasang[]
  verifikasi?: VerifikasiDomain
  /** Teks banner persetujuan pengganti teks otomatis; kosong berarti teks otomatis. */
  teksBanner?: { judul: string | null; isi: string | null }
}

/** Slot AdSense yang lolos semua syarat dan siap dirender `SlotIklan`. */
export type SlotAdsense = {
  jenis?: 'adsense'
  id: string
  posisi: PosisiIklan
  lebar: number
  tinggi: number
  /** `data-ad-client`: ID penerbit. */
  klien: string
  unit: string
  uji: boolean
  setelahParagraf: number
}

/** Banner sponsor yang aktif untuk satu posisi. */
export type SlotSponsor = {
  jenis: 'sponsor'
  id: string
  posisi: PosisiIklan
  lebar: number
  tinggi: number
  nama: string
  tautan: string
  gambar: { src: string; alt: string }
  setelahParagraf: number
}

/** Isi satu posisi iklan: banner sponsor (didahulukan) atau unit AdSense. */
export type SlotSiap = SlotAdsense | SlotSponsor

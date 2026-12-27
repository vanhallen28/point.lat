/**
 * Bagian panel Iklan & Ads (spesifikasi §28): urutan tab, label menu kiri, dan judul serta penjelasan kartu kepala.
 * Dipakai skema global (server) dan komponen admin (klien), jadi tanpa impor lain. Urutan di sini = urutan tab di
 * `src/globals/Iklan.ts` = urutan ikon `nth-of-type` di `admin/iklan.scss`.
 */

export const URUTAN_BAGIAN = ['status', 'google', 'meta', 'tiktok', 'lain', 'kode', 'konversi', 'verifikasi', 'persetujuan', 'adsense', 'sponsor'] as const
export type KunciBagian = (typeof URUTAN_BAGIAN)[number]

export const BAGIAN_IKLAN: Record<KunciBagian, { label: string; judul: string; isi: string }> = {
  status: { label: 'Status', judul: 'Status', isi: 'Saklar utama semua pixel, AdSense, dan banner di situs.' },
  google: {
    label: 'Google: Analytics, Tag Manager & Ads',
    judul: 'Google: Analytics, Tag Manager & Ads',
    isi: 'Cukup isi ID; kode pemasangnya ditulis situs. Tag Google baru dimuat setelah pembaca memilih Izinkan semua, dengan Consent Mode v2.',
  },
  meta: {
    label: 'Meta: Facebook & Instagram',
    judul: 'Meta: Facebook & Instagram',
    isi: 'Meta Pixel untuk mengukur kunjungan dari iklan Facebook dan Instagram. ID ada di Events Manager, bagian Data sources.',
  },
  tiktok: { label: 'TikTok', judul: 'TikTok', isi: 'TikTok Pixel dari TikTok Ads Manager, bagian Events Manager.' },
  lain: {
    label: 'Platform lain',
    judul: 'Platform lain',
    isi: 'Pinterest, LinkedIn, X, Snapchat, Microsoft Clarity, dan Microsoft Advertising. Kosongkan yang tidak dipakai.',
  },
  kode: {
    label: 'Kode khusus',
    judul: 'Kode khusus',
    isi: 'Kode dari layanan yang tidak ada di daftar, seperti widget chat. Setiap kode memperlambat situs dan bisa membaca isi halaman, jadi tempel hanya kode dari layanan yang kamu percaya. Analitik, iklan, dan pelacak wajib memakai jenis Butuh persetujuan.',
  },
  konversi: {
    label: 'Event konversi',
    judul: 'Event konversi',
    isi: 'Peristiwa di situs yang dikirim ke layanan yang terpasang dan dihitung di Laporan. Nama yang dikosongkan memakai nama bawaan yang tampil abu-abu.',
  },
  verifikasi: {
    label: 'Verifikasi domain',
    judul: 'Verifikasi domain',
    isi: 'Tag verifikasi di beranda untuk Search Console, Bing, Meta, Pinterest, dan Yandex. Tempel kodenya atau seluruh tag <meta>. Tetap terpasang walau saklar utama mati; tag google-adsense-account dipasang otomatis dari ID penerbit AdSense.',
  },
  persetujuan: {
    label: 'Persetujuan cookie',
    judul: 'Persetujuan cookie',
    isi: 'Banner tampil bila ada yang butuh persetujuan: pixel, kode khusus jenis Butuh persetujuan, atau AdSense. Kosongkan judul dan isi untuk memakai teks otomatis yang menyebut layanan yang dimuat.',
  },
  adsense: { label: 'Google AdSense', judul: 'Google AdSense', isi: 'Unit iklan display berukuran tetap di posisi yang sudah ditentukan.' },
  sponsor: {
    label: 'Banner sponsor',
    judul: 'Banner sponsor',
    isi: 'Gambar bertautan dari sponsor langsung. Tampil di posisi slot iklan dan menggantikan AdSense di posisi itu selama masa tayang, tanpa menunggu persetujuan cookie karena tidak memuat skrip pihak ketiga. Tayangan dan klik dihitung di Laporan.',
  },
}

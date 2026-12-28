/** Data tetap untuk E2E. Database E2E hanya untuk tes lokal, jadi kredensial ini bukan rahasia. */
export const ADMIN_E2E = { email: 'e2e@point.lat', password: 'e2e-hanya-untuk-tes-lokal' }

export const UKURAN_LAYAR = [
  { lebar: 375, tinggi: 812 },
  { lebar: 768, tinggi: 1024 },
  { lebar: 1440, tinggi: 900 },
] as const

/** Slug konten contoh yang dibuat `siapkan.ts`. */
export const SLUG = {
  panduan: 'cara-hitung-gaji-bersih',
  explainer: 'apa-itu-ter-pph-21',
  sehat: 'butuh-tidur-berapa-jam',
  draf: 'draf-belum-terbit',
  danaDarurat: 'cara-menyiapkan-dana-darurat',
  belajar: 'jadwal-snbt-2027',
  tekno: 'penipuan-suara-ai',
  danaDaruratLama: 'dana-darurat-lama',
} as const

/** Tujuh kalkulator dari seed, diterbitkan `siapkan.ts`, dengan angka utama hasil contoh dari server. */
export const TOOLS_CONTOH = [
  { slug: 'gaji-bersih', nama: 'Gaji Bersih', utama: 'Rp\u00a07.554.552' },
  { slug: 'gaji-pns', nama: 'Gaji PNS', utama: 'Rp\u00a03.362.715' },
  { slug: 'thr', nama: 'THR', utama: 'Rp\u00a06.500.000' },
  { slug: 'cicilan-kpr', nama: 'Cicilan & KPR', utama: 'Rp\u00a03.708.049' },
  { slug: 'dana-darurat', nama: 'Dana Darurat', utama: 'Rp\u00a030.000.000' },
  { slug: 'bmi-kalori', nama: 'BMI & Kalori', utama: '22,0' },
  { slug: 'ipk', nama: 'IPK', utama: '3,56' },
] as const

/** Subkategori contoh di bawah pilar Uang & Karier. */
export const SLUG_SUB = { pajak: 'pajak' } as const

/**
 * Tulisan lama untuk paginasi (Rencana 8B): 50 tulisan di subkategori Persiapan ujian pilar Belajar, bertanggal
 * terbit 2025, jadi rubrik subkategori itu tiga halaman (24, 24, 2), pilar Belajar tiga halaman (24, 24, 3), dan
 * profil Redaksi point. tiga halaman.
 */
export const PAGINASI_E2E = { pilar: 'belajar', sub: 'persiapan-ujian', namaSub: 'Persiapan ujian', jumlah: 50 } as const

/** Halaman statis dari seed yang diterbitkan `siapkan.ts`; halaman seed lain tetap draf. */
export const SLUG_HALAMAN = {
  tentang: 'tentang',
  kebijakanRedaksi: 'kebijakan-redaksi',
  kebijakanPrivasi: 'kebijakan-privasi',
  kontak: 'kontak',
  draf: 'pasang-iklan',
} as const

/** Video contoh: dua terbit (PPh 21 lebih dulu dibuat), satu draf. */
export const SLUG_VIDEO = { pph21: 'pph-21-satu-slip-gaji', otp: 'kode-otp-jangan-dibagikan', draf: 'video-draf' } as const

/**
 * Klik Google 7 hari contoh (bentuk hasil sinkron Search Analytics) yang diisi `siapkan.ts`. Beranda
 * dan halaman 404 menampilkan "Paling dicari pekan ini" dengan urutan `POPULER`; glosarium, beranda,
 * dan tools tidak ikut karena bukan tulisan.
 */
export const KLIK_CONTOH: [path: string, klik7: number][] = [
  ['/', 90],
  ['/glosarium/ptkp', 60],
  [`/${SLUG.danaDarurat}`, 40],
  ['/tools/gaji-bersih', 30],
  [`/${SLUG.explainer}`, 25],
  [`/${SLUG.tekno}`, 12],
  [`/${SLUG.panduan}`, 7],
]
export const POPULER = [SLUG.danaDarurat, SLUG.explainer, SLUG.tekno, SLUG.panduan] as const

/**
 * Hari terakhir data contoh Search Console: tiga hari sebelum hari ini (data Google terlambat 2 sampai 3 hari). Dulu
 * tanggal tetap 2 November 2026, tetapi dashboard membaca total harian sejak `2 x periode + 17` hari sebelum hari ini,
 * jadi sejak akhir Desember 2026 hari-hari awal contoh tidak terbaca lagi dan tes dashboard gagal.
 */
export const AKHIR_CONTOH = new Date(Date.now() - 3 * 86_400_000).toISOString().slice(0, 10)

/** Total harian properti 28 hari sampai `AKHIR_CONTOH` (data final terakhir) untuk dashboard SEO. */
export const HARI_CONTOH = Array.from({ length: 28 }, (_, i) => {
  const tanggal = new Date(Date.parse(`${AKHIR_CONTOH}T00:00:00.000Z`) - (27 - i) * 86_400_000).toISOString().slice(0, 10)
  const klik = 40 + ((i * 37) % 60)
  return { tanggal, klik, impresi: klik * 150, ctr: 1 / 150, posisi: 8 - i / 10 }
})

/** ID penerbit AdSense tiruan yang jelas palsu (global Iklan database E2E); tes tidak pernah memanggil Google. */
export const PENERBIT_E2E = 'ca-pub-0000000000000000'

/** Baris ads.txt tambahan di global Iklan database E2E (domain `.test` tidak pernah ada). */
export const ADS_TXT_E2E = 'contoh-iklan.test, 12345, RESELLER'

/** Kunci IndexNow di pengaturan SEO database E2E, dilayani di `/{kunci}.txt`. */
export const KUNCI_INDEXNOW = 'e2e-kunci-indexnow-2026'

export const JUDUL_PANDUAN = 'Cara hitung gaji bersih setelah PPh 21 dan BPJS'

// Pembuat JSON Lexical minimal (bentuk yang disimpan Payload 3.92).
type Node = Record<string, unknown>

const teks = (text: string): Node => ({ type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 })

const anak = (isi: (string | Node)[]) => isi.map((a) => (typeof a === 'string' ? teks(a) : a))

export const p = (...isi: (string | Node)[]): Node => ({
  type: 'paragraph',
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  textFormat: 0,
  children: anak(isi),
})

export const h2 = (judul: string): Node => ({ type: 'heading', tag: 'h2', format: '', indent: 0, version: 1, direction: 'ltr', children: [teks(judul)] })

export const tautanKe = (relationTo: string, id: number, label: string): Node => ({
  type: 'link',
  format: '',
  indent: 0,
  version: 3,
  direction: 'ltr',
  fields: { linkType: 'internal', newTab: false, doc: { relationTo, value: id } },
  children: [teks(label)],
})

export const gambar = (id: number): Node => ({ type: 'upload', version: 3, format: '', id: `unggahan-${id}`, fields: null, relationTo: 'media', value: id })

export const blok = (fields: Node): Node => ({ type: 'block', version: 2, format: '', fields: { id: `blok-${String(fields.blockType)}`, blockName: '', ...fields } })

export const isi = (...children: Node[]) => ({
  root: { type: 'root', format: '' as const, indent: 0, version: 1, direction: 'ltr' as const, children: children as { type: string; version: number }[] },
})

/** User agent peramban HP biasa (bukan bot) untuk kunjungan contoh dan beacon yang dikirim tes langsung. */
export const UA_PEMBACA =
  'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'

/**
 * Kunjungan contoh Statistik kunjungan (spesifikasi §26), dicatat `siapkan.ts` lewat `catatKunjungan`: `hari` mundur
 * dari hari ini (0 = hari ini), perujuk, negara, dan IP berbeda per pengunjung.
 */
export const KUNJUNGAN_CONTOH = [
  { hari: 0, path: '/', perujuk: 'https://www.google.com/', negara: 'ID', kota: 'Jakarta', ip: '198.51.100.1' },
  { hari: 0, path: `/${SLUG.panduan}`, perujuk: 'https://l.facebook.com/', negara: 'ID', kota: 'Bandung', ip: '198.51.100.2' },
  { hari: 0, path: '/tools/gaji-bersih', perujuk: 'https://chatgpt.com/', negara: 'SG', kota: 'Singapore', ip: '198.51.100.3' },
  { hari: 1, path: `/${SLUG.panduan}`, perujuk: 'https://www.google.co.id/', negara: 'ID', kota: 'Surabaya', ip: '198.51.100.4' },
  { hari: 1, path: '/', perujuk: null, negara: 'ID', kota: 'Jakarta', ip: '198.51.100.5' },
  { hari: 4, path: `/${SLUG.explainer}`, perujuk: 'https://kompas.com/read/1', negara: 'MY', kota: 'Kuala Lumpur', ip: '198.51.100.6' },
  { hari: 12, path: '/tools', perujuk: 'https://www.bing.com/', negara: 'ID', kota: 'Medan', ip: '198.51.100.7' },
  { hari: 25, path: `/${SLUG.panduan}`, perujuk: null, negara: 'ID', kota: 'Jakarta', ip: '198.51.100.8' },
] as const

/** Usulan topik AI contoh untuk kartu Otomasi artikel di beranda admin. */
export const USULAN_E2E = [
  { judul: 'Cara menghitung pajak freelancer', kataKunci: 'pajak freelancer', alasan: 'Banyak pekerja lepas bingung menghitung PPh atas honor.' },
  { judul: 'Tabungan pensiun untuk pekerja muda', kataKunci: 'tabungan pensiun pekerja muda', alasan: 'Pencarian naik menjelang akhir tahun.' },
] as const

/** Blok Gambar di artikel explainer E2E (spesifikasi §30), dibaca `gambar-isi.spec.ts`. */
export const GAMBAR_ISI_E2E = {
  putar: 0,
  potong: { x: 0, y: 0, lebar: 1, tinggi: 0.5 },
  ukuran: 'kecil',
  posisi: 'kanan',
  keterangan: 'Bagian atas slip gaji',
  alt: 'Bagian atas slip gaji dengan nama dan gaji pokok',
} as const


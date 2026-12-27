import type { GlobalConfig } from 'payload'

/** Global Tampilan yang punya pratinjau langsung (spesifikasi §29). */
export const BAGIAN_PRATINJAU = ['beranda', 'header', 'footer', 'newsletter', 'iklan'] as const
export type BagianPratinjau = (typeof BAGIAN_PRATINJAU)[number]

/** Path halaman pratinjau; segmen `pratinjau` dicadangkan untuk slug konten. */
export const PATH_PRATINJAU = '/pratinjau'

export function bagianPratinjau(nilai: unknown): BagianPratinjau | null {
  return typeof nilai === 'string' && (BAGIAN_PRATINJAU as readonly string[]).includes(nilai) ? (nilai as BagianPratinjau) : null
}

type Header = { get(nama: string): string | null }

/**
 * Asal (`https://host`) permintaan admin, dari header Vercel atau `Host`. Pratinjau harus satu asal dengan admin:
 * iframe memakai cookie login yang sama, dan Payload mengirim data form hanya ke asal URL pratinjau. Membuka admin di
 * `point-lat.vercel.app` membuat pratinjau juga di sana, bukan di point.lat.
 */
export function asalPermintaan(header: Header): string | null {
  const host = (header.get('x-forwarded-host') ?? header.get('host'))?.split(',')[0]?.trim()
  if (!host || !/^[a-z0-9.-]+(:\d{1,5})?$/i.test(host)) return null
  const lokal = /^(localhost|127\.0\.0\.1)(:|$)/i.test(host)
  const proto = header.get('x-forwarded-proto')?.split(',')[0]?.trim() ?? (lokal ? 'http' : 'https')
  return `${proto === 'http' ? 'http' : 'https'}://${host}`
}

export function urlPratinjau(bagian: BagianPratinjau, header: Header): string | null {
  const asal = asalPermintaan(header)
  return asal ? `${asal}${PATH_PRATINJAU}/${bagian}` : null
}

/** Ukuran layar di toolbar Pratinjau langsung (selain Responsif bawaan Payload). */
export const UKURAN_PRATINJAU = [
  { name: 'hp', label: 'HP', width: 375, height: 812 },
  { name: 'tablet', label: 'Tablet', width: 768, height: 1024 },
  { name: 'laptop', label: 'Laptop', width: 1440, height: 900 },
]

/** Pengaturan `admin.livePreview` sebuah global Tampilan. */
export function pratinjauLangsung(bagian: BagianPratinjau): NonNullable<NonNullable<GlobalConfig['admin']>['livePreview']> {
  return { url: ({ req }) => urlPratinjau(bagian, req.headers), breakpoints: UKURAN_PRATINJAU }
}

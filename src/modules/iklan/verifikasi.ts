import type { Metadata } from 'next'

import type { VerifikasiDomain } from './tipe'

/**
 * Verifikasi domain (spesifikasi §28): tag `<meta>` di `<head>` beranda untuk Google Search Console, Bing Webmaster,
 * Meta Business, Pinterest, dan Yandex, ditambah `google-adsense-account` dari ID penerbit AdSense. Tetap terpasang
 * walau saklar utama atau iklan mati, supaya pemilik bisa diverifikasi lebih dulu.
 */

export const LAYANAN_VERIFIKASI = ['google', 'bing', 'meta', 'pinterest', 'yandex'] as const
export type LayananVerifikasi = (typeof LAYANAN_VERIFIKASI)[number]

export const INFO_VERIFIKASI: Record<LayananVerifikasi, { label: string; meta: string; contoh: string }> = {
  google: { label: 'Google Search Console', meta: 'google-site-verification', contoh: 'abc123XYZ_def456-ghi789' },
  bing: { label: 'Bing Webmaster Tools', meta: 'msvalidate.01', contoh: '0123456789ABCDEF0123456789ABCDEF' },
  meta: { label: 'Meta Business (Facebook dan Instagram)', meta: 'facebook-domain-verification', contoh: 'abcdefghij0123456789klmnopqrst' },
  pinterest: { label: 'Pinterest', meta: 'p:domain_verify', contoh: '0123456789abcdef0123456789abcdef' },
  yandex: { label: 'Yandex Webmaster', meta: 'yandex-verification', contoh: '0123456789abcdef' },
}

/** Kode verifikasi: huruf, angka, `_`, `-`, `.`, `=`, `+`, `/` (bentuk kode dari layanan-layanan itu), 4 sampai 100 karakter. */
const POLA_KODE = /^[A-Za-z0-9_\-.=+/]{4,100}$/

/**
 * Pemilik sering menempel seluruh tag `<meta name="..." content="KODE">`; isi `content` diambil, jadi yang tersimpan
 * hanya kodenya.
 */
export function ambilKodeVerifikasi(nilai: unknown): string | null {
  if (typeof nilai !== 'string') return null
  const teks = nilai.trim()
  if (!teks) return null
  const dariTag = /content\s*=\s*["']([^"']+)["']/i.exec(teks)
  return (dariTag ? dariTag[1] : teks).trim() || null
}

export function validasiKodeVerifikasi(nilai: unknown): true | string {
  const kode = ambilKodeVerifikasi(nilai)
  if (kode === null) return true
  return POLA_KODE.test(kode) ? true : 'Tempel kode verifikasinya saja, atau seluruh tag <meta> dari layanannya.'
}

/** Kode yang sah per layanan (yang salah format diabaikan). */
export function rapikanVerifikasi(isian: Partial<Record<LayananVerifikasi, unknown>> | null | undefined): VerifikasiDomain {
  const ambil = (k: LayananVerifikasi) => {
    const kode = ambilKodeVerifikasi(isian?.[k])
    return kode && POLA_KODE.test(kode) ? kode : null
  }
  return { google: ambil('google'), bing: ambil('bing'), meta: ambil('meta'), pinterest: ambil('pinterest'), yandex: ambil('yandex') }
}

/** `metadata.verification` Next.js untuk beranda, atau `undefined` bila tidak ada kode. */
export function metadataVerifikasi(v: VerifikasiDomain | null | undefined, idPenerbit: string | null | undefined): Metadata['verification'] {
  const lain: Record<string, string> = {}
  if (v?.bing) lain[INFO_VERIFIKASI.bing.meta] = v.bing
  if (v?.meta) lain[INFO_VERIFIKASI.meta.meta] = v.meta
  if (v?.pinterest) lain[INFO_VERIFIKASI.pinterest.meta] = v.pinterest
  if (idPenerbit && /^ca-pub-\d{16}$/.test(idPenerbit)) lain['google-adsense-account'] = idPenerbit
  const hasil: NonNullable<Metadata['verification']> = {
    ...(v?.google ? { google: v.google } : {}),
    ...(v?.yandex ? { yandex: v.yandex } : {}),
    ...(Object.keys(lain).length ? { other: lain } : {}),
  }
  return Object.keys(hasil).length ? hasil : undefined
}

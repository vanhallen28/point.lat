import { sql } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'

import { tanggalWib } from '@/modules/kunjungan/aturan'

import { LABEL_PERISTIWA } from './konversi'
import { DASBOR_PLATFORM, LABEL_PLATFORM } from './pelacak'
import { statusSponsor, type StatusSponsor } from './sponsor'
import { LABEL_POSISI_SINGKAT, PERISTIWA_KONVERSI, type PengaturanIklan, type PeristiwaKonversi, type PlatformPelacak } from './tipe'

/**
 * Laporan panel Iklan & Ads (spesifikasi §28): tayangan dan klik banner sponsor dan jumlah event konversi per hari WIB,
 * dihitung situs sendiri tanpa cookie (koleksi `iklan-harian`, satu baris per tanggal, jenis, dan kunci).
 */

export const JENIS_HITUNGAN = ['tayang', 'klik', 'konversi'] as const
export type JenisHitungan = (typeof JENIS_HITUNGAN)[number]

/** Batas per baris per hari: kiriman di atasnya diabaikan, supaya beacon palsu tidak bisa menggelembungkan tabel. */
export const MAKS_HITUNGAN_HARIAN = 200_000

/** Isian beacon paling besar (byte). */
export const MAKS_ISIAN_CATAT = 256

export const PERIODE_LAPORAN = [7, 30, 90] as const
export type PeriodeLaporan = (typeof PERIODE_LAPORAN)[number]

/** Kiriman beacon `{ j, k }` yang sah, atau `null`. */
export function bacaKirimanIklan(teks: string): { jenis: JenisHitungan; kunci: string } | null {
  if (!teks || teks.length > MAKS_ISIAN_CATAT) return null
  try {
    const data = JSON.parse(teks) as { j?: unknown; k?: unknown }
    const jenis = JENIS_HITUNGAN.find((j) => j === data.j)
    if (!jenis || typeof data.k !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(data.k)) return null
    return { jenis, kunci: data.k }
  } catch {
    return null
  }
}

/**
 * Kunci yang boleh dihitung menurut pengaturan: peristiwa konversi yang aktif, atau banner sponsor yang aktif (untuk
 * tayangan dan klik). Mengembalikan nama untuk disimpan bersama hitungan (tetap terbaca bila banner dihapus nanti).
 */
export function namaHitungan(p: PengaturanIklan, jenis: JenisHitungan, kunci: string): string | null {
  if (p.utama === false) return null
  if (jenis === 'konversi') {
    const k = PERISTIWA_KONVERSI.find((x) => x === kunci)
    return k && p.konversi?.[k]?.aktif ? LABEL_PERISTIWA[k] : null
  }
  const banner = (p.sponsor ?? []).find((b) => b.id === kunci && b.aktif)
  return banner ? banner.nama : null
}

type SQL = ReturnType<typeof sql>
type Db = { execute: (q: SQL) => Promise<{ rows: Record<string, unknown>[] }> }
const db = (payload: Payload) => payload.db.drizzle as unknown as Db

/** Tambah satu hitungan (satu pernyataan, aman dipanggil bersamaan); diabaikan setelah `MAKS_HITUNGAN_HARIAN`. */
export async function catatIklan(payload: Payload, masukan: { jenis: JenisHitungan; kunci: string; nama: string; sekarang?: Date }): Promise<void> {
  const tanggal = tanggalWib(masukan.sekarang ?? new Date())
  await db(payload).execute(sql`
    INSERT INTO iklan_harian (tanggal, jenis, kunci, nama, jumlah, updated_at, created_at)
    VALUES (${tanggal}, ${masukan.jenis}, ${masukan.kunci}, ${masukan.nama}, 1, now(), now())
    ON CONFLICT (tanggal, jenis, kunci)
    DO UPDATE SET jumlah = iklan_harian.jumlah + 1, nama = EXCLUDED.nama, updated_at = now()
    WHERE iklan_harian.jumlah < ${MAKS_HITUNGAN_HARIAN}
  `)
}

export type BarisBanner = {
  id: string
  nama: string
  posisi: string | null
  status: StatusSponsor | 'dihapus'
  tayang: number
  klik: number
  /** Klik dibagi tayangan, atau `null` bila belum ada tayangan. */
  ctr: number | null
}
export type BarisKonversi = { kunci: string; nama: string; aktif: boolean; jumlah: number; sebelumnya: number }
export type TitikHarian = { tanggal: string; konversi: number; klik: number; tayang: number }

export type DataLaporan = {
  periode: PeriodeLaporan
  dari: string
  sampai: string
  total: { tayang: number; klik: number; konversi: number; ctr: number | null }
  sebelumnya: { tayang: number; klik: number; konversi: number }
  banner: BarisBanner[]
  konversi: BarisKonversi[]
  harian: TitikHarian[]
  layanan: { nama: string; href: string }[]
}

/** Tanggal WIB `n` hari sebelum `tanggal` (YYYY-MM-DD). */
export function mundur(tanggal: string, n: number): string {
  return new Date(Date.parse(`${tanggal}T00:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10)
}

/** Daftar tanggal dari `dari` sampai `sampai` (inklusif). */
export function daftarHari(dari: string, sampai: string): string[] {
  const hasil: string[] = []
  for (let t = Date.parse(`${dari}T00:00:00Z`); t <= Date.parse(`${sampai}T00:00:00Z`); t += 86_400_000) hasil.push(new Date(t).toISOString().slice(0, 10))
  return hasil
}

/** Rasio klik terhadap tayangan, atau `null` tanpa tayangan. */
export const rasioKlik = (klik: number, tayang: number): number | null => (tayang > 0 ? klik / tayang : null)

/**
 * Data Laporan untuk `periode` hari terakhir sampai hari ini (WIB), dibandingkan dengan periode sebelumnya yang sama
 * panjang. Banner yang sudah dihapus dari panel tetap tampil dari nama yang tersimpan bersama hitungannya.
 */
export async function ambilLaporan(payload: Payload, p: PengaturanIklan, periode: PeriodeLaporan, sekarang = new Date()): Promise<DataLaporan> {
  const sampai = tanggalWib(sekarang)
  const dari = mundur(sampai, periode - 1)
  const dariLalu = mundur(dari, periode)
  const { rows } = await db(payload).execute(sql`
    SELECT tanggal, jenis::text AS jenis, kunci, max(nama) AS nama, sum(jumlah)::bigint AS jumlah
    FROM iklan_harian
    WHERE tanggal >= ${dariLalu} AND tanggal <= ${sampai}
    GROUP BY tanggal, jenis, kunci
  `)
  const baris = rows.map((r) => ({
    tanggal: String(r.tanggal),
    jenis: String(r.jenis) as JenisHitungan,
    kunci: String(r.kunci),
    nama: r.nama ? String(r.nama) : null,
    jumlah: Number(r.jumlah ?? 0) || 0,
  }))
  const kini = baris.filter((b) => b.tanggal >= dari)
  const lalu = baris.filter((b) => b.tanggal < dari)
  const jumlah = (daftar: typeof baris, jenis: JenisHitungan, kunci?: string) =>
    daftar.filter((b) => b.jenis === jenis && (kunci === undefined || b.kunci === kunci)).reduce((n, b) => n + b.jumlah, 0)

  const idBanner = new Set([...(p.sponsor ?? []).map((b) => b.id), ...kini.filter((b) => b.jenis !== 'konversi').map((b) => b.kunci)])
  const banner: BarisBanner[] = [...idBanner].map((id) => {
    const b = (p.sponsor ?? []).find((s) => s.id === id)
    const tayang = jumlah(kini, 'tayang', id)
    const klik = jumlah(kini, 'klik', id)
    return {
      id,
      nama: b?.nama ?? kini.find((x) => x.kunci === id && x.nama)?.nama ?? id,
      posisi: b ? LABEL_POSISI_SINGKAT[b.posisi] : null,
      status: b ? statusSponsor(b, sekarang) : 'dihapus',
      tayang,
      klik,
      ctr: rasioKlik(klik, tayang),
    }
  })
  banner.sort((a, b) => b.tayang - a.tayang || a.nama.localeCompare(b.nama, 'id'))

  const konversi: BarisKonversi[] = PERISTIWA_KONVERSI.map((k: PeristiwaKonversi) => ({
    kunci: k,
    nama: LABEL_PERISTIWA[k],
    aktif: Boolean(p.konversi?.[k]?.aktif),
    jumlah: jumlah(kini, 'konversi', k),
    sebelumnya: jumlah(lalu, 'konversi', k),
  }))

  const harian: TitikHarian[] = daftarHari(dari, sampai).map((tanggal) => {
    const hari = kini.filter((b) => b.tanggal === tanggal)
    return { tanggal, konversi: jumlah(hari, 'konversi'), klik: jumlah(hari, 'klik'), tayang: jumlah(hari, 'tayang') }
  })

  const tayang = jumlah(kini, 'tayang')
  const klik = jumlah(kini, 'klik')
  const layanan = (Object.keys(p.pelacak ?? {}) as PlatformPelacak[]).map((k) => ({ nama: LABEL_PLATFORM[k], href: DASBOR_PLATFORM[k] }))
  if (p.idPenerbit) layanan.push({ nama: 'Google AdSense', href: 'https://adsense.google.com/' })
  return {
    periode,
    dari,
    sampai,
    total: { tayang, klik, konversi: jumlah(kini, 'konversi'), ctr: rasioKlik(klik, tayang) },
    sebelumnya: { tayang: jumlah(lalu, 'tayang'), klik: jumlah(lalu, 'klik'), konversi: jumlah(lalu, 'konversi') },
    banner,
    konversi,
    harian,
    layanan,
  }
}

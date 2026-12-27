import type { Payload, PayloadRequest } from 'payload'

import { klienMedia } from '@/modules/media'
import { bangunUrl } from '@/modules/media/url'
import { susunKode } from '@/modules/sematan/aturan'
import type { Iklan, Media } from '@/payload-types'

import { SLUG_KEBIJAKAN_PRIVASI } from './aturan'
import { FIELD_PERISTIWA, rapikanEvent } from './konversi'
import { idSah } from './pelacak'
import { PERISTIWA_KONVERSI, type BannerSponsor, type EventKonversi, type PengaturanIklan, type PeristiwaKonversi } from './tipe'
import { rapikanVerifikasi } from './verifikasi'

/** Lebar gambar banner yang diminta dari Cloudinary: dua kali lebar slot terlebar (layar retina). */
const LEBAR_GAMBAR_SPONSOR = 672

/** Gambar banner dari dokumen media (relasi `depth` 1), atau `null` bila belum lengkap atau masih berupa id. */
function gambarSponsor(gambar: unknown, cloudName: string | null): BannerSponsor['gambar'] {
  if (!cloudName || !gambar || typeof gambar !== 'object') return null
  const m = gambar as Partial<Media>
  if (!m.publicId || m.jenis === 'video') return null
  return { src: bangunUrl(cloudName, m.publicId, 'asli', { lebar: LEBAR_GAMBAR_SPONSOR }), alt: m.alt?.trim() ?? '' }
}

/**
 * Dokumen global `iklan` menjadi `PengaturanIklan` (isian kosong dirapikan, ID dan kode yang salah format dibuang).
 * `cloudName` untuk URL gambar banner sponsor; tanpa itu banner dianggap belum lengkap.
 */
export function susunPengaturan(doc: Partial<Iklan>, kebijakanTerbit = false, cloudName: string | null = null): PengaturanIklan {
  const konversi: Partial<Record<PeristiwaKonversi, EventKonversi>> = {}
  const isianKonversi = (doc.konversi ?? {}) as Record<string, Partial<Record<keyof EventKonversi, unknown>> | null | undefined>
  for (const kunci of PERISTIWA_KONVERSI) konversi[kunci] = rapikanEvent(isianKonversi[FIELD_PERISTIWA[kunci]])
  return {
    utama: doc.utama !== false,
    aktif: doc.aktif === true,
    penyedia: 'adsense',
    idPenerbit: doc.idPenerbit?.trim() || null,
    modeUji: doc.modeUji === true,
    slot: (doc.slot ?? []).map((s) => ({
      id: s.idSlot.trim(),
      posisi: s.posisi,
      ukuran: s.ukuran,
      unit: s.unit.trim(),
      setelahParagraf: s.setelahParagraf ?? null,
      aktif: s.aktif !== false,
    })),
    adsTxtTambahan: doc.adsTxtTambahan ?? null,
    kebijakanTerbit,
    pelacak: idSah({
      ga4: doc.google?.ga4,
      gtm: doc.google?.gtm,
      googleAds: doc.google?.ads,
      meta: doc.meta?.pixel,
      tiktok: doc.tiktok?.pixel,
      pinterest: doc.lain?.pinterest,
      linkedin: doc.lain?.linkedin,
      x: doc.lain?.x,
      snapchat: doc.lain?.snapchat,
      clarity: doc.lain?.clarity,
      uet: doc.lain?.uet,
    }),
    konversi,
    sponsor: (doc.bannerSponsor ?? []).map((b, i) => ({
      id: b.id ?? `banner-${i}`,
      nama: b.nama?.trim() || `Banner ${i + 1}`,
      aktif: b.aktif !== false,
      gambar: gambarSponsor(b.gambar, cloudName),
      tautan: b.tautan?.trim() || null,
      posisi: b.posisi,
      ukuran: b.ukuran,
      setelahParagraf: b.setelahParagraf ?? null,
      idSlot: b.idSlot?.trim() || null,
      mulai: b.mulai ?? null,
      selesai: b.selesai ?? null,
    })),
    // Kode khusus aktif (Local API membaca field ini walau tertutup untuk API publik); yang butuh persetujuan hanya bila
    // Kebijakan Privasi terbit, sama dengan Kode sematan sebelum v1.7.0.
    kodeKhusus: susunKode({ kode: (doc.kodeKhusus ?? []) as never }, kebijakanTerbit),
    verifikasi: rapikanVerifikasi(doc.verifikasi),
    teksBanner: { judul: doc.persetujuan?.judul?.trim() || null, isi: doc.persetujuan?.isi?.trim() || null },
  }
}

/**
 * Halaman Kebijakan Privasi terbit: dokumen utama (versi publik), jadi draf yang disimpan di atas versi terbit
 * tidak mengubahnya. `req` dipakai validasi global supaya membaca transaksi yang sama.
 */
export async function kebijakanPrivasiTerbit(payload: Payload, req?: PayloadRequest): Promise<boolean> {
  const { totalDocs } = await payload.count({
    collection: 'halaman',
    where: { and: [{ slug: { equals: SLUG_KEBIJAKAN_PRIVASI } }, { _status: { equals: 'published' } }] },
    req,
  })
  return totalDocs > 0
}

/** Nama cloud Cloudinary tanpa melempar galat (lingkungan tanpa kredensial memakai klien palsu). */
function namaCloud(): string | null {
  try {
    return klienMedia().cloudName
  } catch {
    return null
  }
}

/** Pengaturan iklan dari database (tanpa cache; halaman memakai `muatIklan`). Gambar banner sponsor ikut dimuat. */
export async function ambilIklan(payload: Payload): Promise<PengaturanIklan> {
  const [doc, kebijakanTerbit] = await Promise.all([payload.findGlobal({ slug: 'iklan', depth: 1 }), kebijakanPrivasiTerbit(payload)])
  return susunPengaturan(doc, kebijakanTerbit, namaCloud())
}

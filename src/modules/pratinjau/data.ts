import type { Payload } from 'payload'

import { pathFor } from '@/lib/paths'
import { ambilFitur } from '@/modules/fitur/data'
import { iklanSiap, kodeIklan, SLUG_KEBIJAKAN_PRIVASI, teksBanner } from '@/modules/iklan/aturan'
import { ambilIklan } from '@/modules/iklan/data'
import { teksPersetujuan } from '@/modules/iklan/persetujuan'
import { susunNewsletter } from '@/modules/konten/beranda'
import { ambilBeranda, ambilFooter, ambilHeader } from '@/modules/konten/data'
import type { BagianBeranda, DataFooter, DataHeader, DataNewsletter, SuntingTeks, Tautan } from '@/modules/konten/tipe'
import { layananPersetujuan } from '@/modules/sematan/aturan'
import { ambilSitus } from '@/modules/seo/situs'
import type { Situs } from '@/modules/seo/tipe'

import type { BagianPratinjau } from './config'

export const JUDUL_PRATINJAU: Record<BagianPratinjau, string> = {
  beranda: 'Beranda',
  header: 'Header',
  footer: 'Footer',
  newsletter: 'Newsletter',
  iklan: 'Iklan & Ads',
}

export type DataPratinjau = {
  bagian: BagianPratinjau
  judul: string
  header: DataHeader
  footer: DataFooter
  /** Kolom Jelajahi footer: menu header yang tampil dan tombol Tools, seperti layout situs. */
  rubrik: Tautan[]
  beranda: BagianBeranda[]
  situs: Situs
  /** Pratinjau Newsletter: kotak dengan teks dari global, tampil walau saklarnya mati. */
  newsletter: { data: DataNewsletter; sunting: SuntingTeks } | null
  /** Pratinjau Iklan & Ads: banner persetujuan cookie yang selalu terbuka. */
  persetujuan: { judul: string; isi: string; kebijakan: string; sunting: SuntingTeks } | null
  /** Keterangan di bar pratinjau (misalnya saklar yang masih mati). */
  catatan: string[]
}

/**
 * Data halaman pratinjau satu global Tampilan (spesifikasi §29), dibaca langsung dari database tanpa cache supaya hasil
 * simpan terakhir langsung terlihat. Hanya teks milik global yang sedang dibuka yang membawa jalur sunting; beranda
 * memakai versi terakhir (termasuk draf) saat global Beranda yang dibuka, selain itu versi yang tampil di situs.
 */
export async function ambilPratinjau(payload: Payload, bagian: BagianPratinjau): Promise<DataPratinjau> {
  const [header, footer, beranda, situs] = await Promise.all([
    ambilHeader(payload, { sunting: bagian === 'header' }),
    ambilFooter(payload, { sunting: bagian === 'footer' }),
    ambilBeranda(payload, { draf: bagian === 'beranda', sunting: bagian === 'beranda' }),
    ambilSitus(payload),
  ])
  const catatan: string[] = []
  let newsletter: DataPratinjau['newsletter'] = null
  let persetujuan: DataPratinjau['persetujuan'] = null

  if (bagian === 'newsletter') {
    const [global, fitur] = await Promise.all([payload.findGlobal({ slug: 'newsletter', depth: 0 }), ambilFitur(payload)])
    const data = susunNewsletter(global, true)
    if (!fitur.newsletter) catatan.push('Saklar Newsletter di Pengaturan, Fitur masih mati, jadi kotak ini belum tampil di situs.')
    if (!data) catatan.push('URL form penyedia belum diisi atau bukan https; di situs kotak ini belum tampil.')
    // Cara penyedia tanpa URL sah tidak tampil di situs; pratinjau tetap menampilkan judul dan teksnya (dengan form point.).
    const tampil: DataNewsletter = data ?? { ...(susunNewsletter({ ...global, cara: 'form' }, true) as DataNewsletter) }
    newsletter = { data: tampil, sunting: { judul: 'judul', teks: 'deskripsi' } }
  }

  if (bagian === 'iklan') {
    const iklan = await ambilIklan(payload)
    const sematan = kodeIklan(iklan)
    const teks = teksBanner(iklan, teksPersetujuan({ iklan: iklanSiap(iklan), layanan: layananPersetujuan(sematan) }))
    if (!iklan?.kebijakanTerbit) catatan.push('Kebijakan Privasi belum terbit, jadi banner, pixel, dan AdSense belum tampil di situs.')
    persetujuan = {
      ...teks,
      kebijakan: pathFor({ jenis: 'halaman', slug: SLUG_KEBIJAKAN_PRIVASI }),
      sunting: { judul: 'persetujuan.judul', teks: 'persetujuan.isi' },
    }
  }

  return {
    bagian,
    judul: JUDUL_PRATINJAU[bagian],
    header,
    footer,
    rubrik: [...header.menu.map(({ label, href }) => ({ label, href })), header.tools].map(({ label, href }) => ({ label, href })),
    beranda,
    situs,
    newsletter,
    persetujuan,
    catatan,
  }
}

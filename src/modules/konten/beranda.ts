import { pilihSlot } from '@/modules/iklan/aturan'
import { jalurBaris } from '@/modules/pratinjau/jalur'
import type { PengaturanIklan } from '@/modules/iklan/tipe'
import type { Artikel, Beranda, Newsletter, Video } from '@/payload-types'

import { kartuArtikel } from './artikel'
import type { BagianBeranda, BarisRubrik, CatatanMozaik, DataNewsletter, ItemTools, ItemToolsPilar, KartuArtikel, KartuVideo, SuntingTeks } from './tipe'
import { kartuVideo } from './video'

/** Hero bila editor menghapus blok hero: beranda tetap punya H1 dan pencarian. */
export const HERO_BAWAAN = { judul: 'Intinya dulu.', subjudul: null, placeholder: 'misal: cara hitung THR' } as const

/**
 * Judul blok "Paling dicari" selama data klik belum cukup: isinya tulisan terbaru, jadi judulnya juga
 * jujur menyebut itu, apa pun isian editor (keputusan pemilik di Rencana 4B).
 */
export const JUDUL_TERBARU = 'Tulisan terbaru'

/** Judul daftar tulisan dengan klik Google terbanyak 7 hari terakhir (spesifikasi §4). */
export const JUDUL_POPULER = 'Paling dicari pekan ini'

export type DaftarPopuler = { judul: string; artikel: KartuArtikel[] }

/**
 * "Paling dicari pekan ini" hanya bila klik Google 7 hari terakhir cukup untuk mengisi semua tempat
 * (`jumlah`); selain itu tulisan terbaru berjudul `JUDUL_TERBARU`. Dipakai blok beranda dan halaman 404.
 */
export function daftarPopuler(populer: KartuArtikel[], terbaru: KartuArtikel[], jumlah: number, judulPopuler = JUDUL_POPULER): DaftarPopuler {
  if (populer.length >= jumlah) return { judul: judulPopuler, artikel: populer.slice(0, jumlah) }
  return { judul: JUDUL_TERBARU, artikel: terbaru.slice(0, jumlah) }
}

export const JUDUL_VIDEO_BAWAAN = 'Intinya dalam 45 detik'
export const MAKS_VIDEO_BERANDA = 4
export const JUMLAH_TERBARU_BAWAAN = 4

/** Kartu terbaru yang dimuat untuk beranda: blok terbaru terbesar (10) ditambah mozaik terbesar (5). */
export const MAKS_TERBARU_BERANDA = 15

export const JUMLAH_RUBRIK_BAWAAN = 4
/** Tulisan per pilar yang dimuat untuk blok Baris rubrik: jumlah terbesar (8) ditambah mozaik terbesar (5). */
export const MAKS_RUBRIK_BERANDA = 13
export const JUDUL_TOOLS_BAWAAN = 'Hitung sendiri'

/** Data yang tidak disimpan di global `beranda` tetapi ditampilkan bloknya. */
export type SumberBeranda = {
  terbaru: KartuArtikel[]
  /** Artikel dengan klik Google terbanyak 7 hari terakhir, terbanyak dulu (sinkron Search Analytics). */
  populer: KartuArtikel[]
  video: KartuVideo[]
  tools: ItemTools[]
  /** Kalkulator terbit dengan pilarnya, untuk blok Strip kalkulator. */
  toolsPilar?: ItemToolsPilar[]
  /** Semua pilar (urut `urutan`) dengan tulisan terbit terbarunya, untuk blok Baris rubrik. */
  rubrik?: BarisRubrik[]
  newsletter: DataNewsletter | null
  /** Global iklan: blok Slot iklan hanya menjadi bagian bila slotnya aktif (`pilihSlot`). */
  iklan?: PengaturanIklan | null
  /**
   * Id artikel mozaik yang sudah terbit. Hanya diisi halaman pratinjau: di sana global dibaca dalam versi draf, jadi relasi
   * artikel ikut dimuat dalam versi draf terakhirnya dan `_status`-nya tidak menunjukkan apakah artikel itu tampil.
   */
  artikelTerbit?: ReadonlySet<number>
}

type Blok = NonNullable<Beranda['tataLetak']>[number]

const ambil = <T extends object>(relasi: T | number | null | undefined): T | null => (relasi && typeof relasi === 'object' ? relasi : null)

/**
 * Newsletter tampil hanya bila saklar Newsletter di global `fitur` menyala (`aktif`, spesifikasi §23). Cara `form`:
 * form point. yang menyimpan email di database; cara `penyedia`: tautan ke form penyedia, hanya bila URL-nya https.
 */
export function susunNewsletter(global: Partial<Pick<Newsletter, 'cara' | 'urlForm' | 'judul' | 'deskripsi'>>, aktif: boolean): DataNewsletter | null {
  if (!aktif) return null
  const dasar = { judul: global.judul?.trim() || 'Intinya, tiap Senin.', teks: global.deskripsi?.trim() || null }
  if ((global.cara ?? 'form') === 'form') return { ...dasar, cara: 'form' }
  const href = global.urlForm?.trim()
  if (!href || !/^https:\/\//.test(href)) return null
  return { ...dasar, cara: 'penyedia', href }
}

/** Kartu mozaik paling banyak (berita utama, dua kolom samping, dua di baris kedua; spesifikasi §25). */
export const MAKS_KARTU_MOZAIK = 5

const idRelasi = (r: number | Artikel | null | undefined) => (r && typeof r === 'object' ? r.id : r)

type BlokMozaik = Pick<Extract<Blok, { blockType: 'mozaikPilihan' }>, 'artikel' | 'artikelUtama'>

/** Relasi mozaik urut tampil: Artikel hero (spesifikasi §29) lebih dulu bila diisi, lalu daftar Artikel tanpa artikel itu. */
function urutanMozaik(blok: BlokMozaik): (number | Artikel)[] {
  const utama = blok.artikelUtama ?? null
  const daftar = blok.artikel ?? []
  return utama ? [utama, ...daftar.filter((r) => idRelasi(r) !== idRelasi(utama))] : daftar
}

/**
 * Sudah terbit: menurut `terbit` (id artikel terbit, diisi halaman pratinjau karena relasi di sana dimuat dalam versi draf
 * terakhirnya) bila ada, selain itu `_status` dokumen yang dimuat.
 */
function sudahTerbit(relasi: number | Artikel, terbit?: ReadonlySet<number>): boolean {
  const id = idRelasi(relasi)
  if (terbit) return typeof id === 'number' && terbit.has(id)
  return typeof relasi === 'object' && relasi._status === 'published'
}

/** Id artikel yang dipilih di semua blok mozaik (Artikel hero dan daftar Artikel), tanpa ganda. */
export function idArtikelMozaik(tataLetak: Blok[]): number[] {
  const id = tataLetak.flatMap((b) => (b.blockType === 'mozaikPilihan' ? urutanMozaik(b).map(idRelasi) : []))
  return [...new Set(id.filter((i): i is number => typeof i === 'number'))]
}

/**
 * Artikel mozaik terbit, urut tampil, paling banyak `MAKS_KARTU_MOZAIK`. Artikel hero yang belum atau tidak lagi terbit
 * dilewati, jadi artikel pertama di daftar kembali menjadi kartu besar.
 */
function kartuMozaik(blok: BlokMozaik, terbit?: ReadonlySet<number>): KartuArtikel[] {
  return urutanMozaik(blok)
    .filter((r) => sudahTerbit(r, terbit))
    .map((r) => ambil(r))
    .filter((d): d is Artikel => d !== null)
    .map(kartuArtikel)
    .filter((k): k is KartuArtikel => k !== null)
    .slice(0, MAKS_KARTU_MOZAIK)
}

/**
 * Catatan pratinjau mozaik (spesifikasi §29, v1.10.1): pilihan editor yang belum terbit, jadi tidak tampil di situs.
 * Judul dari dokumen yang dimuat; relasi yang tidak termuat (dihapus) disebut lewat id-nya.
 */
export function catatanMozaik(blok: BlokMozaik, terbit?: ReadonlySet<number>): CatatanMozaik {
  const judul = (r: number | Artikel) => (typeof r === 'object' ? r.judul : `Artikel #${r}`)
  const utama = blok.artikelUtama ?? null
  const belumTerbit = urutanMozaik(blok).filter((r) => !sudahTerbit(r, terbit))
  const heroBelum = utama !== null && !sudahTerbit(utama, terbit)
  return {
    heroBelumTerbit: heroBelum ? judul(utama) : null,
    belumTerbit: belumTerbit.filter((r) => !heroBelum || idRelasi(r) !== idRelasi(utama)).map(judul),
  }
}

function kartuStrip(relasi: (number | Video)[] | null | undefined): KartuVideo[] {
  return (relasi ?? [])
    .map((r) => ambil(r))
    .filter((v): v is Video => v?._status === 'published')
    .map(kartuVideo)
    .filter((k): k is KartuVideo => k !== null)
}

/**
 * Baris blok Baris rubrik: pilar pilihan editor (urutan editor) atau semua pilar (urutan pilar), masing-masing
 * `jumlah` tulisan terbaru yang belum tampil di mozaik. Pilar tanpa tulisan dilewati.
 */
export function susunBarisRubrik(
  pilihan: (number | { id: number; slug?: string | null })[] | null | undefined,
  jumlah: number,
  rubrik: BarisRubrik[],
  diMozaik: ReadonlySet<number>,
): BarisRubrik[] {
  const slugPilihan = (pilihan ?? []).flatMap((p) => (typeof p === 'object' && p.slug ? [p.slug] : []))
  const urutan = slugPilihan.length > 0 ? slugPilihan.flatMap((slug) => rubrik.filter((r) => r.pilar.slug === slug)) : rubrik
  return urutan
    .map((r) => ({ pilar: r.pilar, artikel: r.artikel.filter((k) => !diMozaik.has(k.id)).slice(0, jumlah) }))
    .filter((r) => r.artikel.length > 0)
}

/**
 * Blok global `beranda` (depth 2) menjadi bagian yang siap dirender, dengan urutan dari editor.
 *
 * - Hanya hero pertama yang dipakai (satu H1); tanpa hero, `HERO_BAWAAN` dipasang paling atas.
 * - Mozaik memakai artikel terbit pilihan editor; kotak "Hitung sendiri" berisi tools terbit.
 * - Strip video memakai pilihan editor, cadangannya video terbit terbaru.
 * - "Paling dicari" menampilkan artikel dengan klik Google terbanyak 7 hari terakhir (judul editor, bawaan
 *   `JUDUL_POPULER`) bila datanya cukup untuk semua tempat; peringkat apa adanya, jadi artikel mozaik bisa
 *   ikut. Bila belum cukup: tulisan terbaru di luar mozaik dengan judul `JUDUL_TERBARU`.
 * - Newsletter hanya bila saklar Newsletter di global `fitur` menyala; bila tepat setelah tulisan terbaru, ia menjadi
 *   kolom samping blok itu (seperti mockup).
 * - Slot iklan hanya bila ID slotnya aktif di global iklan dengan posisi beranda; selain itu dilewati,
 *   jadi blok slot yang tidak dipakai tidak memisahkan tulisan terbaru dari newsletter.
 * - Baris rubrik: satu baris per pilar dengan tulisan terbarunya di luar mozaik (`susunBarisRubrik`).
 * - Strip kalkulator: kalkulator terbit dengan warna pilarnya.
 * - Blok yang isinya kosong dilewati.
 *
 * `opsi.sunting` (halaman pratinjau, spesifikasi §29): setiap teks yang tampil dan berasal dari isian blok membawa jalur
 * isiannya. Judul cadangan yang bukan isian editor (`JUDUL_TERBARU`, hero bawaan) dan newsletter yang menjadi kolom
 * samping tidak ditandai.
 */
export function susunBeranda(tataLetak: Blok[], sumber: SumberBeranda, opsi: { sunting?: boolean } = {}): BagianBeranda[] {
  const diMozaik = new Set(
    tataLetak.flatMap((b) => (b.blockType === 'mozaikPilihan' ? kartuMozaik(b, sumber.artikelTerbit).map((k) => k.id) : [])),
  )
  const bagian: BagianBeranda[] = []
  let adaHero = false
  for (const [i, blok] of tataLetak.entries()) {
    const id = blok.id ?? `blok-${i}`
    const tanda = (...field: (keyof SuntingTeks)[]): { sunting?: SuntingTeks } =>
      opsi.sunting && blok.id ? { sunting: Object.fromEntries(field.map((f) => [f, jalurBaris('tataLetak', blok.id, f)])) } : {}
    switch (blok.blockType) {
      case 'heroBeranda':
        if (adaHero) break
        adaHero = true
        bagian.push({
          ...tanda('judul', 'subjudul'),
          jenis: 'hero',
          id,
          judul: blok.judul.trim() || HERO_BAWAAN.judul,
          subjudul: blok.subjudul?.trim() || null,
          placeholder: blok.placeholderCari?.trim() || HERO_BAWAAN.placeholder,
        })
        break
      case 'mozaikPilihan': {
        const artikel = kartuMozaik(blok, sumber.artikelTerbit)
        // Di situs mozaik tanpa artikel terbit tidak dirender. Di pratinjau tetap ada (kotak penanda yang bisa diklik untuk
        // memilih Artikel hero) bersama catatan pilihan yang belum terbit.
        const pratinjau = opsi.sunting && blok.id ? catatanMozaik(blok, sumber.artikelTerbit) : null
        if (artikel.length === 0 && !pratinjau) break
        bagian.push({
          ...tanda('judul', 'artikelUtama'),
          jenis: 'mozaik',
          id,
          judul: blok.judul?.trim() || null,
          artikel,
          tools: blok.tampilkanTools === false ? [] : sumber.tools,
          ...(pratinjau ? { pratinjau } : {}),
        })
        break
      }
      case 'stripVideo': {
        const pilihan = kartuStrip(blok.video)
        const video = pilihan.length > 0 ? pilihan : sumber.video.slice(0, MAKS_VIDEO_BERANDA)
        if (video.length > 0) bagian.push({ ...tanda('judul'), jenis: 'video', id, judul: blok.judul?.trim() || JUDUL_VIDEO_BAWAAN, video })
        break
      }
      case 'palingDibaca': {
        const terbaru = sumber.terbaru.filter((k) => !diMozaik.has(k.id))
        const daftar = daftarPopuler(sumber.populer, terbaru, blok.jumlah ?? JUMLAH_TERBARU_BAWAAN, blok.judul?.trim() || JUDUL_POPULER)
        const peringkat = daftar.judul !== JUDUL_TERBARU
        if (daftar.artikel.length > 0) bagian.push({ ...(peringkat ? tanda('judul') : {}), jenis: 'terbaru', id, ...daftar, newsletter: null, peringkat })
        break
      }
      case 'barisRubrik': {
        const baris = susunBarisRubrik(blok.pilar, blok.jumlah ?? JUMLAH_RUBRIK_BAWAAN, sumber.rubrik ?? [], diMozaik)
        if (baris.length > 0) bagian.push({ jenis: 'rubrik', id, baris })
        break
      }
      case 'stripTools': {
        const tools = sumber.toolsPilar ?? []
        if (tools.length > 0) {
          bagian.push({ ...tanda('judul', 'teks'), jenis: 'tools', id, judul: blok.judul?.trim() || JUDUL_TOOLS_BAWAAN, teks: blok.teks?.trim() || null, tools })
        }
        break
      }
      case 'newsletterBlok': {
        if (!sumber.newsletter) break
        const newsletter = {
          ...sumber.newsletter,
          judul: blok.judul?.trim() || sumber.newsletter.judul,
          teks: blok.teks?.trim() || sumber.newsletter.teks,
        }
        const sebelumnya = bagian.at(-1)
        if (sebelumnya?.jenis === 'terbaru' && !sebelumnya.newsletter) sebelumnya.newsletter = newsletter
        else bagian.push({ ...tanda('judul', 'teks'), jenis: 'newsletter', id, newsletter })
        break
      }
      case 'slotIklan': {
        const slot = pilihSlot(sumber.iklan, 'beranda', blok.idSlot)
        if (slot) bagian.push({ jenis: 'iklan', id, slot })
        break
      }
    }
  }
  if (!adaHero) bagian.unshift({ jenis: 'hero', id: 'hero-bawaan', ...HERO_BAWAAN })
  return bagian
}

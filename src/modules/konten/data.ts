import type { Payload, Where } from 'payload'

import type { Artikel, Beranda, Pilar } from '@/payload-types'
import { validasiFormatSlug } from '@/lib/slug'
import { ambilFitur } from '@/modules/fitur/data'
import { sumberParameter } from '@/modules/hitung'
import { ambilIklan } from '@/modules/iklan/data'

import { gabungTerkait, kartuArtikel, MAKS_TERKAIT, pilarRingkas, susunArtikel } from './artikel'
import { idArtikelMozaik, MAKS_RUBRIK_BERANDA, MAKS_TERBARU_BERANDA, MAKS_VIDEO_BERANDA, susunBeranda, susunNewsletter } from './beranda'
import { kataKueri, MAKS_HASIL_CARI, urutkanHasil } from './cari'
import { kelompokkanIstilah } from './glosarium'
import { susunHalaman } from './halaman'
import { UKURAN_HALAMAN } from './paginasi'
import { susunPenulis } from './penulis'
import { MAKS_PATH } from './log404'
import type { RedirectTersimpan } from './redirect'
import { susunRubrik } from './rubrik'
import { susunFooter, susunHeader, susunTopik, type SubkategoriTulisan } from './tampilan'
import { kelompokkanTools, susunTool } from './tools'
import { kartuVideo, MAKS_VIDEO_INDEKS, MAKS_VIDEO_LAIN, susunVideo } from './video'
import type {
  BagianBeranda,
  BarisRubrik,
  DataArtikel,
  DataFooter,
  DataHalaman,
  DataHeader,
  DataPenulis,
  DataRubrik,
  DataTool,
  DataVideo,
  KartuArtikel,
  KartuVideo,
  KelompokIstilah,
  KelompokTools,
} from './tipe'

/**
 * Query Payload untuk halaman publik. Fungsi di sini menerima `payload` supaya bisa diuji integrasi;
 * halaman memakai versi bertag cache di `cache.ts`.
 */

/** `opsi.sunting`: label membawa jalur isiannya (halaman pratinjau, spesifikasi §29). */
export async function ambilHeader(payload: Payload, opsi: { sunting?: boolean } = {}): Promise<DataHeader> {
  const header = await payload.findGlobal({
    slug: 'header',
    depth: 1,
    populate: { pilar: { nama: true, slug: true, warna: true } },
  })
  const pilarMenu = (header.menu ?? []).flatMap((m) => (m.jenis === 'pilar' && m.pilar && typeof m.pilar === 'object' ? [m.pilar] : []))
  const terisi = await Promise.all(
    pilarMenu.map(async (p) => {
      const { totalDocs } = await payload.count({
        collection: 'artikel',
        where: { and: [terbit, { tipe: { not_equals: 'glosarium' } }, { pilar: { equals: p.id } }] },
      })
      return totalDocs > 0 ? p.slug : null
    }),
  )
  return susunHeader(header, {
    pilarTerisi: new Set(terisi.filter((s): s is string => Boolean(s))),
    topik: susunTopik(await subkategoriTerbaru(payload)),
    sunting: opsi.sunting,
  })
}

/** Subkategori dari 20 tulisan terbit terbaru (bukan glosarium), untuk baris "Topik hangat" header. */
async function subkategoriTerbaru(payload: Payload): Promise<SubkategoriTulisan[]> {
  const { docs } = await payload.find({
    collection: 'artikel',
    where: { and: [terbit, { tipe: { not_equals: 'glosarium' } }, { subkategori: { exists: true } }] },
    sort: '-terbitPada',
    limit: 20,
    depth: 2,
    pagination: false,
    select: { subkategori: true },
    populate: { subkategori: { nama: true, slug: true, pilar: true }, pilar: { slug: true } },
  })
  return docs.flatMap((d) => {
    const sub = d.subkategori && typeof d.subkategori === 'object' ? d.subkategori : null
    const pilar = sub?.pilar && typeof sub.pilar === 'object' ? sub.pilar : null
    return sub?.slug && pilar?.slug ? [{ nama: sub.nama, slug: sub.slug, pilarSlug: pilar.slug }] : []
  })
}

export async function ambilFooter(payload: Payload, opsi: { sunting?: boolean } = {}): Promise<DataFooter> {
  return susunFooter(await payload.findGlobal({ slug: 'footer', depth: 0 }), opsi)
}

/**
 * Field dokumen relasi yang dimuat halaman artikel (depth 2). Membatasi field menjaga data cache
 * kecil; media hanya membawa field untuk `propsGambar` dan teks pendamping.
 */
const POPULATE_ARTIKEL = {
  pilar: { nama: true, slug: true, warna: true, disclaimer: true },
  subkategori: { nama: true, slug: true, pilar: true },
  penulis: { nama: true, slug: true, bio: true, keahlian: true, foto: true },
  media: { alt: true, publicId: true, jenis: true, width: true, height: true, caption: true, kredit: true },
  artikel: { judul: true, slug: true, tipe: true, pilar: true, intinya: true, gambarUtama: true, terbitPada: true, penulis: true, _status: true },
  tools: { nama: true, slug: true, ringkasan: true, _status: true },
  video: { judul: true, slug: true, file: true, poster: true, transkrip: true, takarir: true, _status: true },
  halaman: { judul: true, slug: true, _status: true },
} as const

const terbit: Where = { _status: { equals: 'published' } }

/** Field dan relasi yang dibaca `kartuArtikel`: gambar utama, tanggal terbit, dan nama penulis untuk kartu bergambar. */
const SELECT_KARTU = { judul: true, slug: true, tipe: true, pilar: true, intinya: true, gambarUtama: true, terbitPada: true, penulis: true } as const
const POPULATE_KARTU = { pilar: POPULATE_ARTIKEL.pilar, media: POPULATE_ARTIKEL.media, penulis: { nama: true, slug: true } } as const

/**
 * Artikel terbit dengan slug ini, siap dirender. `glosarium: true` hanya mencari tipe glosarium
 * (`/glosarium/{slug}`), selain itu semua tipe lain (`/{slug}`). Slug yang formatnya tidak mungkin
 * (misalnya `favicon.ico`) langsung `null` tanpa query.
 */
export async function ambilArtikel(payload: Payload, slug: string, opsi: { glosarium: boolean }): Promise<DataArtikel | null> {
  if (validasiFormatSlug(slug) !== true) return null
  const { docs } = await payload.find({
    collection: 'artikel',
    where: {
      and: [
        { slug: { equals: slug } },
        terbit,
        { tipe: opsi.glosarium ? { equals: 'glosarium' } : { not_equals: 'glosarium' } },
      ],
    },
    depth: 2,
    limit: 1,
    pagination: false,
    populate: POPULATE_ARTIKEL,
  })
  const doc = docs[0]
  if (!doc) return null
  return susunArtikel(doc, await ambilTerkait(payload, doc))
}

const idRelasi = (relasi: number | { id: number } | null | undefined) =>
  relasi && typeof relasi === 'object' ? relasi.id : (relasi ?? null)

/** Pilihan editor dulu, lalu artikel sepilar terbaru (bukan glosarium) untuk melengkapi. */
async function ambilTerkait(payload: Payload, doc: Artikel): Promise<KartuArtikel[]> {
  const manual = doc.artikelTerkait ?? []
  const kecuali = [doc.id, ...manual.map(idRelasi).filter((id): id is number => id !== null)]
  const { docs } = await payload.find({
    collection: 'artikel',
    where: {
      and: [
        terbit,
        { pilar: { equals: idRelasi(doc.pilar) } },
        { tipe: { not_equals: 'glosarium' } },
        { id: { not_in: kecuali } },
      ],
    },
    sort: '-terbitPada',
    limit: MAKS_TERKAIT,
    depth: 1,
    pagination: false,
    select: SELECT_KARTU,
    populate: POPULATE_KARTU,
  })
  return gabungTerkait(doc.id, manual, docs)
}

/** Semua istilah glosarium terbit untuk `/glosarium`. */
export async function ambilGlosarium(payload: Payload): Promise<KelompokIstilah[]> {
  const { docs } = await payload.find({
    collection: 'artikel',
    where: { and: [terbit, { tipe: { equals: 'glosarium' } }] },
    depth: 0,
    limit: 2000,
    pagination: false,
    select: { judul: true, slug: true, deck: true, intinya: true },
  })
  return kelompokkanIstilah(docs)
}

/** Redirect untuk path ini dari koleksi `redirect` (Local API, jadi akses admin tidak berlaku). */
export async function cariRedirect(payload: Payload, path: string): Promise<RedirectTersimpan | null> {
  if (path.length > MAKS_PATH) return null
  const { docs } = await payload.find({
    collection: 'redirect',
    where: { dari: { equals: path } },
    limit: 1,
    depth: 0,
    pagination: false,
    select: { kode: true, ke: true },
  })
  return docs[0] ? { kode: docs[0].kode, ke: docs[0].ke ?? null } : null
}

/**
 * Kartu artikel terbit (bukan glosarium) yang memenuhi `syarat`, terbaru dulu. Dipakai semua daftar
 * kartu: 404, rubrik, dan seterusnya.
 */
async function kartuTerbit(payload: Payload, syarat: Where[], jumlah: number): Promise<KartuArtikel[]> {
  const { docs } = await payload.find({
    collection: 'artikel',
    where: { and: [terbit, { tipe: { not_equals: 'glosarium' } }, ...syarat] },
    sort: '-terbitPada',
    limit: jumlah,
    depth: 1,
    pagination: false,
    select: SELECT_KARTU,
    populate: POPULATE_KARTU,
  })
  return docs.map(kartuArtikel).filter((k): k is KartuArtikel => k !== null)
}

/**
 * Satu halaman kartu artikel terbit (bukan glosarium) yang memenuhi `syarat`, terbaru dulu, beserta jumlah
 * seluruhnya untuk paginasi (`UKURAN_HALAMAN` kartu per halaman). Urutan kedua `-id` membuat urutan tetap
 * walau tanggal terbitnya sama, jadi tidak ada kartu yang muncul di dua halaman atau terlewat.
 */
async function halamanKartu(payload: Payload, syarat: Where[], nomor: number): Promise<{ kartu: KartuArtikel[]; total: number }> {
  const { docs, totalDocs } = await payload.find({
    collection: 'artikel',
    where: { and: [terbit, { tipe: { not_equals: 'glosarium' } }, ...syarat] },
    sort: ['-terbitPada', '-id'],
    page: nomor,
    limit: UKURAN_HALAMAN,
    depth: 1,
    select: SELECT_KARTU,
    populate: POPULATE_KARTU,
  })
  return { kartu: docs.map(kartuArtikel).filter((k): k is KartuArtikel => k !== null), total: totalDocs }
}

/** Artikel terbit terbaru (bukan glosarium) untuk halaman 404. */
export async function ambilTerbaru(payload: Payload, jumlah: number): Promise<KartuArtikel[]> {
  return kartuTerbit(payload, [], jumlah)
}

/** Path dengan klik terbanyak yang dibaca: cukup banyak supaya beranda, tools, dan glosarium yang ikut tersaring tidak mengurangi daftar. */
const MAKS_PATH_POPULER = 100

/**
 * Artikel terbit (bukan glosarium) dengan klik Google terbanyak 7 hari terakhir, terbanyak dulu. Data dari
 * koleksi `analitik-halaman` yang diganti setiap sinkron Search Analytics harian (modul pantau); path
 * yang bukan artikel (beranda, rubrik, tools) dilewati.
 */
export async function ambilPopuler(payload: Payload, jumlah: number): Promise<KartuArtikel[]> {
  const { docs } = await payload.find({
    collection: 'analitik-halaman',
    where: { klik7: { greater_than: 0 } },
    sort: ['-klik7', '-klik28', 'path'],
    limit: MAKS_PATH_POPULER,
    depth: 0,
    pagination: false,
    select: { path: true },
  })
  const peringkat = new Map(docs.map((d, i) => [d.path, i]))
  const slug = docs.flatMap((d) => /^\/([^/]+)$/.exec(d.path)?.[1] ?? [])
  if (slug.length === 0) return []
  const kartu = await kartuTerbit(payload, [{ slug: { in: slug } }], slug.length)
  return kartu
    .filter((k) => peringkat.has(k.href))
    .sort((a, b) => peringkat.get(a.href)! - peringkat.get(b.href)!)
    .slice(0, jumlah)
}

/**
 * Halaman rubrik `/{pilar}` (`subSlug` `null`) atau `/{pilar}/{subkategori}`, halaman ke-`nomor`. `null` bila
 * pilar tidak ada, subkategori tidak ada atau milik pilar lain, atau nomor halaman di luar jangkauan. Intro
 * pilar dimuat seperti isi artikel (depth 2) supaya tautan dan gambar di dalamnya bisa dirender.
 */
export async function ambilRubrik(payload: Payload, pilarSlug: string, subSlug: string | null, nomor = 1): Promise<DataRubrik | null> {
  if (validasiFormatSlug(pilarSlug) !== true || (subSlug !== null && validasiFormatSlug(subSlug) !== true)) return null
  const { docs } = await payload.find({
    collection: 'pilar',
    where: { slug: { equals: pilarSlug } },
    depth: 2,
    limit: 1,
    pagination: false,
    populate: POPULATE_ARTIKEL,
  })
  const pilar = docs[0]
  if (!pilar) return null
  // Subkategori sedikit per pilar: semuanya dimuat sekali untuk navigasi dan untuk halaman subkategori.
  const { docs: daftarSub } = await payload.find({
    collection: 'subkategori',
    where: { pilar: { equals: pilar.id } },
    sort: 'nama',
    depth: 1,
    limit: 100,
    pagination: false,
    populate: { pilar: POPULATE_ARTIKEL.pilar, media: POPULATE_ARTIKEL.media },
  })
  const sub = subSlug === null ? null : daftarSub.find((s) => s.slug === subSlug)
  if (sub === undefined) return null
  const syarat: Where[] = [{ pilar: { equals: pilar.id } }, ...(sub ? [{ subkategori: { equals: sub.id } }] : [])]
  const { kartu, total } = await halamanKartu(payload, syarat, nomor)
  return susunRubrik(pilar, sub, daftarSub, kartu, { nomor, total })
}

/** Halaman statis terbit dengan slug ini. Blok dimuat seperti isi artikel (depth 2) untuk tautan, gambar, dan tool. */
export async function ambilHalaman(payload: Payload, slug: string): Promise<DataHalaman | null> {
  if (validasiFormatSlug(slug) !== true) return null
  const { docs } = await payload.find({
    collection: 'halaman',
    where: { and: [{ slug: { equals: slug } }, terbit] },
    depth: 2,
    limit: 1,
    pagination: false,
    populate: POPULATE_ARTIKEL,
  })
  return docs[0] ? susunHalaman(docs[0]) : null
}

/**
 * Profil penulis dengan halaman ke-`nomor` tulisan terbitnya (bukan glosarium), terbaru dulu. Penulis tidak
 * punya draf. `null` bila penulis tidak ada atau nomor halaman di luar jangkauan.
 */
export async function ambilPenulis(payload: Payload, slug: string, nomor = 1): Promise<DataPenulis | null> {
  if (validasiFormatSlug(slug) !== true) return null
  const { docs } = await payload.find({
    collection: 'penulis',
    where: { slug: { equals: slug } },
    depth: 1,
    limit: 1,
    pagination: false,
    populate: { media: POPULATE_ARTIKEL.media },
  })
  const penulis = docs[0]
  if (!penulis) return null
  const { kartu, total } = await halamanKartu(payload, [{ penulis: { equals: penulis.id } }], nomor)
  return susunPenulis(penulis, kartu, { nomor, total })
}

/** Media video ikut membawa durasi file (cadangan bila editor tidak mengisi durasi). */
const POPULATE_VIDEO = { pilar: POPULATE_ARTIKEL.pilar, media: { ...POPULATE_ARTIKEL.media, durasi: true } } as const

/** Kartu video terbit yang memenuhi `syarat`, terbaru dulu (video tidak punya tanggal terbit sendiri). */
async function kartuVideoTerbit(payload: Payload, syarat: Where[], jumlah: number): Promise<KartuVideo[]> {
  const { docs } = await payload.find({
    collection: 'video',
    where: { and: [terbit, ...syarat] },
    sort: '-createdAt',
    limit: jumlah,
    depth: 1,
    pagination: false,
    select: { judul: true, slug: true, durasiDetik: true, pilar: true, file: true, poster: true },
    populate: POPULATE_VIDEO,
  })
  return docs.map(kartuVideo).filter((k): k is KartuVideo => k !== null)
}

/** Semua video terbit untuk `/video`. */
export async function ambilDaftarVideo(payload: Payload): Promise<KartuVideo[]> {
  return kartuVideoTerbit(payload, [], MAKS_VIDEO_INDEKS)
}

/** Video terbit dengan slug ini, artikel induknya (yang `videoTerkait`-nya video ini), dan video lain. */
export async function ambilVideo(payload: Payload, slug: string): Promise<DataVideo | null> {
  if (validasiFormatSlug(slug) !== true) return null
  const { docs } = await payload.find({
    collection: 'video',
    where: { and: [{ slug: { equals: slug } }, terbit] },
    depth: 1,
    limit: 1,
    pagination: false,
    populate: POPULATE_VIDEO,
  })
  const doc = docs[0]
  if (!doc) return null
  const [induk] = await kartuTerbit(payload, [{ videoTerkait: { equals: doc.id } }], 1)
  return susunVideo(doc, induk ?? null, await kartuVideoTerbit(payload, [{ id: { not_equals: doc.id } }], MAKS_VIDEO_LAIN))
}

/** Semua tools terbit untuk `/tools`, dikelompokkan per pilar. */
export async function ambilTools(payload: Payload): Promise<KelompokTools[]> {
  const { docs } = await payload.find({
    collection: 'tools',
    where: terbit,
    depth: 1,
    limit: 100,
    pagination: false,
    select: { nama: true, slug: true, ringkasan: true, pilar: true },
    populate: { pilar: { ...POPULATE_ARTIKEL.pilar, urutan: true } },
  })
  return kelompokkanTools(docs)
}

/**
 * Tools terbit dengan slug ini (depth 2 seperti artikel, untuk tautan di penjelasan) dan semua dokumen
 * parameter yang dibaca kalkulatornya, misalnya THR membaca PTKP dan TER milik Gaji Bersih.
 */
export async function ambilTool(payload: Payload, slug: string): Promise<DataTool | null> {
  if (validasiFormatSlug(slug) !== true) return null
  const { docs } = await payload.find({
    collection: 'tools',
    where: { and: [{ slug: { equals: slug } }, terbit] },
    depth: 2,
    limit: 1,
    pagination: false,
    populate: POPULATE_ARTIKEL,
  })
  const doc = docs[0]
  if (!doc) return null
  const { docs: parameter } = await payload.find({
    collection: 'parameter-tools',
    where: { toolId: { in: sumberParameter(doc.toolId) } },
    depth: 0,
    limit: 1000,
    pagination: false,
    select: { toolId: true, kunci: true, nilai: true, tabel: true, berlakuMulai: true, berlakuSampai: true, sumber: true },
  })
  return susunTool(doc, parameter)
}

/** Kolom yang dicari `/cari`: judul, deck, poin Intinya, dan keyphrase SEO. */
const KOLOM_CARI = ['judul', 'deck', 'intinya.poin', 'seo.keyphrase'] as const

/**
 * Pencarian `/cari`: artikel terbit (termasuk glosarium) yang memuat setiap kata kueri di salah satu
 * kolom `KOLOM_CARI` (tanpa beda huruf besar), judul yang memuat semua kata di atas. Pencarian teks
 * penuh Postgres bisa menggantikannya bila jumlah artikel sudah ribuan.
 */
export async function cariArtikel(payload: Payload, kueri: string): Promise<KartuArtikel[]> {
  const kata = kataKueri(kueri)
  if (kata.length === 0) return []
  const { docs } = await payload.find({
    collection: 'artikel',
    where: { and: [terbit, ...kata.map((k) => ({ or: KOLOM_CARI.map((kolom) => ({ [kolom]: { like: k } })) }))] },
    sort: '-terbitPada',
    limit: MAKS_HASIL_CARI,
    depth: 1,
    pagination: false,
    select: SELECT_KARTU,
    populate: POPULATE_KARTU,
  })
  return urutkanHasil(kueri, docs.map(kartuArtikel).filter((k): k is KartuArtikel => k !== null))
}

/** Relasi blok beranda (depth 2): kartu artikel dengan pilarnya, video dengan file dan posternya. */
const POPULATE_BERANDA = {
  artikel: POPULATE_ARTIKEL.artikel,
  video: { judul: true, slug: true, durasiDetik: true, pilar: true, file: true, poster: true, _status: true },
  pilar: POPULATE_ARTIKEL.pilar,
  media: POPULATE_VIDEO.media,
} as const

/**
 * Beranda: blok global `beranda` (versi yang tersimpan tanpa draf) ditambah data yang tidak disimpan
 * di global itu: tulisan terbaru, artikel paling banyak diklik pekan ini, video terbaru (cadangan strip
 * video), tools terbit, dan newsletter.
 */
/**
 * `opsi.draf`: versi terakhir global beranda, termasuk draf yang belum diterbitkan; `opsi.sunting`: teks membawa jalur
 * isiannya. Keduanya hanya untuk halaman pratinjau (spesifikasi §29).
 */
export async function ambilBeranda(payload: Payload, opsi: { draf?: boolean; sunting?: boolean } = {}): Promise<BagianBeranda[]> {
  const beranda = await payload.findGlobal({ slug: 'beranda', depth: 2, populate: POPULATE_BERANDA, draft: opsi.draf })
  const tataLetak = beranda.tataLetak ?? []
  const artikelTerbit = opsi.draf ? await idTerbit(payload, idArtikelMozaik(tataLetak)) : undefined
  const newsletter = await payload.findGlobal({ slug: 'newsletter', depth: 0 })
  const kelompokTools = await ambilTools(payload)
  return susunBeranda(tataLetak, {
    terbaru: await kartuTerbit(payload, [], MAKS_TERBARU_BERANDA),
    populer: await ambilPopuler(payload, MAKS_TERBARU_BERANDA),
    video: await kartuVideoTerbit(payload, [], MAKS_VIDEO_BERANDA),
    tools: kelompokTools.flatMap((k) => k.tools),
    toolsPilar: kelompokTools.flatMap((k) => k.tools.map((t) => ({ ...t, pilar: k.pilar }))),
    rubrik: await ambilRubrikBeranda(payload, pilarBarisRubrik(tataLetak)),
    newsletter: susunNewsletter(newsletter, (await ambilFitur(payload)).newsletter),
    iklan: await ambilIklan(payload),
    artikelTerbit,
  }, { sunting: opsi.sunting })
}

/**
 * Id artikel yang sudah terbit di antara `id`. Dibaca dari dokumen utama (bukan versi draf): menyimpan draf atas artikel
 * yang sudah terbit tidak mengubah dokumen utama, jadi artikel itu tetap terhitung terbit.
 */
async function idTerbit(payload: Payload, id: number[]): Promise<Set<number>> {
  if (id.length === 0) return new Set()
  const { docs } = await payload.find({
    collection: 'artikel',
    where: { and: [{ id: { in: id } }, { _status: { equals: 'published' } }] },
    depth: 0,
    limit: id.length,
    pagination: false,
    select: { slug: true },
  })
  return new Set(docs.map((d) => d.id))
}

/**
 * Pilar yang dibutuhkan blok Baris rubrik: `null` bila ada blok tanpa pilihan (semua pilar), daftar id bila semua blok
 * memilih pilar, dan `[]` bila tata letak tidak memuat blok itu.
 */
function pilarBarisRubrik(tataLetak: NonNullable<Beranda['tataLetak']>): number[] | null {
  const blok = tataLetak.filter((b) => b.blockType === 'barisRubrik')
  if (blok.some((b) => !b.pilar?.length)) return null
  return [...new Set(blok.flatMap((b) => (b.pilar ?? []).map((p) => (typeof p === 'object' ? p.id : p))))]
}

/** Pilar (urut `urutan`) dengan tulisan terbit terbarunya, untuk blok Baris rubrik (satu query per pilar). */
async function ambilRubrikBeranda(payload: Payload, idPilar: number[] | null): Promise<BarisRubrik[]> {
  if (idPilar?.length === 0) return []
  const { docs } = await payload.find({
    collection: 'pilar',
    where: idPilar ? { id: { in: idPilar } } : {},
    sort: ['urutan', 'nama'],
    depth: 0,
    limit: idPilar ? idPilar.length : 20,
    pagination: false,
    select: { nama: true, slug: true, warna: true, disclaimer: true },
  })
  const baris = await Promise.all(
    docs.map(async (doc) => {
      const pilar = pilarRingkas(doc as Pilar)
      if (!pilar) return null
      return { pilar, artikel: await kartuTerbit(payload, [{ pilar: { equals: doc.id } }], MAKS_RUBRIK_BERANDA) }
    }),
  )
  return baris.filter((b): b is BarisRubrik => b !== null && b.artikel.length > 0)
}

/** Isi takarir WebVTT video terbit dengan slug ini, `null` bila video tidak ada atau belum punya takarir. */
export async function ambilTakarir(payload: Payload, slug: string): Promise<string | null> {
  if (validasiFormatSlug(slug) !== true) return null
  const { docs } = await payload.find({
    collection: 'video',
    where: { and: [{ slug: { equals: slug } }, terbit] },
    depth: 0,
    limit: 1,
    pagination: false,
    select: { takarir: true },
  })
  return docs[0]?.takarir?.trim() || null
}

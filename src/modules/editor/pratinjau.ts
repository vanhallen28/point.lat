/**
 * Data untuk pratinjau isi artikel di editor (spesifikasi §31). Fungsi murni: dari isi Lexical yang sedang diedit
 * (relasi masih berupa ID), kumpulkan ID dokumen yang perlu dimuat, lalu ganti ID itu dengan dokumennya supaya
 * `IsiArtikel` situs bisa merendernya apa adanya. Isi tersimpan tidak pernah diubah: semua bekerja pada salinan.
 */

import type { IsiDokumen } from '@/modules/seo/lexical'

type Node = { type?: string; relationTo?: string; value?: unknown; fields?: Record<string, unknown>; children?: Node[] }

/** Koleksi yang dimuat pratinjau: media, kalkulator, dan video dari blok; tujuan tautan internal untuk URL-nya. */
export const KOLEKSI_PRATINJAU = ['media', 'tools', 'video', 'artikel', 'pilar', 'halaman', 'penulis'] as const
export type KoleksiPratinjau = (typeof KOLEKSI_PRATINJAU)[number]

const KOLEKSI_TAUTAN = new Set<string>(['artikel', 'pilar', 'halaman', 'tools', 'video', 'penulis'])

export type KebutuhanPratinjau = Record<KoleksiPratinjau, number[]>

export type DokumenPratinjau = Partial<Record<KoleksiPratinjau, Record<string, unknown>>>

/** Relasi per jenis node: koleksi dan cara membaca serta mengganti nilainya. */
function relasiNode(node: Node): { koleksi: KoleksiPratinjau; nilai: unknown; ganti: (doc: unknown) => Node } | null {
  if (node.type === 'upload' && node.relationTo === 'media') {
    return { koleksi: 'media', nilai: node.value, ganti: (doc) => ({ ...node, value: doc }) }
  }
  if (node.type === 'link' && node.fields?.linkType === 'internal') {
    const doc = node.fields.doc as { relationTo?: string; value?: unknown } | null | undefined
    if (!doc?.relationTo || !KOLEKSI_TAUTAN.has(doc.relationTo)) return null
    return {
      koleksi: doc.relationTo as KoleksiPratinjau,
      nilai: doc.value,
      ganti: (isi) => ({ ...node, fields: { ...node.fields, doc: { ...doc, value: isi } } }),
    }
  }
  if (node.type !== 'block' || !node.fields) return null
  const f = node.fields
  const ganti = (nama: string) => (doc: unknown) => ({ ...node, fields: { ...f, [nama]: doc } })
  if (f.blockType === 'gambar') return { koleksi: 'media', nilai: f.gambar, ganti: ganti('gambar') }
  if (f.blockType === 'embedTool') return { koleksi: 'tools', nilai: f.tool, ganti: ganti('tool') }
  if (f.blockType === 'embedVideo') return { koleksi: 'video', nilai: f.video, ganti: ganti('video') }
  return null
}

const idAngka = (nilai: unknown): number | null => {
  if (typeof nilai === 'number' && Number.isInteger(nilai) && nilai > 0) return nilai
  if (typeof nilai === 'string' && /^\d+$/.test(nilai)) return Number(nilai)
  return null
}

function telusuri(nodes: Node[] | undefined, kunjungi: (node: Node) => void) {
  for (const node of nodes ?? []) {
    kunjungi(node)
    telusuri(node.children, kunjungi)
  }
}

/** ID media, kalkulator, video, dan tujuan tautan internal di isi (dan gambar utama), tanpa ganda, yang belum berupa dokumen. */
export function kebutuhanPratinjau(isi: IsiDokumen, gambarUtama?: unknown): KebutuhanPratinjau {
  const hasil = Object.fromEntries(KOLEKSI_PRATINJAU.map((k) => [k, new Set<number>()])) as Record<KoleksiPratinjau, Set<number>>
  const utama = idAngka(gambarUtama)
  if (utama) hasil.media.add(utama)
  telusuri(isi?.root?.children as Node[] | undefined, (node) => {
    const relasi = relasiNode(node)
    const id = relasi && idAngka(relasi.nilai)
    if (relasi && id) hasil[relasi.koleksi].add(id)
  })
  return Object.fromEntries(KOLEKSI_PRATINJAU.map((k) => [k, [...hasil[k]]])) as KebutuhanPratinjau
}

/** Salinan isi dengan ID relasi diganti dokumen yang sudah dimuat; relasi yang belum dimuat dibiarkan. */
export function isiTerisi(isi: IsiDokumen, dokumen: DokumenPratinjau): IsiDokumen {
  if (!isi?.root) return isi
  const ubah = (nodes: Node[] | undefined): Node[] | undefined =>
    nodes?.map((node) => {
      const relasi = relasiNode(node)
      const id = relasi && idAngka(relasi.nilai)
      const doc = relasi && id ? dokumen[relasi.koleksi]?.[String(id)] : undefined
      const baru = relasi && doc ? relasi.ganti(doc) : node
      return baru.children ? { ...baru, children: ubah(baru.children) } : baru
    })
  return { ...isi, root: { ...isi.root, children: ubah(isi.root.children as Node[]) } }
}

/** Nama cloud Cloudinary dari URL media (`https://res.cloudinary.com/{cloud}/...`), untuk `bangunUrl` di pratinjau. */
export function cloudNameDari(url: unknown): string | null {
  return typeof url === 'string' ? (url.match(/^https:\/\/res\.cloudinary\.com\/([^/]+)\//)?.[1] ?? null) : null
}

/** Poin Intinya dari state form Payload (`intinya.{n}.poin`), urut baris, tanpa yang kosong. */
export function poinIntinya(fields: Record<string, { value?: unknown } | undefined>): string[] {
  return Object.keys(fields)
    .map((kunci) => kunci.match(/^intinya\.(\d+)\.poin$/))
    .filter((m): m is RegExpMatchArray => m !== null)
    .sort((a, b) => Number(a[1]) - Number(b[1]))
    .map((m) => String(fields[m[0]]?.value ?? '').trim())
    .filter(Boolean)
}

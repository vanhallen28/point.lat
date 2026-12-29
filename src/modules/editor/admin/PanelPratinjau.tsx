'use client'

import { useFormFields } from '@payloadcms/ui'
import { useLexicalComposerContext } from '@payloadcms/richtext-lexical/lexical/react/LexicalComposerContext'
import Image from 'next/image'
import { useEffect, useMemo, useState, type MouseEvent } from 'react'

import gayaArtikel from '@/components/artikel/Artikel.module.css'
import { KotakIntinya } from '@/components/artikel/KotakIntinya'
import { IsiArtikel } from '@/components/isi/IsiArtikel'
import { Keterangan, UKURAN_KOLOM_ISI } from '@/components/isi/GambarIsi'
import { mediaTampil } from '@/modules/konten/artikel'
import { propsGambar } from '@/modules/media/props'
import type { IsiDokumen } from '@/modules/seo/lexical'

import { cloudNameDari, isiTerisi, kebutuhanPratinjau, poinIntinya, type DokumenPratinjau, type KoleksiPratinjau } from '../pratinjau'
import { useTampilan } from './tampilan'

import '@/styles/tokens.css'

/** Jeda setelah mengetik sebelum pratinjau digambar ulang. */
const JEDA_PRATINJAU_MS = 300

/** Video perlu poster (relasi media), jadi dimuat dengan depth 1. */
const kedalaman = (koleksi: KoleksiPratinjau) => (koleksi === 'video' ? 1 : 0)

/**
 * Pratinjau isi artikel di editor (spesifikasi §31), untuk tampilan Pratinjau dan Berdampingan: judul, Intinya, gambar
 * utama, dan isi digambar dengan komponen yang sama dengan halaman artikel situs (`IsiArtikel`, `KotakIntinya`), dari
 * isian form yang sedang diedit (belum perlu disimpan). Relasi (media, kalkulator, video, tujuan tautan internal) dimuat
 * lewat REST. Tautan di pratinjau tidak dijalankan.
 */
export function PanelPratinjau() {
  const [editor] = useLexicalComposerContext()
  const tampilan = useTampilan(editor.getKey())
  const aktif = tampilan !== 'tulis'

  const judul = useFormFields(([f]) => String(f.judul?.value ?? ''))
  // String supaya pemilih tidak mengembalikan array baru di setiap perubahan form.
  const intinyaJson = useFormFields(([f]) => JSON.stringify(poinIntinya(f)))
  const gambarUtama = useFormFields(([f]) => f.gambarUtama?.value as unknown)
  const [isi, setIsi] = useState<IsiDokumen>(() => editor.getEditorState().toJSON() as IsiDokumen)
  const [dokumen, setDokumen] = useState<DokumenPratinjau>({})

  useEffect(() => {
    if (!aktif) return
    // Saat pratinjau dibuka: langsung dari isi editor terkini, lalu mengikuti setiap perubahan.
    let waktu: ReturnType<typeof setTimeout> | undefined = setTimeout(() => setIsi(editor.getEditorState().toJSON() as IsiDokumen), 0)
    const lepas = editor.registerUpdateListener(({ editorState }) => {
      clearTimeout(waktu)
      waktu = setTimeout(() => setIsi(editorState.toJSON() as IsiDokumen), JEDA_PRATINJAU_MS)
    })
    return () => {
      clearTimeout(waktu)
      lepas()
    }
  }, [editor, aktif])

  const idUtama = typeof gambarUtama === 'object' && gambarUtama ? (gambarUtama as { id?: unknown }).id : gambarUtama
  const butuh = useMemo(() => kebutuhanPratinjau(isi, idUtama), [isi, idUtama])

  useEffect(() => {
    if (!aktif) return
    const batal = new AbortController()
    for (const koleksi of Object.keys(butuh) as KoleksiPratinjau[]) {
      const kurang = butuh[koleksi].filter((id) => !dokumen[koleksi]?.[String(id)])
      if (kurang.length === 0) continue
      const q = new URLSearchParams({ depth: String(kedalaman(koleksi)), limit: String(kurang.length), pagination: 'false' })
      q.set('where[id][in]', kurang.join(','))
      fetch(`/api/${koleksi}?${q}`, { credentials: 'include', signal: batal.signal })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then(({ docs }: { docs: { id: number }[] }) =>
          setDokumen((lama) => ({ ...lama, [koleksi]: { ...lama[koleksi], ...Object.fromEntries(docs.map((d) => [String(d.id), d])) } })),
        )
        .catch(() => undefined)
    }
    return () => batal.abort()
  }, [aktif, butuh, dokumen])

  if (!aktif) return null

  const media = dokumen.media ?? {}
  const cloudName = Object.values(media).map((m) => cloudNameDari((m as { url?: string }).url)).find(Boolean) ?? ''
  const utama = typeof idUtama === 'number' || typeof idUtama === 'string' ? mediaTampil(media[String(idUtama)] as never) : null
  const gambar = utama && cloudName ? propsGambar(utama, 'hero', { cloudName, lebar: 1440 }) : null
  const poin = JSON.parse(intinyaJson) as string[]

  // Pratinjau di dalam admin: klik tautan tidak boleh meninggalkan halaman (isian yang belum tersimpan bisa hilang).
  const tahanTautan = (e: MouseEvent) => {
    if ((e.target as Element).closest('a')) e.preventDefault()
  }

  return (
    // tabIndex: di mode Berdampingan kolom pratinjau bisa digulir, jadi bisa difokus dan digulir dengan keyboard.
    <section className="pratinjau-artikel" aria-label="Pratinjau isi artikel" tabIndex={0} onClickCapture={tahanTautan}>
      <p className="pratinjau-artikel__label">Pratinjau, seperti di situs. Belum tersimpan sampai kamu menyimpan.</p>
      <article className="pratinjau-artikel__isi" lang="id">
        <h1 className={gayaArtikel.judul}>{judul.trim() || 'Judul artikel'}</h1>
        <KotakIntinya poin={poin} warna={null} />
        {gambar && utama && (
          <figure className={gayaArtikel.gambar}>
            <Image {...gambar} alt={gambar.alt} sizes={UKURAN_KOLOM_ISI} />
            <Keterangan media={utama} />
          </figure>
        )}
        <IsiArtikel isi={isiTerisi(isi, dokumen)} cloudName={cloudName} />
      </article>
    </section>
  )
}

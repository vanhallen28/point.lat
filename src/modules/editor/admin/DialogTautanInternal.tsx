'use client'

import { useEffect, useRef, useState } from 'react'

export type TujuanTautan = { koleksi: 'artikel' | 'tools'; id: number; judul: string }

type Hasil = TujuanTautan & { keterangan: string }

const JEDA_CARI_MS = 250

/** Dokumen terbit yang cocok dengan judul, dari REST Payload dengan cookie login admin. */
/** Field judul per koleksi (kalkulator memakai `nama`). */
const FIELD_JUDUL: Record<TujuanTautan['koleksi'], string> = { artikel: 'judul', tools: 'nama' }

async function cari(koleksi: TujuanTautan['koleksi'], kata: string, batas: number, sinyal: AbortSignal): Promise<Hasil[]> {
  const field = FIELD_JUDUL[koleksi]
  const q = new URLSearchParams({ depth: '0', limit: String(batas), sort: koleksi === 'artikel' ? '-terbitPada' : field, [`select[${field}]`]: 'true' })
  q.set('where[and][0][_status][equals]', 'published')
  if (kata) q.set(`where[and][1][${field}][like]`, kata)
  const res = await fetch(`/api/${koleksi}?${q}`, { credentials: 'include', signal: sinyal })
  if (!res.ok) throw new Error(String(res.status))
  const { docs } = (await res.json()) as { docs: (Record<string, unknown> & { id: number })[] }
  return docs.map((d) => ({
    koleksi,
    id: d.id,
    judul: typeof d[field] === 'string' ? (d[field] as string) : `#${d.id}`,
    keterangan: koleksi === 'artikel' ? 'Artikel' : 'Kalkulator',
  }))
}

/**
 * Dialog Tautan internal (spesifikasi §31): cari artikel atau kalkulator yang sudah terbit, lalu pasang sebagai tautan
 * internal Payload (`linkType: 'internal'`), sama dengan tautan internal lewat laci tautan bawaan.
 */
export function DialogTautanInternal({ terbuka, onTutup, onPilih }: { terbuka: boolean; onTutup: () => void; onPilih: (t: TujuanTautan) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [kata, setKata] = useState('')
  const [hasil, setHasil] = useState<Hasil[] | null>(null)
  const [galat, setGalat] = useState(false)

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (terbuka && !d.open) d.showModal()
    if (!terbuka && d.open) d.close()
  }, [terbuka])

  useEffect(() => {
    if (!terbuka) return
    const batal = new AbortController()
    const waktu = setTimeout(() => {
      Promise.all([cari('artikel', kata.trim(), 8, batal.signal), cari('tools', kata.trim(), 4, batal.signal)])
        .then(([a, t]) => {
          setHasil([...a, ...t])
          setGalat(false)
        })
        .catch((e: unknown) => {
          if ((e as Error).name !== 'AbortError') setGalat(true)
        })
    }, JEDA_CARI_MS)
    return () => {
      clearTimeout(waktu)
      batal.abort()
    }
  }, [kata, terbuka])

  const tutup = () => {
    setKata('')
    onTutup()
  }

  return (
    <dialog ref={dialog} className="editor-artikel-dialog" aria-labelledby="judul-tautan-internal" onClose={tutup}>
      <h2 id="judul-tautan-internal">Tautan internal</h2>
      <p className="editor-artikel-dialog__bantu">Teks yang dipilih menjadi tautan. Tanpa teks terpilih, judul tujuannya yang disisipkan.</p>
      <label className="editor-artikel-dialog__label">
        Cari artikel atau kalkulator
        <input
          type="search"
          value={kata}
          onChange={(e) => setKata(e.target.value)}
          // Editor ada di dalam form dokumen Payload: Enter di kotak ini tidak boleh menyimpan dokumen.
          onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
          autoComplete="off"
        />
      </label>
      {galat && <p role="alert">Daftar tidak bisa dimuat. Muat ulang halaman admin lalu coba lagi.</p>}
      {hasil && hasil.length === 0 && <p>Tidak ada artikel atau kalkulator terbit yang cocok.</p>}
      {hasil && hasil.length > 0 && (
        <ul className="editor-artikel-dialog__daftar" aria-label="Tujuan tautan">
          {hasil.map((h) => (
            <li key={`${h.koleksi}-${h.id}`}>
              <button type="button" onClick={() => onPilih(h)}>
                <span>{h.judul}</span>
                <span className="editor-artikel-dialog__jenis">{h.keterangan}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="editor-artikel-dialog__aksi">
        <button type="button" className="editor-artikel-alat__pil" onClick={() => dialog.current?.close()}>
          Batal
        </button>
      </div>
    </dialog>
  )
}

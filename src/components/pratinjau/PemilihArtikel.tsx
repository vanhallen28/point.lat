'use client'

import { useEffect, useId, useRef, useState } from 'react'

type Pilihan = { id: number; judul: string; terbitPada?: string | null }

const tanggal = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })

/**
 * Dialog memilih Artikel hero di halaman pratinjau Beranda (spesifikasi §29): 20 artikel terbit terbaru (bukan
 * glosarium), bisa dicari lewat judul. Data dari REST Payload dengan cookie login admin yang sama. `data-pratinjau-ui`
 * membuat penyunting pratinjau tidak menahan klik di dalam dialog.
 */
export function PemilihArtikel({ terbuka, onTutup, onPilih }: { terbuka: boolean; onTutup: () => void; onPilih: (artikel: Pilihan) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const idJudul = useId()
  const [cari, setCari] = useState('')
  const [hasil, setHasil] = useState<Pilihan[] | null>(null)
  const [galat, setGalat] = useState('')

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (terbuka && !d.open) d.showModal()
    if (!terbuka && d.open) d.close()
  }, [terbuka])

  useEffect(() => {
    if (!terbuka) return
    const batal = new AbortController()
    const jeda = setTimeout(async () => {
      const q = new URLSearchParams({
        depth: '0',
        limit: '20',
        sort: '-terbitPada',
        'where[and][0][_status][equals]': 'published',
        'where[and][1][tipe][not_equals]': 'glosarium',
        'select[judul]': 'true',
        'select[terbitPada]': 'true',
      })
      if (cari.trim()) q.set('where[and][2][judul][like]', cari.trim())
      try {
        const jawaban = await fetch(`/api/artikel?${q}`, { signal: batal.signal, credentials: 'same-origin' })
        if (!jawaban.ok) throw new Error(String(jawaban.status))
        const data = (await jawaban.json()) as { docs?: Pilihan[] }
        setHasil(data.docs ?? [])
        setGalat('')
      } catch {
        if (!batal.signal.aborted) setGalat('Daftar artikel tidak bisa dimuat. Coba tutup lalu buka lagi.')
      }
    }, 250)
    return () => {
      clearTimeout(jeda)
      batal.abort()
    }
  }, [cari, terbuka])

  // Dialog tertutup (Esc, Batal, atau artikel dipilih): pencarian dikosongkan, jadi dibuka lagi dari daftar terbaru dan
  // Esc pertama langsung menutup (Esc di kotak pencarian berisi hanya mengosongkan kotaknya).
  const tutup = () => {
    setCari('')
    onTutup()
  }

  return (
    <dialog ref={dialog} className="pratinjau-pemilih" aria-labelledby={idJudul} data-pratinjau-ui="" onClose={tutup}>
      <h2 id={idJudul} className="pratinjau-pemilih-judul">
        Pilih artikel hero
      </h2>
      <p className="pratinjau-pemilih-teks">Artikel yang dipilih menjadi kartu paling besar di bawah judul beranda dan langsung tampil di situs.</p>
      <label className="pratinjau-pemilih-cari">
        Cari judul
        <input type="search" value={cari} onChange={(e) => setCari(e.target.value)} autoComplete="off" />
      </label>
      {galat && (
        <p role="alert" className="pratinjau-pemilih-teks">
          {galat}
        </p>
      )}
      {hasil && hasil.length === 0 && <p className="pratinjau-pemilih-teks">Tidak ada artikel terbit yang cocok.</p>}
      {hasil && hasil.length > 0 && (
        <ul className="pratinjau-pemilih-daftar" aria-label="Artikel terbit">
          {hasil.map((a) => (
            <li key={a.id}>
              <button type="button" className="pratinjau-pemilih-item" onClick={() => onPilih(a)}>
                <span>{a.judul}</span>
                {a.terbitPada && <span className="pratinjau-pemilih-tanggal">{tanggal.format(new Date(a.terbitPada))}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="pratinjau-pemilih-batal" onClick={onTutup}>
        Batal
      </button>
    </dialog>
  )
}

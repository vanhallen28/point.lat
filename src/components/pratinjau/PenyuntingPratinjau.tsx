'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

import { ATRIBUT_GANTI_ARTIKEL, ATRIBUT_SUNTING, nilaiDariData, PESAN_HASIL_SUNTING, PESAN_SUNTING, rapikanNilaiSunting } from '@/modules/pratinjau/jalur'

import { PemilihArtikel } from './PemilihArtikel'

type Sedang = { el: HTMLElement; awal: string; jalur: string }

const diBingkaiAdmin = () => window.parent !== window
const tanpaLangganan = () => () => {}

/**
 * Penyunting di halaman pratinjau (spesifikasi §29), dimuat hanya di `/pratinjau/{bagian}` di dalam bingkai Pratinjau
 * langsung admin:
 *
 * - teks bertanda `data-sunting` bisa diklik (atau difokus lalu Enter) dan diketik langsung; Enter menyimpan, Esc batal,
 *   pindah fokus juga menyimpan. Isi baru dikirim ke form admin (`PESAN_SUNTING`), yang mengisi field lalu menyimpan dan
 *   menerbitkan, jadi perubahan langsung tampil di situs;
 * - ketikan di form admin langsung mengganti teks yang sama di sini (data Live Preview Payload), tanpa menunggu simpan;
 * - setelah dokumen tersimpan (peristiwa dokumen Payload) halaman dirender ulang dari database;
 * - kartu Artikel hero (`data-ganti-artikel`) membuka dialog pilih artikel; pilihan dikirim sebagai id artikel ke field
 *   relasinya dan langsung terbit;
 * - tautan dan form tidak dijalankan, supaya pratinjau tidak berpindah halaman atau mengirim data.
 */
export function PenyuntingPratinjau({ judul, catatan }: { judul: string; catatan: string[] }) {
  const router = useRouter()
  const diAdmin = useSyncExternalStore(tanpaLangganan, diBingkaiAdmin, () => false)
  const [status, setStatus] = useState('')
  const [gantiArtikel, setGantiArtikel] = useState<string | null>(null)
  const sedang = useRef<Sedang | null>(null)

  const kirim = useCallback((pesan: Record<string, unknown>) => window.parent.postMessage(pesan, window.location.origin), [])

  const pilihArtikel = useCallback(
    (artikel: { id: number; judul: string }) => {
      const jalur = gantiArtikel
      setGantiArtikel(null)
      if (!jalur) return
      document.querySelector(`[${ATRIBUT_GANTI_ARTIKEL}="${CSS.escape(jalur)}"]`)?.setAttribute('data-menyimpan', '')
      setStatus(`Menyimpan artikel hero: ${artikel.judul}...`)
      kirim({ type: PESAN_SUNTING, jalur, nilai: artikel.id })
    },
    [gantiArtikel, kirim],
  )

  useEffect(() => {
    if (!diAdmin) return
    const induk = window.parent
    const akar = document.documentElement
    akar.setAttribute('data-sunting-aktif', '')

    // Semua teks yang bisa disunting dapat difokus dengan Tab; diulang setelah halaman dirender ulang.
    const tandai = () => {
      for (const el of document.querySelectorAll<HTMLElement>(`[${ATRIBUT_SUNTING}]`)) {
        if (!el.hasAttribute('tabindex')) el.tabIndex = 0
        if (!el.title) el.title = 'Klik untuk mengubah teks ini'
      }
      for (const el of document.querySelectorAll<HTMLElement>(`[${ATRIBUT_GANTI_ARTIKEL}]`)) {
        if (!el.hasAttribute('tabindex')) el.tabIndex = 0
        if (!el.title) el.title = 'Klik untuk mengganti artikel hero'
      }
    }
    tandai()
    const pengamat = new MutationObserver(tandai)
    pengamat.observe(document.body, { childList: true, subtree: true })

    const selesai = (simpan: boolean) => {
      const s = sedang.current
      if (!s) return
      sedang.current = null
      s.el.removeAttribute('contenteditable')
      s.el.removeAttribute('data-menyunting')
      const nilai = rapikanNilaiSunting(s.el.textContent ?? '')
      if (!simpan || nilai === rapikanNilaiSunting(s.awal)) {
        if (!simpan) s.el.textContent = s.awal
        return
      }
      if (!nilai) {
        s.el.textContent = s.awal
        setStatus('Teks tidak boleh kosong. Untuk menghapusnya, kosongkan isian di form.')
        return
      }
      s.el.textContent = nilai
      s.el.setAttribute('data-menyimpan', '')
      setStatus('Menyimpan...')
      kirim({ type: PESAN_SUNTING, jalur: s.jalur, nilai })
    }

    const mulai = (el: HTMLElement) => {
      if (sedang.current?.el === el) return
      selesai(true)
      const jalur = el.getAttribute(ATRIBUT_SUNTING)
      if (!jalur) return
      sedang.current = { el, awal: el.textContent ?? '', jalur }
      el.setAttribute('contenteditable', 'plaintext-only')
      if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true'
      el.setAttribute('data-menyunting', '')
      el.focus()
      const rentang = document.createRange()
      rentang.selectNodeContents(el)
      const pilihan = window.getSelection()
      pilihan?.removeAllRanges()
      pilihan?.addRange(rentang)
      setStatus('Ketik teks baru, lalu Enter untuk menyimpan atau Esc untuk batal.')
    }

    const klik = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target : null
      if (target?.closest('[data-pratinjau-ui]')) return
      const kartu = target?.closest<HTMLElement>(`[${ATRIBUT_GANTI_ARTIKEL}]`)
      if (kartu) {
        e.preventDefault()
        e.stopPropagation()
        selesai(true)
        setGantiArtikel(kartu.getAttribute(ATRIBUT_GANTI_ARTIKEL))
        return
      }
      const el = target?.closest<HTMLElement>(`[${ATRIBUT_SUNTING}]`)
      if (el) {
        e.preventDefault()
        e.stopPropagation()
        mulai(el)
        return
      }
      if (target?.closest('a, button')) {
        e.preventDefault()
        e.stopPropagation()
        setStatus('Tautan dan tombol tidak dijalankan di pratinjau.')
      }
    }

    const tombol = (e: KeyboardEvent) => {
      const s = sedang.current
      if (s && e.target === s.el) {
        if (e.key === 'Enter') {
          e.preventDefault()
          selesai(true)
          s.el.focus()
        } else if (e.key === 'Escape') {
          e.preventDefault()
          selesai(false)
          s.el.focus()
          setStatus('Dibatalkan.')
        }
        return
      }
      const el = e.target instanceof HTMLElement && e.target.hasAttribute(ATRIBUT_SUNTING) ? e.target : null
      if (el && e.key === 'Enter') {
        e.preventDefault()
        mulai(el)
        return
      }
      const kartu = e.target instanceof HTMLElement && e.target.hasAttribute(ATRIBUT_GANTI_ARTIKEL) ? e.target : null
      if (kartu && e.key === 'Enter') {
        e.preventDefault()
        setGantiArtikel(kartu.getAttribute(ATRIBUT_GANTI_ARTIKEL))
      }
    }

    const lepas = (e: FocusEvent) => {
      if (sedang.current && e.target === sedang.current.el) selesai(true)
    }

    const kirimForm = (e: SubmitEvent) => {
      if (e.target instanceof Element && e.target.closest('[data-pratinjau-ui]')) return
      e.preventDefault()
      e.stopPropagation()
      setStatus('Form tidak dikirim di pratinjau.')
    }

    // Data form admin (Live Preview Payload): teks yang sama diganti langsung, kecuali yang sedang diketik di sini.
    const tempel = (data: unknown) => {
      for (const el of document.querySelectorAll<HTMLElement>(`[${ATRIBUT_SUNTING}]`)) {
        if (el === sedang.current?.el || el.hasAttribute('data-menyimpan')) continue
        const nilai = nilaiDariData(el.getAttribute(ATRIBUT_SUNTING), data)
        if (typeof nilai !== 'string' || !nilai.trim()) continue
        const baru = nilai.trim()
        if (rapikanNilaiSunting(el.textContent ?? '') !== rapikanNilaiSunting(baru)) el.textContent = baru
      }
    }

    const terima = (e: MessageEvent) => {
      if (e.source !== induk || e.origin !== window.location.origin) return
      const pesan = e.data as { type?: unknown; data?: unknown; berhasil?: unknown; pesan?: unknown; jalur?: unknown } | null
      if (!pesan || typeof pesan !== 'object') return
      if (pesan.type === 'payload-live-preview' && pesan.data) tempel(pesan.data)
      else if (pesan.type === 'payload-document-event') router.refresh()
      else if (pesan.type === PESAN_HASIL_SUNTING) {
        for (const el of document.querySelectorAll(`[data-menyimpan]`)) el.removeAttribute('data-menyimpan')
        if (pesan.berhasil === true) setStatus('Tersimpan, sudah tampil di situs.')
        else {
          setStatus(typeof pesan.pesan === 'string' ? pesan.pesan : 'Gagal menyimpan. Periksa isian di form.')
          router.refresh()
        }
      }
    }

    document.addEventListener('click', klik, true)
    document.addEventListener('keydown', tombol, true)
    document.addEventListener('focusout', lepas, true)
    document.addEventListener('submit', kirimForm, true)
    window.addEventListener('message', terima)
    // Memberi tahu Payload bahwa pratinjau siap menerima data form.
    kirim({ type: 'payload-live-preview', ready: true })

    return () => {
      pengamat.disconnect()
      document.removeEventListener('click', klik, true)
      document.removeEventListener('keydown', tombol, true)
      document.removeEventListener('focusout', lepas, true)
      document.removeEventListener('submit', kirimForm, true)
      window.removeEventListener('message', terima)
      akar.removeAttribute('data-sunting-aktif')
    }
  }, [diAdmin, kirim, router])

  return (
    <div className="pratinjau-bar" role="region" aria-label="Bar pratinjau">
      <p className="pratinjau-bar-judul">
        Pratinjau {judul}
        {diAdmin
          ? '. Klik teks bergaris putus-putus untuk mengubahnya, Enter untuk menyimpan, Esc untuk batal. Klik kartu artikel hero untuk menggantinya. Perubahan langsung tampil di situs.'
          : '. Untuk mengubah teks, buka halaman ini dari admin: menu Tampilan, lalu Pratinjau langsung.'}
      </p>
      {catatan.map((c) => (
        <p key={c} className="pratinjau-bar-catatan">
          {c}
        </p>
      ))}
      <p role="status" className="pratinjau-bar-status">
        {status}
      </p>
      {diAdmin && <PemilihArtikel terbuka={gantiArtikel !== null} onTutup={() => setGantiArtikel(null)} onPilih={pilihArtikel} />}
    </div>
  )
}

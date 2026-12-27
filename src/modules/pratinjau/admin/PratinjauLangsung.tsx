'use client'

import { useAllFormFields, useDocumentInfo, useForm, useLivePreviewContext } from '@payloadcms/ui'
import { useCallback, useEffect, useRef } from 'react'

import { FIELD_RELASI_SUNTING, jalurForm, nilaiSuntingSah, PESAN_HASIL_SUNTING, PESAN_SUNTING, uraiJalur } from '../jalur'

import './pratinjau.scss'

type Tertunda = { path: string; jalur: string; nilai: string | number; sumber: Window }

const balas = (sumber: Window, jalur: string, berhasil: boolean, pesan?: string) =>
  sumber.postMessage({ type: PESAN_HASIL_SUNTING, jalur, berhasil, pesan }, window.location.origin)

/**
 * Tombol Pratinjau langsung di kanan atas global Tampilan (spesifikasi §29) dan penerima sunting dari pratinjau.
 *
 * Pesan `PESAN_SUNTING` dari bingkai pratinjau (satu asal, dari iframe Live Preview dokumen ini) berisi jalur dan isi
 * baru. Isian dicari di state form lewat id baris (`jalurForm`); hanya field teks yang ada di form, dan field relasi di
 * `FIELD_RELASI_SUNTING` (Artikel hero, berisi id artikel), yang boleh diubah.
 * Setelah state form memuat nilai baru, form disimpan, dan global berversi draf (Beranda) langsung diterbitkan, jadi
 * perubahan langsung tampil di situs. Perubahan lain yang belum disimpan di form ikut tersimpan. Hasilnya dikirim balik
 * (`PESAN_HASIL_SUNTING`); pratinjau dirender ulang lewat peristiwa dokumen Payload.
 */
export function PratinjauLangsung() {
  const { isLivePreviewing, setIsLivePreviewing, url, iframeRef } = useLivePreviewContext()
  const { dispatchFields, submit, setModified } = useForm()
  const [fields] = useAllFormFields()
  const { docConfig } = useDocumentInfo()
  const berdraf = Boolean(docConfig?.versions && typeof docConfig.versions === 'object' && docConfig.versions.drafts)
  const fieldsTerakhir = useRef(fields)
  const tertunda = useRef<Tertunda | null>(null)

  const simpan = useCallback(
    async (t: Tertunda) => {
      try {
        const hasil = await submit(berdraf ? { overrides: { _status: 'published' } } : undefined)
        const berhasil = Boolean(hasil && hasil.res && hasil.res.status < 400)
        balas(t.sumber, t.jalur, berhasil, berhasil ? undefined : 'Gagal menyimpan. Periksa pesan di form admin.')
      } catch {
        balas(t.sumber, t.jalur, false, 'Gagal menyimpan. Coba lagi.')
      }
    },
    [berdraf, submit],
  )

  useEffect(() => {
    fieldsTerakhir.current = fields
    const t = tertunda.current
    if (t && fields[t.path]?.value === t.nilai) {
      tertunda.current = null
      void simpan(t)
    }
  }, [fields, simpan])

  useEffect(() => {
    const terima = (e: MessageEvent) => {
      const bingkai = iframeRef.current?.contentWindow
      if (!bingkai || e.source !== bingkai || e.origin !== window.location.origin) return
      const pesan = e.data as { type?: unknown; jalur?: unknown; nilai?: unknown } | null
      if (!pesan || pesan.type !== PESAN_SUNTING) return
      const jalur = typeof pesan.jalur === 'string' ? pesan.jalur : ''
      const semua = fieldsTerakhir.current
      const path = jalurForm(jalur, (p) => semua[p]?.value)
      const lama = path ? semua[path] : undefined
      // Field teks berisi teks; field relasi (Artikel hero) berisi id dokumen. Jenis nilai lama harus cocok.
      const segmen = uraiJalur(jalur)
      const relasi = Boolean(segmen && FIELD_RELASI_SUNTING.has(segmen[segmen.length - 1].nama))
      const jenisCocok = lama && (lama.value === undefined || lama.value === null || typeof lama.value === (relasi ? 'number' : 'string'))
      if (!path || !lama || !jenisCocok) {
        balas(bingkai, jalur, false, 'Isian ini tidak ditemukan di form. Ubah lewat form di kiri.')
        return
      }
      const nilai = nilaiSuntingSah(jalur, pesan.nilai)
      if (nilai === null) {
        balas(bingkai, jalur, false, relasi ? 'Artikel tidak dikenali.' : 'Teks kosong atau terlalu panjang.')
        return
      }
      if (tertunda.current) {
        balas(bingkai, jalur, false, 'Masih menyimpan perubahan sebelumnya. Coba lagi sebentar.')
        return
      }
      if (lama.value === nilai) {
        void simpan({ path, jalur, nilai, sumber: bingkai })
        return
      }
      // Disimpan setelah state form memuat nilai baru (efek di atas), supaya yang terkirim berisi isian ini.
      tertunda.current = { path, jalur, nilai, sumber: bingkai }
      dispatchFields({ type: 'UPDATE', path, value: nilai })
      setModified(true)
    }
    window.addEventListener('message', terima)
    return () => window.removeEventListener('message', terima)
  }, [dispatchFields, iframeRef, setModified, simpan])

  if (!url) return null
  return (
    <button type="button" className="pratinjau-tombol" aria-pressed={isLivePreviewing} onClick={() => setIsLivePreviewing(!isLivePreviewing)}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
      {isLivePreviewing ? 'Tutup pratinjau' : 'Pratinjau langsung'}
    </button>
  )
}

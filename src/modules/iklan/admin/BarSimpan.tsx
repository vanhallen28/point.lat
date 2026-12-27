'use client'

import { SaveButton, useDocumentInfo, useFormModified } from '@payloadcms/ui'

import './iklan.scss'

const JAM = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' })

/**
 * Bar simpan di bawah panel Iklan & Ads (field `ui` di akhir form), seperti contoh pemilik: waktu simpan terakhir dan
 * tombol Simpan bawaan Payload. Global ini tanpa draf dan revalidasi situs berjalan setelah simpan, jadi yang
 * tersimpan sudah tampil di situs.
 */
export function BarSimpan() {
  const { data } = useDocumentInfo()
  const berubah = useFormModified()
  const waktu = typeof data?.updatedAt === 'string' ? new Date(data.updatedAt) : null
  const teks = berubah
    ? 'Ada perubahan yang belum disimpan'
    : waktu && !Number.isNaN(waktu.getTime())
      ? `Tersimpan ${JAM.format(waktu).replace(':', '.')} · sudah tampil di situs`
      : 'Belum pernah disimpan'
  return (
    <div className="iklan-bar">
      <p className={`iklan-bar__teks${berubah ? ' iklan-bar__teks--berubah' : ''}`} role="status">
        {teks}
      </p>
      <SaveButton />
    </div>
  )
}

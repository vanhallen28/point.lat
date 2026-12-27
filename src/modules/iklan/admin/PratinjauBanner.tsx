'use client'

import { useAllFormFields } from '@payloadcms/ui'

import { teksPersetujuan } from '../persetujuan'
import { LABEL_PLATFORM, validasiIdPlatform } from '../pelacak'
import type { PlatformPelacak } from '../tipe'

const PATH: Record<PlatformPelacak, string> = {
  ga4: 'google.ga4',
  gtm: 'google.gtm',
  googleAds: 'google.ads',
  meta: 'meta.pixel',
  tiktok: 'tiktok.pixel',
  pinterest: 'lain.pinterest',
  linkedin: 'lain.linkedin',
  x: 'lain.x',
  snapchat: 'lain.snapchat',
  clarity: 'lain.clarity',
  uet: 'lain.uet',
}

/**
 * Pratinjau banner persetujuan di tab Persetujuan cookie: teks yang akan dibaca pengunjung dari isian sekarang. Judul
 * dan isi yang diisi pemilik menggantikan teks otomatis; kalimat masa simpan dan tautan Kebijakan Privasi selalu ada.
 */
export function PratinjauBanner() {
  const [fields] = useAllFormFields()
  const nilai = (path: string) => fields[path]?.value
  const layanan = (Object.keys(PATH) as PlatformPelacak[])
    .filter((p) => {
      const v = nilai(PATH[p])
      return typeof v === 'string' && v.trim() !== '' && validasiIdPlatform(p, v) === true
    })
    .map((p) => LABEL_PLATFORM[p])
  const nKode = typeof nilai('kodeKhusus') === 'number' ? (nilai('kodeKhusus') as number) : 0
  for (let i = 0; i < nKode; i++) {
    const nama = String(nilai(`kodeKhusus.${i}.nama`) ?? '').trim()
    if (nama && nilai(`kodeKhusus.${i}.aktif`) !== false && nilai(`kodeKhusus.${i}.jenis`) !== 'wajib' && !layanan.includes(nama)) layanan.push(nama)
  }
  const iklan = nilai('aktif') === true
  const otomatis = teksPersetujuan({ iklan, layanan })
  const judul = String(nilai('persetujuan.judul') ?? '').trim() || otomatis.judul
  const isi = String(nilai('persetujuan.isi') ?? '').trim() || otomatis.isi
  const tampil = iklan || layanan.length > 0
  return (
    <section className="iklan-pratinjau-banner" aria-label="Pratinjau banner persetujuan">
      <p className="iklan-pratinjau-banner__label">Pratinjau banner</p>
      {tampil ? (
        <div className="iklan-pratinjau-banner__kartu">
          <p className="iklan-pratinjau-banner__judul">{judul}</p>
          <p>{isi}</p>
          <p>Pilihanmu disimpan 12 bulan dan bisa kamu ubah kapan saja lewat Pengaturan cookie di bagian bawah halaman. Baca Kebijakan Privasi</p>
          <div className="iklan-pratinjau-banner__tombol">
            <span>Hanya yang perlu</span>
            <span>Izinkan semua</span>
          </div>
        </div>
      ) : (
        <p>Belum ada yang butuh persetujuan, jadi banner tidak tampil di situs.</p>
      )}
    </section>
  )
}

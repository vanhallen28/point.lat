import Image from 'next/image'

import { mediaTampil } from '@/modules/konten/artikel'
import { propsGambar } from '@/modules/media/props'
import type { BlokGambar } from '@/payload-types'

import { Keterangan, UKURAN_KOLOM_ISI } from './GambarIsi'
import gaya from './Isi.module.css'

type Ukuran = NonNullable<BlokGambar['ukuran']>
type Posisi = NonNullable<BlokGambar['posisi']>

/**
 * Lebar gambar terhadap kolom teks di layar 40rem ke atas (di HP selalu penuh). Gambar di kiri atau kanan teks paling
 * lebar setengah kolom supaya teks di sampingnya tetap terbaca.
 */
export function lebarGambar(ukuran: Ukuran, posisi: Posisi): number {
  if (posisi === 'tengah') return { penuh: 1, sedang: 0.75, kecil: 0.5 }[ukuran]
  return ukuran === 'kecil' ? 0.35 : 0.5
}

/** `sizes` untuk srcset: kolom isi 720px di desktop, sekitar 92vw di HP. */
function ukuranSrcset(lebar: number): string {
  if (lebar === 1) return UKURAN_KOLOM_ISI
  return `(min-width: 64rem) ${Math.round(720 * lebar)}px, (min-width: 40rem) ${Math.round(92 * lebar)}vw, 92vw`
}

/**
 * Blok Gambar di isi artikel (spesifikasi §30): putar dan potong lewat URL Cloudinary (`propsGambar` opsi `edit`),
 * keterangan dan teks alternatif khusus artikel menimpa data media, kredit media tetap tampil. Ukuran dan posisi lewat
 * `data-ukuran`/`data-posisi` (gaya di `Isi.module.css`), jadi tanpa JavaScript.
 */
export function GambarBlok({ blok, cloudName }: { blok: BlokGambar; cloudName: string }) {
  const media = mediaTampil(blok.gambar)
  if (media?.jenis !== 'gambar') return null
  const props = propsGambar(media, 'asli', { cloudName, lebar: 1440, edit: { putar: blok.putar, potong: blok.potong } })
  if (!props) return null
  const ukuran: Ukuran = blok.ukuran ?? 'penuh'
  const posisi: Posisi = blok.posisi ?? 'tengah'
  return (
    <figure className={gaya.gambar} data-ukuran={ukuran} data-posisi={posisi}>
      <Image {...props} alt={blok.alt?.trim() || props.alt} sizes={ukuranSrcset(lebarGambar(ukuran, posisi))} />
      <Keterangan media={{ caption: blok.keterangan?.trim() || media.caption, kredit: media.kredit }} />
    </figure>
  )
}

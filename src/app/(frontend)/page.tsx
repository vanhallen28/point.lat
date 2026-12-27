import type { Metadata } from 'next'

import { Beranda } from '@/components/beranda/Beranda'
import { muatIklan } from '@/modules/iklan'
import { metadataVerifikasi } from '@/modules/iklan/verifikasi'
import { muatBeranda, muatSitus } from '@/modules/konten'
import { metadata } from '@/modules/seo'

/** Tag verifikasi domain dari panel Iklan & Ads (spesifikasi §28): `null` berarti tidak ada kode yang diisi. */
export async function generateMetadata(): Promise<Metadata> {
  const [situs, iklan] = await Promise.all([muatSitus(), muatIklan()])
  return metadata({ jenis: 'beranda' }, situs, { verifikasi: metadataVerifikasi(iklan.verifikasi, iklan.idPenerbit) ?? null })
}

/**
 * Beranda dari global `beranda` (spesifikasi §4 "Pola tata letak"). Dirender statis saat build lalu
 * dibuang tag `beranda` setiap kali global beranda atau newsletter disimpan dan setiap kali artikel,
 * pilar, video, atau tools terbit.
 */
export default async function HalamanBeranda() {
  const [bagian, situs] = await Promise.all([muatBeranda(), muatSitus()])
  return <Beranda bagian={bagian} situs={situs} />
}

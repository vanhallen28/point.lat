import config from '@payload-config'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import { Beranda } from '@/components/beranda/Beranda'
import { KotakNewsletter } from '@/components/beranda/KotakNewsletter'
import { PemicuMasuk } from '@/components/motion/PemicuMasuk'
import { PenyuntingPratinjau } from '@/components/pratinjau/PenyuntingPratinjau'
import { PratinjauPersetujuan } from '@/components/pratinjau/PratinjauPersetujuan'
import { Footer } from '@/components/tata-letak/Footer'
import { Header } from '@/components/tata-letak/Header'
import { bagianPratinjau } from '@/modules/pratinjau/config'
import { ambilPratinjau, JUDUL_PRATINJAU } from '@/modules/pratinjau/data'
import { metadataPratinjau } from '@/modules/seo'

/** Selalu dirender saat diminta: membaca cookie login dan data terbaru, tidak pernah disimpan cache. */
export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ bagian: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const bagian = bagianPratinjau((await params).bagian)
  return metadataPratinjau(bagian ? JUDUL_PRATINJAU[bagian] : '')
}

/**
 * Pratinjau langsung satu global Tampilan (spesifikasi §29), dibuka di bingkai Pratinjau langsung admin. Hanya admin
 * yang masuk; selain itu 404, jadi alamatnya tidak membuka apa pun bagi pengunjung dan mesin pencari.
 */
export default async function HalamanPratinjau({ params }: Props) {
  const bagian = bagianPratinjau((await params).bagian)
  if (!bagian) notFound()
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if ((user as { peran?: string | null } | null)?.peran !== 'admin') notFound()
  const data = await ambilPratinjau(payload, bagian)
  return (
    <>
      <PenyuntingPratinjau judul={data.judul} catatan={data.catatan} />
      {data.persetujuan && <PratinjauPersetujuan {...data.persetujuan} />}
      <Header data={data.header} />
      <main id="isi">
        {data.newsletter && (
          <div className="kontainer pratinjau-newsletter">
            <KotakNewsletter newsletter={data.newsletter.data} id="pratinjau-newsletter" lepas sunting={data.newsletter.sunting} />
          </div>
        )}
        <Beranda bagian={data.beranda} situs={data.situs} />
      </main>
      <Footer data={data.footer} rubrik={data.rubrik} />
      <PemicuMasuk />
    </>
  )
}

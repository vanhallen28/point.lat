import type { Metadata } from 'next'
import React from 'react'

import '@/styles/tokens.css'
import '@/styles/dasar.css'

import { KonversiIklan } from '@/components/iklan/KonversiIklan'
import { PanelPersetujuan } from '@/components/iklan/PanelPersetujuan'
import { PemuatIklan } from '@/components/iklan/PemuatIklan'
import { SkripPersetujuan } from '@/components/iklan/SkripPersetujuan'
import { PemicuMasuk } from '@/components/motion/PemicuMasuk'
import { KodeSematan } from '@/components/sematan/KodeSematan'
import { Footer } from '@/components/tata-letak/Footer'
import { Header } from '@/components/tata-letak/Header'
import { pathFor } from '@/lib/paths'
import { muatFitur } from '@/modules/fitur/cache'
import { iklanSiap, muatIklan, SLUG_KEBIJAKAN_PRIVASI } from '@/modules/iklan'
import { kodeIklan, teksBanner } from '@/modules/iklan/aturan'
import { teksPersetujuan } from '@/modules/iklan/persetujuan'
import { muatFooter, muatHeader } from '@/modules/konten'
import { butuhPersetujuan, layananPersetujuan } from '@/modules/sematan'
import { skripKunjungan } from '@/modules/kunjungan/aturan'

import { archivo } from './font'

export const metadata: Metadata = {
  title: 'point.',
  description: 'Intinya dulu.',
}

/**
 * Banner persetujuan cookie bila ada yang membutuhkannya: iklan dinyalakan dengan ID penerbit yang valid dan
 * Kebijakan Privasi terbit (`iklanSiap`), atau ada pixel atau Kode khusus jenis "Butuh persetujuan" dari panel Iklan &
 * Ads (spesifikasi §28, juga hanya bila Kebijakan Privasi terbit). Tanpa keduanya situs hanya memakai yang perlu.
 * Pemuat iklan hanya bila iklan siap. Pilihan pengunjung dibaca skrip awal di browser, jadi halaman tetap ISR;
 * `suppressHydrationWarning` karena skrip itu menulis atribut `<html>` sebelum React hidrasi.
 */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [header, footer, iklan, fitur] = await Promise.all([muatHeader(), muatFooter(), muatIklan(), muatFitur()])
  const adaIklan = iklanSiap(iklan)
  const sematan = kodeIklan(iklan)
  const analitik = butuhPersetujuan(sematan)
  const persetujuan = adaIklan || analitik
  const teks = teksBanner(iklan, teksPersetujuan({ iklan: adaIklan, layanan: layananPersetujuan(sematan) }))
  return (
    <html lang="id" className={archivo.variable} suppressHydrationWarning>
      {persetujuan && (
        <head>
          <SkripPersetujuan analitik={analitik} />
        </head>
      )}
      <body>
        <a className="lewati" href="#isi">
          Langsung ke isi
        </a>
        {persetujuan && (
          <PanelPersetujuan kebijakan={pathFor({ jenis: 'halaman', slug: SLUG_KEBIJAKAN_PRIVASI })} teks={teks} />
        )}
        <Header data={header} />
        <main id="isi">{children}</main>
        <Footer data={footer} rubrik={[...header.menu.map(({ label, href }) => ({ label, href })), header.tools]} persetujuan={persetujuan} />
        <PemicuMasuk />
        {adaIklan && <PemuatIklan />}
        <KodeSematan kode={sematan} />
        <KonversiIklan iklan={iklan} />
        {/* Statistik kunjungan (spesifikasi §26): skrip sebaris tanpa cookie, tanpa berkas JavaScript; saklar di Fitur. */}
        {fitur.statistikKunjungan && <script dangerouslySetInnerHTML={{ __html: skripKunjungan() }} />}
      </body>
    </html>
  )
}

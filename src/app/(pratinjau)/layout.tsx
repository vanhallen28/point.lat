import type { Metadata } from 'next'
import React from 'react'

import '@/styles/tokens.css'
import '@/styles/dasar.css'
import './pratinjau.css'

import { archivo } from '../(frontend)/font'

export const metadata: Metadata = { robots: { index: false, follow: false } }

/**
 * Tata letak halaman pratinjau admin (spesifikasi §29), terpisah dari layout situs: header dan footer dirender halaman
 * pratinjau sendiri supaya teksnya bisa ditandai, dan tidak ada skrip persetujuan, pixel, AdSense, maupun statistik
 * kunjungan. `data-persetujuan="semua"` supaya slot iklan memesan ruangnya seperti setelah Izinkan semua (skrip AdSense
 * tetap tidak dimuat, jadi tidak ada tayangan iklan dari admin).
 */
export default function TataLetakPratinjau({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={archivo.variable} data-persetujuan="semua">
      <body>{children}</body>
    </html>
  )
}

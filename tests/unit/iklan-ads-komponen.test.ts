import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { KonversiIklan } from '@/components/iklan/KonversiIklan'
import { PanelPersetujuan } from '@/components/iklan/PanelPersetujuan'
import { SlotIklan } from '@/components/iklan/SlotIklan'
import { ID_DATA_KONVERSI, skripKonversi } from '@/modules/iklan/konversi'
import type { PengaturanIklan, SlotSponsor } from '@/modules/iklan/tipe'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))
// next/image butuh konfigurasi loader dari next.config; diganti <img> biasa dengan atribut yang sama.
vi.mock('next/image', () => ({ default: (p: Record<string, unknown>) => h('img', { src: p.src, alt: p.alt, width: p.width, height: p.height }) }))

const dasar: PengaturanIklan = {
  utama: true,
  aktif: false,
  penyedia: 'adsense',
  idPenerbit: null,
  modeUji: false,
  slot: [],
  adsTxtTambahan: null,
  kebijakanTerbit: true,
}

describe('banner sponsor', () => {
  const slot: SlotSponsor = {
    jenis: 'sponsor',
    id: 'b1',
    posisi: 'artikel-akhir',
    lebar: 336,
    tinggi: 280,
    nama: 'Toko Contoh',
    tautan: 'https://contoh.com/promo',
    gambar: { src: 'https://res.cloudinary.com/e2e/image/upload/c_limit,w_672,f_auto,q_auto/banner', alt: 'Diskon 20 persen' },
    setelahParagraf: 3,
  }

  it('label Sponsor, tautan sponsored di tab baru dengan penanda hitungan, kotak berukuran tetap, dan alt yang menyebut sponsor', () => {
    const html = renderToStaticMarkup(h(SlotIklan, { slot }))
    expect(html).toContain('>Sponsor</p>')
    expect(html).toMatch(/<a href="https:\/\/contoh.com\/promo" target="_blank" rel="sponsored noopener" class="[^"]+" style="width:336px;aspect-ratio:336 \/ 280" data-sponsor="b1">/)
    expect(html).toContain('alt="Diskon 20 persen (sponsor Toko Contoh, buka di tab baru)"')
    expect(html).not.toContain('data-kotak-iklan')
    expect(html).not.toContain('Advertisements')
  })
})

describe('skrip konversi di halaman', () => {
  it('data peristiwa aktif dan skrip sebaris; tidak dirender tanpa peristiwa aktif dan banner, atau bila saklar utama mati', () => {
    const iklan: PengaturanIklan = {
      ...dasar,
      pelacak: { ga4: 'G-ABC1234' },
      konversi: { 'kirim-kontak': { aktif: true, ga4: null, labelAds: null, meta: null, tiktok: null, linkedin: null, x: null } },
    }
    const html = renderToStaticMarkup(h(KonversiIklan, { iklan }))
    expect(html).toContain(`<script type="application/json" id="${ID_DATA_KONVERSI}">{"e":{"kirim-kontak":{"ga4":"generate_lead"}},"gtm":false}</script>`)
    expect(html).toContain(`<script>${skripKonversi()}</script>`)
    expect(renderToStaticMarkup(h(KonversiIklan, { iklan: dasar }))).toBe('')
    expect(renderToStaticMarkup(h(KonversiIklan, { iklan: { ...iklan, utama: false } }))).toBe('')
    const denganBanner = { ...dasar, sponsor: [{ id: 'b1', nama: 'A', aktif: true, gambar: null, tautan: null, posisi: 'rubrik' as const, ukuran: 'persegi' as const }] }
    expect(renderToStaticMarkup(h(KonversiIklan, { iklan: denganBanner }))).toContain('{"e":{},"gtm":false}')
  })

  it('banner persetujuan memakai judul dan isi dari panel bila diberikan', () => {
    const html = renderToStaticMarkup(h(PanelPersetujuan, { kebijakan: '/kebijakan-privasi', teks: { judul: 'Pilih cookie', isi: 'Teks dari pemilik.' } }))
    expect(html).toContain('>Pilih cookie</p>')
    expect(html).toContain('<p>Teks dari pemilik.</p>')
  })
})

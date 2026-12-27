import { expect, test, type Browser } from '@playwright/test'

import { cegatCloudinary, periksaAxe, periksaTanpaGeserHorizontal } from './bantu'
import { ADMIN_E2E } from './data'

/**
 * Panel Iklan & Ads (spesifikasi §28) di admin: menu kiri berikon, kartu kepala, ringkasan, bar simpan, dan Laporan.
 * Hanya membaca dan mengetik tanpa menyimpan, supaya pengaturan iklan database E2E (dipakai spec lain) tidak berubah.
 * Pixel, banner sponsor, dan event konversi di situs diuji di tes unit dan integrasi (`iklan-ads*.test.ts`).
 */
async function bukaAdmin(browser: Browser, tema: 'light' | 'dark' = 'light', lebar = 1440) {
  const konteks = await browser.newContext({ viewport: { width: lebar, height: 1000 } })
  await konteks.addCookies([{ name: 'payload-theme', value: tema, domain: 'localhost', path: '/' }])
  const page = await konteks.newPage()
  await cegatCloudinary(page)
  await page.request.post('/api/pengguna/login', { data: ADMIN_E2E })
  return { page, tutup: () => konteks.close() }
}

const BAGIAN = [
  'Status',
  'Google: Analytics, Tag Manager & Ads',
  'Meta: Facebook & Instagram',
  'TikTok',
  'Platform lain',
  'Kode khusus',
  'Event konversi',
  'Verifikasi domain',
  'Persetujuan cookie',
  'Google AdSense',
  'Banner sponsor',
]

for (const tema of ['light', 'dark'] as const) {
  test(`panel Iklan & Ads (${tema === 'light' ? 'terang' : 'gelap'}): alamat pendek, menu bagian berikon, kartu kepala, ringkasan, Laporan, dan bar simpan`, async ({ browser }) => {
    const { page, tutup } = await bukaAdmin(browser, tema)
    await page.goto('/admin/iklan')
    await expect(page).toHaveURL(/\/admin\/globals\/iklan$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Iklan & Ads' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Laporan' })).toHaveAttribute('href', '/admin/iklan/laporan')

    const menu = page.locator('.iklan-panel .tabs-field__tab-button')
    await expect(menu).toHaveText(BAGIAN)
    for (let i = 0; i < BAGIAN.length; i++) {
      const ikon = await menu.nth(i).evaluate((el) => getComputedStyle(el, '::after').maskImage)
      expect(ikon, BAGIAN[i]).toMatch(/^url\("data:image\/svg\+xml/)
    }

    await page.getByRole('button', { name: 'Status', exact: true }).click()
    await expect(page.getByRole('heading', { level: 2, name: 'Status' })).toBeVisible()
    await expect(page.getByLabel('Aktifkan iklan & pelacakan di situs')).toBeChecked()
    const ringkasan = page.getByRole('region', { name: 'Ringkasan panel Iklan & Ads' })
    await expect(ringkasan).toContainText('Google AdSense')
    await expect(ringkasan).toContainText('Nyala')

    // Ringkasan dihitung dari isian form, sebelum disimpan; bar simpan memberi tahu ada perubahan.
    await page.getByRole('button', { name: 'Google: Analytics, Tag Manager & Ads', exact: true }).click()
    await page.getByLabel('ID pengukuran Google Analytics 4').fill('G-ABC1234')
    await expect(page.locator('.iklan-bar')).toContainText('Ada perubahan yang belum disimpan')
    await page.getByRole('button', { name: 'Status', exact: true }).click()
    await expect(ringkasan).toContainText('Google Analytics')

    await page.getByRole('button', { name: 'Persetujuan cookie', exact: true }).click()
    await expect(page.getByRole('region', { name: 'Pratinjau banner persetujuan' })).toContainText('Google Analytics')

    await page.getByRole('button', { name: 'Banner sponsor', exact: true }).click()
    await expect(page.getByRole('heading', { level: 2, name: 'Banner sponsor' })).toBeVisible()
    // Hanya bagian buatan proyek: tombol menu baris array (".popup-button") milik Payload tanpa nama aksesibel, dicatat
    // sebagai pelanggaran bawaan Payload sejak Rencana 8A.
    await periksaAxe(page, '.iklan-panel > .tabs-field__tabs-wrap', '.iklan-kepala', '.iklan-bar', '.array-field__add-row')
    await tutup()
  })
}

test('panel Iklan & Ads 375 px tanpa geser horizontal', async ({ browser }) => {
  const { page, tutup } = await bukaAdmin(browser, 'light', 375)
  await page.goto('/admin/globals/iklan')
  await expect(page.locator('.iklan-panel .tabs-field__tab-button')).toHaveCount(BAGIAN.length)
  await periksaTanpaGeserHorizontal(page)
  await tutup()
})

test('Laporan iklan: kartu angka, grafik konversi per hari, tabel banner dan peristiwa, periode, dan dasbor layanan', async ({ browser }) => {
  const { page, tutup } = await bukaAdmin(browser)
  await page.goto('/admin/iklan/laporan')
  await expect(page.getByRole('heading', { level: 1, name: 'Laporan iklan' })).toBeVisible()
  for (const nama of ['Tayangan banner', 'Klik banner', 'Rasio klik', 'Event konversi']) await expect(page.getByRole('region', { name: nama, exact: true })).toBeVisible()
  await expect(page.getByRole('img', { name: /^Event konversi per hari, / })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Jumlah event konversi per peristiwa' })).toContainText('Daftar newsletter')
  await expect(page.getByRole('navigation', { name: 'Periode laporan' }).getByRole('link', { name: '30 hari' })).toHaveAttribute('aria-current', 'true')
  await page.getByRole('navigation', { name: 'Periode laporan' }).getByRole('link', { name: '7 hari' }).click()
  await expect(page).toHaveURL(/periode=7$/)
  await expect(page.getByRole('img', { name: /^Event konversi per hari, / })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Kembali ke Iklan & Ads' })).toHaveAttribute('href', '/admin/globals/iklan')
  await periksaAxe(page, '.iklan-laporan')
  await page.setViewportSize({ width: 375, height: 900 })
  await periksaTanpaGeserHorizontal(page)
  await tutup()
})

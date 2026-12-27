import { expect, test, type Browser } from '@playwright/test'

import { cegatCloudinary, masuk, periksaAxe, periksaTanpaGeserHorizontal } from './bantu'
import { ADMIN_E2E, JUDUL_PANDUAN } from './data'

/**
 * Pratinjau langsung menu Tampilan (spesifikasi §29). Yang disunting hanya teks hak cipta footer, yang tidak diperiksa
 * spec lain, dan dikembalikan di akhir tes. Teks lain (judul beranda, newsletter) dibaca spec lain secara paralel.
 */
async function bukaAdmin(browser: Browser, lebar = 1440) {
  const konteks = await browser.newContext({ viewport: { width: lebar, height: 1000 } })
  const page = await konteks.newPage()
  await cegatCloudinary(page)
  await masuk(page.request, ADMIN_E2E)
  return { page, tutup: () => konteks.close() }
}

test('halaman pratinjau hanya untuk admin: tanpa login dan editor mendapat 404', async ({ browser, request }) => {
  expect((await request.get('/pratinjau/beranda')).status()).toBe(404)
  const { page, tutup } = await bukaAdmin(browser)
  expect((await page.request.get('/pratinjau/artikel')).status()).toBe(404)
  const email = `editor-pratinjau-${Date.now()}@point.lat`
  const password = 'editor-e2e-rahasia-panjang'
  expect((await page.request.post('/api/pengguna', { data: { email, password, nama: 'Editor Pratinjau', peran: 'editor' } })).status()).toBe(201)
  const editor = await browser.newContext()
  await masuk(editor.request, { email, password })
  expect((await editor.request.get('/pratinjau/footer')).status()).toBe(404)
  await editor.close()
  for (const bagian of ['beranda', 'header', 'footer', 'newsletter', 'iklan']) {
    const res = await page.request.get(`/pratinjau/${bagian}`)
    expect(res.status(), bagian).toBe(200)
    expect(res.headers()['cache-control'] ?? '', bagian).toMatch(/no-store|private/)
    expect(await res.text(), bagian).toContain('noindex')
  }
  await tutup()
})

test('pratinjau dibuka langsung (di luar admin): teks bertanda, tanpa penyunting, lolos axe dan tanpa geser horizontal', async ({ browser }) => {
  const { page, tutup } = await bukaAdmin(browser, 375)
  await page.goto('/pratinjau/iklan')
  await expect(page.getByRole('region', { name: 'Bar pratinjau' })).toContainText('buka halaman ini dari admin')
  await expect(page.locator('[data-sunting="persetujuan.judul"]')).toBeVisible()
  await expect(page.locator('html')).not.toHaveAttribute('data-sunting-aktif', '')
  await periksaTanpaGeserHorizontal(page)
  await periksaAxe(page)
  await tutup()
})

test('pratinjau langsung Footer: ketikan di form langsung tampil, sunting di pratinjau tersimpan dan tampil di situs', async ({ browser }) => {
  const { page, tutup } = await bukaAdmin(browser)
  const asli = ((await (await page.request.get('/api/globals/footer?depth=0')).json()) as { teksHakCipta?: string | null }).teksHakCipta ?? null
  const awal = '© 2026 point.lat'
  const baru = `© 2026 point.lat, uji ${Date.now()}`
  expect((await page.request.post('/api/globals/footer', { data: { teksHakCipta: awal } })).status()).toBe(200)
  try {
    await page.goto('/admin/globals/footer')
    // Payload mengingat pratinjau yang terbuka per pengguna (preferensi), jadi tombolnya bisa sudah "Tutup pratinjau".
    const buka = page.getByRole('button', { name: 'Pratinjau langsung', exact: true })
    const tutupPratinjau = page.getByRole('button', { name: 'Tutup pratinjau', exact: true })
    await expect(buka.or(tutupPratinjau)).toBeVisible()
    if (await buka.isVisible()) await buka.click()
    await expect(tutupPratinjau).toHaveAttribute('aria-pressed', 'true')
    const bingkai = page.frameLocator('#live-preview-iframe')
    await expect(bingkai.getByRole('region', { name: 'Bar pratinjau' })).toContainText('Klik teks bergaris putus-putus')
    const hakCipta = bingkai.locator('[data-sunting="teksHakCipta"]')
    await expect(hakCipta).toBeVisible()

    // Ketikan di form: teks di pratinjau berganti tanpa menyimpan.
    const isian = page.locator('#field-teksHakCipta')
    await isian.fill('Teks sementara dari form')
    await expect(hakCipta).toHaveText('Teks sementara dari form')
    await isian.fill(awal)
    await expect(hakCipta).toHaveText(awal)

    // Esc membatalkan, Enter menyimpan lalu langsung tampil di situs.
    await hakCipta.click()
    await page.keyboard.type('Tidak jadi')
    await page.keyboard.press('Escape')
    await expect(hakCipta).toHaveText(awal)
    await hakCipta.click()
    await page.keyboard.type(baru)
    await page.keyboard.press('Enter')
    await expect(bingkai.getByRole('region', { name: 'Bar pratinjau' }).getByRole('status')).toHaveText('Tersimpan, sudah tampil di situs.')
    await expect(isian).toHaveValue(baru)
    await expect
      .poll(async () => ((await (await page.request.get('/api/globals/footer?depth=0')).json()) as { teksHakCipta?: string }).teksHakCipta)
      .toBe(baru)
    await expect.poll(async () => (await (await page.request.get('/kontak')).text()).includes(baru), { timeout: 15_000 }).toBe(true)
    await tutupPratinjau.click()
    await expect(buka).toHaveAttribute('aria-pressed', 'false')
  } finally {
    await page.request.post('/api/globals/footer', { data: { teksHakCipta: asli } })
    await tutup()
  }
})

test('pratinjau Beranda: kartu artikel hero membuka pemilih artikel, pilihan mengisi Artikel hero di form lalu disimpan', async ({ browser }) => {
  const { page, tutup } = await bukaAdmin(browser)
  // Simpan global Beranda dicegat (dibatalkan), supaya beranda database E2E yang dibaca spec lain tidak berubah.
  let simpan = 0
  await page.route(/\/api\/globals\/beranda(\?|$)/, (route) => {
    if (route.request().method() !== 'POST') return route.continue()
    simpan++
    return route.abort()
  })
  await page.goto('/admin/globals/beranda')
  const buka = page.getByRole('button', { name: 'Pratinjau langsung', exact: true })
  const tutupPratinjau = page.getByRole('button', { name: 'Tutup pratinjau', exact: true })
  await expect(buka.or(tutupPratinjau)).toBeVisible()
  if (await buka.isVisible()) await buka.click()
  const bingkai = page.frameLocator('#live-preview-iframe')
  const kartu = bingkai.locator('[data-ganti-artikel]')
  await expect(kartu).toBeVisible()
  await expect(kartu).toHaveAttribute('data-ganti-artikel', /^tataLetak\[[^\]]+\]\.artikelUtama$/)

  await kartu.click()
  const dialog = bingkai.getByRole('dialog', { name: 'Pilih artikel hero' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('list', { name: 'Artikel terbit' }).getByRole('button').first()).toBeVisible()
  await dialog.getByLabel('Cari judul').fill('gaji bersih')
  await dialog.getByRole('button', { name: new RegExp(JUDUL_PANDUAN) }).click()
  await expect(dialog).toBeHidden()

  await expect(page.locator('[id^="field-tataLetak__"][id$="__artikelUtama"]')).toContainText(JUDUL_PANDUAN)
  await expect(bingkai.getByRole('region', { name: 'Bar pratinjau' }).getByRole('status')).toHaveText(/Gagal menyimpan/)
  expect(simpan).toBe(1)

  // Esc menutup pemilih tanpa memilih.
  await kartu.click()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  expect(simpan).toBe(1)
  await tutupPratinjau.click()
  await tutup()
})

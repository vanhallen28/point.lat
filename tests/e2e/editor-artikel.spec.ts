import { expect, test } from '@playwright/test'

import { cegatCloudinary, masuk, periksaAxe } from './bantu'
import { ADMIN_E2E, JUDUL_PANDUAN } from './data'

/**
 * Editor isi artikel bergaya CMS Aliya Syifaa (spesifikasi §31). Form artikel menyimpan draf otomatis, jadi draf
 * buatan tes dihapus di akhir (spec lain membaca daftar artikel admin).
 */
test.setTimeout(90_000)

test('editor artikel: toolbar tombol langsung, Tautan internal, Pratinjau dan Berdampingan seperti di situs', async ({ browser }) => {
  const konteks = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await konteks.newPage()
  await cegatCloudinary(page)
  await masuk(page.request, ADMIN_E2E)
  let id: string | null = null
  try {
    await page.goto('/admin/collections/artikel/create')
    await page.locator('#field-judul').fill('Uji editor bergaya Aliya')
    const field = page.locator('.field-type.rich-text-lexical').first()
    const alat = field.getByRole('toolbar', { name: 'Format isi artikel' })
    const tulis = field.locator('[contenteditable="true"]').first()
    await expect(field.getByText('Mulai dengan paragraf pembuka yang langsung menjawab pertanyaan pembaca.', { exact: false })).toBeVisible()

    await tulis.click()
    await page.keyboard.type('Cara membaca slip')
    await alat.getByRole('button', { name: 'Subjudul H2' }).click()
    await expect(tulis.locator('h2')).toHaveText('Cara membaca slip')
    await expect(alat.getByRole('button', { name: 'Subjudul H2' })).toHaveAttribute('aria-pressed', 'true')

    await page.keyboard.press('End')
    await page.keyboard.press('Enter')
    await page.keyboard.type('Gaji pokok tertulis paling atas.')
    await page.keyboard.press('Shift+Home')
    await alat.getByRole('button', { name: 'Tebal' }).click()
    await expect(tulis.locator('strong')).toHaveText('Gaji pokok tertulis paling atas.')
    // Panah kanan melepas pilihan di akhirnya (End tidak selalu melepas pilihan di contenteditable).
    await page.keyboard.press('ArrowRight')
    await alat.getByRole('button', { name: 'Tebal' }).click()
    await page.keyboard.press('Enter')
    await page.keyboard.type('Baca kalkulator')
    await page.keyboard.press('Shift+Home')

    // Tautan internal: teks terpilih menjadi tautan ke artikel terbit.
    await alat.getByRole('button', { name: 'Tautan internal' }).click()
    const dialog = page.getByRole('dialog', { name: 'Tautan internal' })
    await dialog.getByLabel('Cari artikel atau kalkulator').fill('gaji bersih')
    await dialog.getByRole('button', { name: new RegExp(JUDUL_PANDUAN) }).click()
    await expect(dialog).toBeHidden()
    await expect(tulis.locator('a')).toHaveText('Baca kalkulator')
    await expect(alat.getByRole('status')).toHaveText(`Tautan ke "${JUDUL_PANDUAN}" dipasang.`)

    await alat.getByRole('button', { name: 'Panduan menulis' }).click()
    await expect(field.getByText('Panduan menulis.')).toBeVisible()
    await periksaAxe(page, '.editor-artikel-alat')

    // Pratinjau: bidang tulis disembunyikan, isi digambar seperti di situs (judul H1, H2, tebal, tautan).
    await alat.getByRole('button', { name: 'Pratinjau', exact: true }).click()
    const pratinjau = field.getByRole('region', { name: 'Pratinjau isi artikel' })
    await expect(tulis).toBeHidden()
    await expect(pratinjau.getByRole('heading', { level: 1 })).toHaveText('Uji editor bergaya Aliya')
    await expect(pratinjau.getByRole('heading', { level: 2, name: 'Cara membaca slip' })).toBeVisible()
    await expect(pratinjau.locator('strong')).toHaveText('Gaji pokok tertulis paling atas.')
    await expect(pratinjau.getByRole('link', { name: 'Baca kalkulator' })).toBeVisible()
    await periksaAxe(page, '.pratinjau-artikel')

    // Berdampingan: menulis di kiri, pratinjau di kanan, dan pratinjau mengikuti ketikan.
    await alat.getByRole('button', { name: 'Berdampingan' }).click()
    await expect(tulis).toBeVisible()
    const [kiri, kanan] = [await tulis.boundingBox(), await pratinjau.boundingBox()]
    expect(kanan!.x).toBeGreaterThan(kiri!.x + kiri!.width - 1)
    await periksaAxe(page, '.pratinjau-artikel')
    // Kursor lewat keyboard: klik di bidang tulis bisa tertutup jendela tautan Payload atau kontrol dokumen yang lengket.
    await tulis.focus()
    await page.keyboard.press('Control+Home')
    await page.keyboard.press('End')
    await page.keyboard.type(' bulanan')
    await expect(pratinjau.getByRole('heading', { level: 2 })).toHaveText('Cara membaca slip bulanan')

    await alat.getByRole('button', { name: 'Tulis', exact: true }).click()
    await expect(pratinjau).toBeHidden()

    await expect.poll(() => (id = page.url().match(/\/collections\/artikel\/(\d+)/)?.[1] ?? null), { timeout: 20_000 }).not.toBeNull()
  } finally {
    if (id) expect((await page.request.delete(`/api/artikel/${id}?overrideLock=true`)).status()).toBe(200)
    await konteks.close()
  }
})

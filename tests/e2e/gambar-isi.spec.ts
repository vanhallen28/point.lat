import { expect, test } from '@playwright/test'

import { cegatCloudinary, masuk, periksaAxe } from './bantu'
import { ADMIN_E2E, GAMBAR_ISI_E2E, SLUG } from './data'

test.beforeEach(async ({ page }) => {
  await cegatCloudinary(page)
})

test('blok Gambar di artikel: potongan Cloudinary, alt dan keterangan artikel, kecil di kanan teks di desktop, penuh di HP', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto(`/${SLUG.explainer}`)
  const figure = page.locator('article figure[data-posisi="kanan"]')
  await expect(figure).toHaveAttribute('data-ukuran', 'kecil')
  const img = figure.getByRole('img', { name: GAMBAR_ISI_E2E.alt })
  // Slip E2E 1600 x 900, dipotong setengah atas: 1600 x 450, dibatasi 1440 px.
  await expect(img).toHaveAttribute('width', '1440')
  await expect(img).toHaveAttribute('height', '405')
  expect(await img.getAttribute('src')).toContain('/c_crop,g_north_west,x_0,y_0,w_1600,h_450/')
  await expect(figure.locator('figcaption')).toHaveText(`${GAMBAR_ISI_E2E.keterangan} · Foto: Redaksi point.`)

  const ukur = () =>
    figure.evaluate((el) => {
      const prosa = el.parentElement!.getBoundingClientRect()
      const kotak = el.getBoundingClientRect()
      return { float: getComputedStyle(el).float, rasio: kotak.width / prosa.width, kanan: Math.round(prosa.right - kotak.right) }
    })
  const desktop = await ukur()
  expect(desktop.float).toBe('right')
  expect(desktop.rasio).toBeGreaterThan(0.33)
  expect(desktop.rasio).toBeLessThan(0.37)
  expect(desktop.kanan).toBe(0)
  // Paragraf sesudahnya mengalir di samping gambar (mulai di atas tepi bawah gambar).
  const paragraf = page.getByText('Persentasenya dibaca dari tabel kategori A, B, atau C')
  const [atasParagraf, bawahGambar] = [(await paragraf.boundingBox())!.y, (await figure.boundingBox())!.y + (await figure.boundingBox())!.height]
  expect(atasParagraf).toBeLessThan(bawahGambar)
  await periksaAxe(page, 'article figure')

  await page.setViewportSize({ width: 390, height: 844 })
  const hp = await ukur()
  expect(hp.float).toBe('none')
  expect(hp.rasio).toBeCloseTo(1, 2)
})

type NodeIsi = { type: string; fields?: Record<string, unknown> }

test('editor artikel: tombol Gambar di toolbar menyisipkan blok Gambar; putar, potong rasio, dan geser keyboard tersimpan di blok', async ({ browser }) => {
  const konteks = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
  const page = await konteks.newPage()
  await cegatCloudinary(page)
  await masuk(page.request, ADMIN_E2E)
  // Form artikel menyimpan draf otomatis: draf buatan tes ini dihapus di akhir (spec lain membaca daftar artikel admin).
  let id: string | null = null
  try {
    await page.goto('/admin/collections/artikel/create')
    const editor = page.locator('.field-type.rich-text-lexical').first()
    await editor.locator('[contenteditable="true"]').first().click()
    await editor.getByRole('toolbar', { name: 'Format isi artikel' }).getByRole('button', { name: 'Gambar', exact: true }).click()
    await expect(editor.getByText('Pilih gambar dulu, lalu potong atau putar di sini.')).toBeVisible()

    await editor.getByRole('button', { name: 'Pilih dari yang sudah ada' }).click()
    await page.locator('.list-drawer tbody tr').filter({ hasText: 'Slip gaji karyawan' }).first().locator('button, a').first().click()
    const editorGambar = editor.getByRole('group', { name: 'Potong dan putar gambar' })
    const status = editorGambar.getByRole('status')
    await expect(status).toHaveText('Tanpa potongan, gambar utuh. File asli di Media tidak berubah.')

    await editorGambar.getByRole('button', { name: 'Putar kanan' }).click()
    await editorGambar.getByRole('button', { name: '1:1' }).click()
    await expect(editorGambar.getByRole('button', { name: '1:1' })).toHaveAttribute('aria-pressed', 'true')
    // Slip 1600 x 900 diputar menjadi 900 x 1600; persegi terbesar di tengahnya: lebar penuh, tinggi 56%, mulai 22% dari atas.
    await expect(status).toHaveText('Diputar 90 derajat. Potongan 100% x 56% dari gambar, mulai 0% dari kiri dan 22% dari atas. File asli di Media tidak berubah.')
    await editorGambar.getByRole('group', { name: /^Area potongan/ }).focus()
    await page.keyboard.press('ArrowDown')
    await expect(status).toContainText('mulai 0% dari kiri dan 23% dari atas')
    await periksaAxe(page, '.editor-gambar')

    await expect
      .poll(
        async () => {
          id = page.url().match(/\/collections\/artikel\/(\d+)/)?.[1] ?? null
          if (!id) return null
          const doc = await (await page.request.get(`/api/artikel/${id}?draft=true&depth=0`)).json()
          const anak = (doc.isi?.root?.children ?? []) as NodeIsi[]
          return anak.find((n) => n.type === 'block' && n.fields?.blockType === 'gambar')?.fields ?? null
        },
        { timeout: 20_000 },
      )
      .toMatchObject({ putar: 90, ukuran: 'penuh', posisi: 'tengah', potong: { x: 0, y: 0.2288, lebar: 1, tinggi: 0.5625 } })
  } finally {
    if (id) expect((await page.request.delete(`/api/artikel/${id}?overrideLock=true`)).status()).toBe(200)
    await konteks.close()
  }
})


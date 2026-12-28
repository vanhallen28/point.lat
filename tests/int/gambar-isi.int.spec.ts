import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { GambarBlok } from '@/components/isi/GambarBlok'
import { paragrafLexical } from '@/lib/lexical'
import { ambilArtikel } from '@/modules/konten/data'
import type { BlokGambar } from '@/payload-types'

import { buatGambar, dataArtikelTerbit, siapkanRelasiArtikel } from './fixtures'
import { getTestPayload, unik } from './helpers'

type Fields = Record<string, unknown>

/** Isi artikel: paragraf lalu satu blok Gambar dengan `fields`. */
function isiDenganGambar(fields: Fields) {
  const isi = paragrafLexical(['Paragraf pembuka sebelum gambar.'])
  isi.root.children.push({ type: 'block', version: 2, format: '', fields: { id: unik('blok').slice(-24), blockName: '', blockType: 'gambar', ...fields } } as never)
  return isi
}

function blokPertama(isi: unknown): BlokGambar | undefined {
  const anak = (isi as { root: { children: { type: string; fields?: BlokGambar }[] } }).root.children
  return anak.find((n) => n.type === 'block' && n.fields?.blockType === 'gambar')?.fields
}

describe('blok Gambar di isi artikel (spesifikasi §30)', () => {
  it('tersimpan dan terbit; halaman artikel memuat media blok dan merendernya dengan putar, potong, keterangan, dan alt artikel', async () => {
    const payload = await getTestPayload()
    const relasi = await siapkanRelasiArtikel(payload)
    const gambar = await buatGambar(payload, 1600, 1200)
    const artikel = await payload.create({
      collection: 'artikel',
      data: {
        ...dataArtikelTerbit(relasi),
        isi: isiDenganGambar({
          gambar: gambar.id,
          putar: 90,
          potong: { x: 0, y: 0.25, lebar: 1, tinggi: 0.5 },
          ukuran: 'sedang',
          posisi: 'kanan',
          keterangan: 'Contoh slip gaji',
          alt: 'Slip gaji dengan potongan BPJS',
        }),
      },
    })
    const data = await ambilArtikel(payload, artikel.slug as string, { glosarium: false })
    const blok = blokPertama(data?.isi)
    expect(blok?.gambar).toMatchObject({ id: gambar.id, publicId: expect.any(String), width: 1600, height: 1200 })
    const html = decodeURIComponent(renderToStaticMarkup(h(GambarBlok, { blok: blok as BlokGambar, cloudName: 'demo' })))
    // Diputar: 1200 x 1600; potong setengah tinggi dari 25%: 1200 x 800.
    expect(html).toContain('/a_90/c_crop,g_north_west,x_0,y_400,w_1200,h_800/')
    expect(html).toMatch(/width="1200" height="800"/)
    expect(html).toContain('alt="Slip gaji dengan potongan BPJS"')
    expect(html).toContain('Contoh slip gaji')
    expect(html).toContain('data-posisi="kanan"')
  })

  it('menolak blok tanpa gambar, putaran selain 0/90/180/270, dan potongan yang melewati tepi', async () => {
    const payload = await getTestPayload()
    const relasi = await siapkanRelasiArtikel(payload)
    const simpan = (fields: Fields) =>
      payload.create({ collection: 'artikel', data: { ...dataArtikelTerbit(relasi), isi: isiDenganGambar(fields) } })
    // Pesan per field ada di `data.errors` ValidationError Payload (pesan utamanya hanya daftar field).
    const galat = (fields: Fields) =>
      simpan(fields).then(
        () => 'tersimpan',
        (e: { data?: { errors?: { message?: string }[] } }) => JSON.stringify(e.data?.errors ?? e),
      )
    expect(await galat({ ukuran: 'penuh', posisi: 'tengah' })).not.toBe('tersimpan')
    expect(await galat({ gambar: relasi.gambar.id, putar: 45 })).toMatch(/Putaran gambar/)
    expect(await galat({ gambar: relasi.gambar.id, potong: { x: 0.5, y: 0, lebar: 0.6, tinggi: 1 } })).toMatch(/melewati tepi/)
    expect(await galat({ gambar: relasi.gambar.id, potong: { x: 0.1, y: 0.1, lebar: 0.5, tinggi: 0.5 } })).toBe('tersimpan')
  })
})

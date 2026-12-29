import { describe, expect, it } from 'vitest'

import { cloudNameDari, isiTerisi, kebutuhanPratinjau, poinIntinya } from '@/modules/editor/pratinjau'

const isi = {
  root: {
    type: 'root',
    children: [
      { type: 'paragraph', children: [{ type: 'text', text: 'Pembuka' }] },
      { type: 'upload', relationTo: 'media', value: 3 },
      { type: 'block', fields: { blockType: 'gambar', gambar: 4 } },
      { type: 'block', fields: { blockType: 'gambar', gambar: { id: 5, url: 'x' } } },
      { type: 'block', fields: { blockType: 'embedTool', tool: 7 } },
      { type: 'block', fields: { blockType: 'embedVideo', video: '9' } },
      { type: 'block', fields: { blockType: 'callout', isi: 'catatan' } },
      { type: 'list', children: [{ type: 'listitem', children: [{ type: 'upload', relationTo: 'media', value: 3 }] }] },
      {
        type: 'paragraph',
        children: [
          { type: 'link', fields: { linkType: 'internal', doc: { relationTo: 'artikel', value: 21 } }, children: [{ type: 'text', text: 'baca' }] },
          { type: 'link', fields: { linkType: 'custom', url: 'https://contoh.id' }, children: [] },
          { type: 'link', fields: { linkType: 'internal', doc: { relationTo: 'pengguna', value: 2 } }, children: [] },
        ],
      },
    ],
  },
}

describe('pratinjau editor artikel', () => {
  it('mengumpulkan ID media, kalkulator, dan video yang belum dimuat, tanpa ganda, termasuk gambar utama', () => {
    expect(kebutuhanPratinjau(isi, 11)).toEqual({ media: [11, 3, 4], tools: [7], video: [9], artikel: [21], pilar: [], halaman: [], penulis: [] })
    expect(kebutuhanPratinjau(null)).toEqual({ media: [], tools: [], video: [], artikel: [], pilar: [], halaman: [], penulis: [] })
  })

  it('mengganti ID dengan dokumen yang sudah dimuat pada salinan; yang belum dimuat dibiarkan; isi asli tidak berubah', () => {
    const asli = JSON.stringify(isi)
    const hasil = isiTerisi(isi, { media: { 3: { id: 3, alt: 'tiga' } }, tools: { 7: { id: 7, judul: 'Gaji' } }, artikel: { 21: { id: 21, slug: 'x' } } }) as typeof isi
    const anak = hasil.root.children as { value?: unknown; fields?: Record<string, unknown>; children?: { children?: { value?: unknown }[] }[] }[]
    expect(anak[1].value).toEqual({ id: 3, alt: 'tiga' })
    expect(anak[2].fields?.gambar).toBe(4)
    expect(anak[4].fields?.tool).toEqual({ id: 7, judul: 'Gaji' })
    expect(anak[5].fields?.video).toBe('9')
    expect(anak[7].children?.[0].children?.[0].value).toEqual({ id: 3, alt: 'tiga' })
    const tautan = (anak[8].children?.[0] as unknown as { fields: { doc: { relationTo: string; value: unknown } } }).fields.doc
    expect(tautan).toEqual({ relationTo: 'artikel', value: { id: 21, slug: 'x' } })
    expect(JSON.stringify(isi)).toBe(asli)
  })

  it('nama cloud dari URL Cloudinary dan poin Intinya dari state form', () => {
    expect(cloudNameDari('https://res.cloudinary.com/demo/image/upload/f_auto,q_auto/a')).toBe('demo')
    expect(cloudNameDari('/api/media/file/a.png')).toBeNull()
    expect(poinIntinya({ intinya: { value: 3 }, 'intinya.1.poin': { value: ' Kedua ' }, 'intinya.0.poin': { value: 'Pertama' }, 'intinya.2.poin': { value: '' }, judul: { value: 'x' } })).toEqual(['Pertama', 'Kedua'])
  })
})

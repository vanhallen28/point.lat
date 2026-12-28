import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { BlokGambar } from '@/blocks/artikel'
import { GambarBlok, lebarGambar } from '@/components/isi/GambarBlok'
import {
  geserPotong,
  masalahPotong,
  potongRasio,
  potonganBerlaku,
  putarLagi,
  teksPotong,
  transformasiEdit,
  ubahUkuranPotong,
} from '@/modules/media/edit'
import { propsGambar } from '@/modules/media/props'
import { bangunUrl, lebarkan } from '@/modules/media/url'
import { gambarIsi, idGambarIsi, isiDenganMedia } from '@/modules/seo/lexical'
import type { BlokGambar as TipeBlokGambar, Media } from '@/payload-types'

const ASLI = { width: 2000, height: 1000 }

describe('putar dan potong (edit.ts)', () => {
  it('tanpa edit: tanpa segmen, ukuran asli', () => {
    expect(transformasiEdit(null, ASLI)).toEqual({ segmen: null, ukuran: ASLI })
    expect(transformasiEdit({ putar: 0, potong: { x: null, y: null, lebar: null, tinggi: null } }, ASLI)).toEqual({ segmen: null, ukuran: ASLI })
  })

  it('putar 90: sisi bertukar; potongan relatif menjadi piksel dalam gambar yang sudah diputar', () => {
    expect(transformasiEdit({ putar: 90 }, ASLI)).toEqual({ segmen: 'a_90', ukuran: { width: 1000, height: 2000 } })
    expect(transformasiEdit({ putar: 90, potong: { x: 0.1, y: 0.25, lebar: 0.8, tinggi: 0.5 } }, ASLI)).toEqual({
      segmen: 'a_90/c_crop,g_north_west,x_100,y_500,w_800,h_1000',
      ukuran: { width: 800, height: 1000 },
    })
    expect(transformasiEdit({ putar: 180, potong: { x: 0, y: 0, lebar: 0.5, tinggi: 1 } }, ASLI).segmen).toBe(
      'a_180/c_crop,g_north_west,x_0,y_0,w_1000,h_1000',
    )
  })

  it('potongan seluruh gambar atau tidak sah tidak dipakai; putaran di luar 0/90/180/270 diabaikan', () => {
    expect(transformasiEdit({ potong: { x: 0, y: 0, lebar: 1, tinggi: 1 } }, ASLI).segmen).toBeNull()
    expect(transformasiEdit({ potong: { x: 0.6, y: 0, lebar: 0.6, tinggi: 1 } }, ASLI).segmen).toBeNull()
    expect(transformasiEdit({ putar: 45 }, ASLI).segmen).toBeNull()
    expect(potonganBerlaku({ x: 0.1, y: 0.1, lebar: 0.5, tinggi: null })).toBeNull()
  })

  it('pesan validasi potongan', () => {
    expect(masalahPotong(null)).toBeNull()
    expect(masalahPotong({ x: 0.1, y: 0.1, lebar: 0.5, tinggi: 0.5 })).toBeNull()
    expect(masalahPotong({ x: 0.1, y: null, lebar: 0.5, tinggi: 0.5 })).toMatch(/tidak lengkap/)
    expect(masalahPotong({ x: 0.6, y: 0, lebar: 0.6, tinggi: 0.5 })).toMatch(/melewati tepi/)
    expect(masalahPotong({ x: -0.1, y: 0, lebar: 0.5, tinggi: 0.5 })).toMatch(/di luar/)
    expect(masalahPotong({ x: 0, y: 0, lebar: 0.01, tinggi: 0.5 })).toMatch(/terlalu kecil/)
  })

  it('rasio, geser, ubah ukuran, putar berurutan, dan teks ringkas', () => {
    expect(potongRasio(1, ASLI)).toEqual({ x: 0.25, y: 0, lebar: 0.5, tinggi: 1 })
    expect(potongRasio(4 / 1, ASLI)).toEqual({ x: 0, y: 0.25, lebar: 1, tinggi: 0.5 })
    expect(potongRasio(null, ASLI)).toEqual({ x: 0, y: 0, lebar: 1, tinggi: 1 })
    expect(geserPotong({ x: 0.5, y: 0.5, lebar: 0.4, tinggi: 0.4 }, 0.5, -1)).toEqual({ x: 0.6, y: 0, lebar: 0.4, tinggi: 0.4 })
    // Rasio 1:1 di gambar 2:1: tinggi relatif = lebar relatif x 2.
    expect(ubahUkuranPotong({ x: 0, y: 0, lebar: 0.2, tinggi: 0.4 }, 0.1, 0, { rasio: 1, ukuran: ASLI })).toEqual({ x: 0, y: 0, lebar: 0.3, tinggi: 0.6 })
    expect(ubahUkuranPotong({ x: 0, y: 0, lebar: 0.4, tinggi: 0.8 }, 0.2, 0, { rasio: 1, ukuran: ASLI })).toEqual({ x: 0, y: 0, lebar: 0.5, tinggi: 1 })
    expect([putarLagi(0, 1), putarLagi(270, 1), putarLagi(0, -1), putarLagi(null, -1)]).toEqual([90, 0, 270, 270])
    expect(teksPotong({ x: 0.1, y: 0.2, lebar: 0.5, tinggi: 0.6 })).toBe('Potongan 50% x 60% dari gambar, mulai 10% dari kiri dan 20% dari atas.')
  })
})

describe('URL dan props gambar dengan edit', () => {
  it('segmen edit sebelum pengiriman, dan srcset tetap mengganti lebar saja', () => {
    const src = bangunUrl('demo', 'point/gambar/a', 'asli', { lebar: 1440, awal: 'a_90/c_crop,g_north_west,x_1,y_2,w_3,h_4' })
    expect(src).toBe('https://res.cloudinary.com/demo/image/upload/a_90/c_crop,g_north_west,x_1,y_2,w_3,h_4/c_limit,w_1440,f_auto,q_auto/point/gambar/a')
    expect(lebarkan(src, 640)).toBe('https://res.cloudinary.com/demo/image/upload/a_90/c_crop,g_north_west,x_1,y_2,w_3,h_4/c_limit,w_640,f_auto,q_auto/point/gambar/a')
  })

  it('ukuran hasil potongan menjadi width/height (tanpa CLS), dibatasi lebar', () => {
    const media = { publicId: 'point/gambar/a', jenis: 'gambar' as const, alt: 'Grafik', ...{ width: 4000, height: 3000 } }
    const props = propsGambar(media, 'asli', { cloudName: 'demo', lebar: 1440, edit: { putar: 90, potong: { x: 0, y: 0, lebar: 1, tinggi: 0.5 } } })
    // Diputar: 3000 x 4000; dipotong setengah tinggi: 3000 x 2000; dibatasi 1440: 1440 x 960.
    expect(props).toMatchObject({ width: 1440, height: 960, alt: 'Grafik' })
    expect(props?.src).toContain('/a_90/c_crop,g_north_west,x_0,y_0,w_3000,h_2000/c_limit,w_1440,')
  })
})

const media = (lain: Partial<Media> = {}): Media =>
  ({ id: 7, alt: 'Alt media', caption: 'Keterangan media', kredit: 'Foto: Redaksi', publicId: 'point/gambar/b', jenis: 'gambar', width: 2400, height: 1600, ...lain }) as Media

const blok = (lain: Partial<TipeBlokGambar> = {}): TipeBlokGambar =>
  ({ blockType: 'gambar', gambar: media(), putar: 0, potong: {}, ukuran: 'penuh', posisi: 'tengah', ...lain }) as TipeBlokGambar

describe('GambarBlok di isi artikel', () => {
  it('keterangan dan alt khusus artikel menimpa data media; kredit media tetap; ukuran dan posisi lewat data-*', () => {
    const html = renderToStaticMarkup(
      h(GambarBlok, { blok: blok({ alt: ' Alt artikel ', keterangan: 'Keterangan artikel', ukuran: 'kecil', posisi: 'kanan', putar: 270 }), cloudName: 'demo' }),
    )
    expect(html).toContain('data-ukuran="kecil"')
    expect(html).toContain('data-posisi="kanan"')
    expect(html).toContain('alt="Alt artikel"')
    expect(html).toContain('Keterangan artikel · Foto: Redaksi')
    expect(html).not.toContain('Keterangan media')
    expect(html).toContain('a_270')
    expect(html).toMatch(/width="1440" height="2160"/)
    expect(html).toContain('(min-width: 64rem) 252px')
  })

  it('tanpa isian khusus memakai data media; video atau media belum lengkap tidak dirender', () => {
    const html = renderToStaticMarkup(h(GambarBlok, { blok: blok(), cloudName: 'demo' }))
    expect(html).toContain('alt="Alt media"')
    expect(html).toContain('Keterangan media · Foto: Redaksi')
    expect(renderToStaticMarkup(h(GambarBlok, { blok: blok({ gambar: media({ jenis: 'video' }) }), cloudName: 'demo' }))).toBe('')
    expect(renderToStaticMarkup(h(GambarBlok, { blok: blok({ gambar: 7 }), cloudName: 'demo' }))).toBe('')
  })

  it('lebar relatif kolom per ukuran dan posisi', () => {
    expect([lebarGambar('penuh', 'tengah'), lebarGambar('sedang', 'tengah'), lebarGambar('kecil', 'tengah')]).toEqual([1, 0.75, 0.5])
    expect([lebarGambar('penuh', 'kiri'), lebarGambar('sedang', 'kanan'), lebarGambar('kecil', 'kiri')]).toEqual([0.5, 0.5, 0.35])
  })

  it('blok Gambar: media wajib, validasi putar dan potong dari aturan edit', () => {
    const nama = BlokGambar.fields.flatMap((f) => ('name' in f ? [f.name] : 'fields' in f ? f.fields.map((g) => ('name' in g ? g.name : '')) : []))
    expect(nama).toEqual(['gambar', 'editorGambar', 'putar', 'potong', 'ukuran', 'posisi', 'keterangan', 'alt'])
  })
})

describe('panel SEO membaca blok Gambar', () => {
  const isi = (...nodes: unknown[]) => ({ root: { children: nodes } })
  const node = (fields: Record<string, unknown>) => ({ type: 'block', fields: { blockType: 'gambar', ...fields } })

  it('alt khusus artikel dipakai; lebar setelah putar dan potong; ID yang belum di-populate dimuat', () => {
    const data = isi(
      node({ gambar: media(), alt: '', putar: 90, potong: { x: 0, y: 0, lebar: 0.5, tinggi: 1 } }),
      node({ gambar: 8, alt: 'Alt sendiri' }),
      node({ gambar: 9 }),
      { type: 'block', fields: { blockType: 'callout', isi: 'x' } },
    )
    expect(gambarIsi(data)).toEqual([{ id: 7, alt: 'Alt media', width: 800 }, { id: 8, alt: 'Alt sendiri' }, { id: 9 }])
    expect(idGambarIsi(data)).toEqual([9])
    const terisi = isiDenganMedia(data, { 9: { id: 9, alt: '', width: 1300 } })
    expect(gambarIsi(terisi)[2]).toEqual({ id: 9, alt: '', width: 1300 })
  })
})

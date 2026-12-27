import { describe, expect, it } from 'vitest'

import { susunBeranda, type SumberBeranda } from '@/modules/konten/beranda'
import { susunFooter, susunHeader } from '@/modules/konten/tampilan'
import type { KartuArtikel } from '@/modules/konten/tipe'
import { asalPermintaan, bagianPratinjau, pratinjauLangsung, urlPratinjau } from '@/modules/pratinjau/config'
import { jalurBaris, jalurForm, nilaiDariData, nilaiSuntingSah, rapikanNilaiSunting, uraiJalur } from '@/modules/pratinjau/jalur'
import { RESERVED_SLUGS } from '@/lib/slug'
import type { Artikel, Beranda, Pilar } from '@/payload-types'

type Blok = NonNullable<Beranda['tataLetak']>[number]

const header = (isi: Record<string, string>) => ({ get: (nama: string) => isi[nama] ?? null })

describe('jalur sunting', () => {
  it('membangun dan mengurai jalur baris dengan id', () => {
    expect(jalurBaris('tataLetak', '66f1c2', 'judul')).toBe('tataLetak[66f1c2].judul')
    expect(jalurBaris('menu', null, 'label')).toBeUndefined()
    expect(uraiJalur('tataLetak[66f1c2].judul')).toEqual([{ nama: 'tataLetak', id: '66f1c2' }, { nama: 'judul' }])
    expect(uraiJalur('persetujuan.isi')).toEqual([{ nama: 'persetujuan' }, { nama: 'isi' }])
    for (const salah of ['', 'a..b', 'menu[].label', 'menu[x y].label', '__proto__.x', 'a.constructor[1]x', 42, null]) {
      expect(uraiJalur(salah), String(salah)).toBeNull()
    }
  })

  it('mencari path form Payload lewat id baris, termasuk setelah baris diurutkan ulang', () => {
    const form: Record<string, unknown> = {
      'tataLetak.0.id': 'aaa',
      'tataLetak.0.judul': 'Satu',
      'tataLetak.1.id': 'bbb',
      'tataLetak.1.judul': 'Dua',
      'tombolTools.label': 'Tools',
    }
    const nilai = (path: string) => form[path]
    expect(jalurForm('tataLetak[bbb].judul', nilai)).toBe('tataLetak.1.judul')
    expect(jalurForm('tombolTools.label', nilai)).toBe('tombolTools.label')
    expect(jalurForm('tataLetak[zzz].judul', nilai)).toBeNull()
    expect(jalurForm('tataLetak[aaa', nilai)).toBeNull()
  })

  it('membaca nilai jalur dari data Live Preview yang bertingkat', () => {
    const data = { tataLetak: [{ id: 'aaa', judul: 'Satu' }, { id: 'bbb', judul: 'Dua' }], tombolTools: { label: 'Kalkulator' }, teksHakCipta: '© point.' }
    expect(nilaiDariData('tataLetak[bbb].judul', data)).toBe('Dua')
    expect(nilaiDariData('tombolTools.label', data)).toBe('Kalkulator')
    expect(nilaiDariData('teksHakCipta', data)).toBe('© point.')
    expect(nilaiDariData('tataLetak[ccc].judul', data)).toBeUndefined()
    expect(nilaiDariData('tombolTools.label.x', data)).toBeUndefined()
  })

  it('nilai sunting: teks untuk field teks, id artikel untuk Artikel hero', () => {
    expect(nilaiSuntingSah('tataLetak[m].judul', '  Pilihan redaksi ')).toBe('Pilihan redaksi')
    expect(nilaiSuntingSah('tataLetak[m].judul', 12)).toBeNull()
    expect(nilaiSuntingSah('tataLetak[m].judul', '   ')).toBeNull()
    expect(nilaiSuntingSah('tataLetak[m].artikelUtama', 12)).toBe(12)
    for (const salah of ['12', 0, -3, 1.5, null]) expect(nilaiSuntingSah('tataLetak[m].artikelUtama', salah), String(salah)).toBeNull()
    expect(nilaiSuntingSah('jalur salah', 'x')).toBeNull()
  })

  it('merapikan ketikan menjadi satu baris', () => {
    expect(rapikanNilaiSunting('  Intinya\n  dulu.  ')).toBe('Intinya dulu.')
    expect(rapikanNilaiSunting('a'.repeat(3000))).toHaveLength(2000)
  })
})

describe('URL pratinjau', () => {
  it('satu asal dengan permintaan admin', () => {
    expect(asalPermintaan(header({ host: 'point.lat' }))).toBe('https://point.lat')
    expect(asalPermintaan(header({ 'x-forwarded-host': 'point-lat.vercel.app', 'x-forwarded-proto': 'https', host: 'internal' }))).toBe('https://point-lat.vercel.app')
    expect(asalPermintaan(header({ host: 'localhost:3000' }))).toBe('http://localhost:3000')
    expect(asalPermintaan(header({ host: 'evil.com/<script>' }))).toBeNull()
    expect(asalPermintaan(header({}))).toBeNull()
    expect(urlPratinjau('beranda', header({ host: 'point.lat' }))).toBe('https://point.lat/pratinjau/beranda')
  })

  it('hanya lima bagian Tampilan, dan slug pratinjau dicadangkan', () => {
    expect(bagianPratinjau('footer')).toBe('footer')
    expect(bagianPratinjau('artikel')).toBeNull()
    expect(RESERVED_SLUGS.has('pratinjau')).toBe(true)
    const config = pratinjauLangsung('header')
    expect(config.breakpoints?.map((b) => b.name)).toEqual(['hp', 'tablet', 'laptop'])
  })
})

describe('opsi sunting di susunan tampilan', () => {
  const waktu = { createdAt: '2026-11-01T00:00:00.000Z', updatedAt: '2026-11-02T00:00:00.000Z' }
  const pilar: Pilar = { id: 1, nama: 'Uang & Karier', slug: 'uang-karier', warna: 'hijau', deskripsi: 'Uang.', ...waktu }
  const kartu = (id: number): KartuArtikel => ({ id, judul: `A ${id}`, href: `/a-${id}`, tipe: 'panduan', pilar: null, intinya: null, gambar: null, terbit: null, penulis: null })
  const sumber: SumberBeranda = {
    terbaru: [1, 2, 3].map(kartu),
    populer: [],
    video: [],
    tools: [],
    toolsPilar: [{ id: 9, nama: 'Gaji Bersih', href: '/tools/gaji-bersih', ringkasan: 'Hitung.', pilar: { nama: 'Uang', slug: 'uang', href: '/uang', warna: 'hijau', disclaimer: null } }],
    newsletter: { judul: 'Intinya, tiap Senin.', teks: 'Lima tulisan.', cara: 'form' },
  }
  const tataLetak = [
    { blockType: 'heroBeranda', id: 'h', judul: 'Intinya dulu.', subjudul: 'Uang dan karier.' },
    {
      blockType: 'mozaikPilihan',
      id: 'm',
      artikel: [{ id: 5, judul: 'A 5', slug: 'a-5', tipe: 'panduan', pilar, _status: 'published', ...waktu } as Artikel],
    },
    { blockType: 'palingDibaca', id: 'p', judul: 'Paling dicari pekan ini', jumlah: 2 },
    { blockType: 'stripTools', id: 't', judul: 'Hitung sendiri', teks: 'Gratis.' },
    { blockType: 'newsletterBlok', id: 'n', judul: null, teks: null },
  ] satisfies Blok[]

  it('tanpa opsi: tidak ada jalur sunting (data publik dan HTML tidak berubah)', () => {
    expect(susunBeranda(tataLetak, sumber).every((b) => b.sunting === undefined)).toBe(true)
    expect(susunHeader({ menu: [], tombolTools: {} }).tools.sunting).toBeUndefined()
    expect(susunFooter({ tautan: [{ id: 'f1', label: 'Tentang', url: '/tentang' }] }).sunting).toBeUndefined()
  })

  it('beranda: teks dari isian blok membawa jalurnya; judul cadangan "Tulisan terbaru" tidak', () => {
    const bagian = susunBeranda(tataLetak, sumber, { sunting: true })
    expect(bagian.map((b) => [b.jenis, b.sunting])).toEqual([
      ['hero', { judul: 'tataLetak[h].judul', subjudul: 'tataLetak[h].subjudul' }],
      ['mozaik', { judul: 'tataLetak[m].judul', artikelUtama: 'tataLetak[m].artikelUtama' }],
      ['terbaru', undefined],
      ['tools', { judul: 'tataLetak[t].judul', teks: 'tataLetak[t].teks' }],
      ['newsletter', { judul: 'tataLetak[n].judul', teks: 'tataLetak[n].teks' }],
    ])
    const populer = susunBeranda(tataLetak, { ...sumber, populer: [1, 2].map(kartu) }, { sunting: true })
    expect(populer[2].sunting).toEqual({ judul: 'tataLetak[p].judul' })
  })

  it('header dan footer: label menu, tombol Tools, tautan Tentang, dan hak cipta', () => {
    const data = susunHeader(
      {
        menu: [
          { id: 'm1', label: 'Uang', jenis: 'pilar', pilar },
          { id: 'm2', label: 'Kosong', jenis: 'pilar', pilar: { ...pilar, id: 2, slug: 'kosong' } },
          { id: 'm3', label: 'Kontak', jenis: 'tautan', url: '/kontak' },
        ],
        tombolTools: { label: 'Tools', url: '/tools' },
      },
      { pilarTerisi: new Set(['uang-karier']), sunting: true },
    )
    expect(data.menu.map((m) => m.sunting)).toEqual(['menu[m1].label', 'menu[m3].label'])
    expect(data.tools.sunting).toBe('tombolTools.label')
    const footer = susunFooter({ tautan: [{ id: 'f1', label: 'Tentang', url: '/tentang' }], teksHakCipta: null }, { sunting: true })
    expect(footer.tautan[0].sunting).toBe('tautan[f1].label')
    expect(footer.sunting).toEqual({ hakCipta: 'teksHakCipta' })
  })
})

import { sql } from '@payloadcms/db-postgres'
import type { Payload, PayloadRequest } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { ambilIklan, pilihSlot } from '@/modules/iklan'
import { kodeIklan } from '@/modules/iklan/aturan'
import { endpointCatatIklan, lupakanPengaturanCatat } from '@/modules/iklan/endpoint'
import { ambilLaporan, catatIklan } from '@/modules/iklan/laporan'

import { buatGambar } from './fixtures'
import { getTestPayload, pesanGalat } from './helpers'

const BAWAAN = {
  utama: true,
  aktif: false,
  idPenerbit: '',
  slot: [],
  google: { ga4: '', gtm: '', ads: '' },
  meta: { pixel: '' },
  kodeKhusus: [],
  bannerSponsor: [],
  verifikasi: { google: '', bing: '', meta: '', pinterest: '', yandex: '' },
  persetujuan: { judul: '', isi: '' },
  konversi: { daftarNewsletter: { aktif: false }, kirimKontak: { aktif: false }, pakaiKalkulator: { aktif: false }, klikSponsor: { aktif: false } },
}

/** Kebijakan Privasi terbit selama tes (pixel hanya dimuat bila terbit), lalu dikembalikan. */
async function terbitkanKebijakan(payload: Payload) {
  const { docs } = await payload.find({ collection: 'halaman', where: { slug: { equals: 'kebijakan-privasi' } }, draft: true, depth: 0, limit: 1 })
  if (!docs[0]) {
    const baru = await payload.create({ collection: 'halaman', data: { judul: 'Kebijakan Privasi', slug: 'kebijakan-privasi', _status: 'published' } })
    return () => payload.delete({ collection: 'halaman', id: baru.id })
  }
  const utama = await payload.findByID({ collection: 'halaman', id: docs[0].id, depth: 0 })
  await payload.update({ collection: 'halaman', id: docs[0].id, data: { _status: 'published' } })
  return () => payload.update({ collection: 'halaman', id: docs[0].id, data: { _status: utama._status ?? 'draft' } })
}

/** Tanggal uji di masa lalu yang tidak dipakai tes lain. */
const HARI = new Date('2025-03-10T03:00:00.000Z')

describe('panel Iklan & Ads', () => {
  let pulihkan: () => Promise<unknown>

  beforeAll(async () => {
    pulihkan = await terbitkanKebijakan(await getTestPayload())
  })

  afterAll(async () => {
    const payload = await getTestPayload()
    await payload.updateGlobal({ slug: 'iklan', data: BAWAAN })
    await pulihkan()
  })

  it('validasi ID pixel, tautan banner, dan kode verifikasi', async () => {
    const payload = await getTestPayload()
    expect(await pesanGalat(payload.updateGlobal({ slug: 'iklan', data: { google: { ga4: 'UA-1234-1' } } }))).toMatch(/google\.ga4: Format ID Google Analytics/)
    expect(
      await pesanGalat(
        payload.updateGlobal({
          slug: 'iklan',
          data: { bannerSponsor: [{ nama: 'A', gambar: (await buatGambar(payload, 672, 560)).id, tautan: 'http://contoh.com', posisi: 'rubrik', ukuran: 'persegi' }] },
        }),
      ),
    ).toMatch(/bannerSponsor\.0\.tautan: Tautan harus diawali https/)
    expect(await pesanGalat(payload.updateGlobal({ slug: 'iklan', data: { verifikasi: { google: '<script>' } } }))).toMatch(/verifikasi\.google/)
  })

  it('pixel, Kode khusus, banner sponsor, dan verifikasi tersimpan lalu dibaca situs; Kode khusus tertutup untuk API publik', async () => {
    const payload = await getTestPayload()
    const gambar = await buatGambar(payload, 672, 560)
    await payload.updateGlobal({
      slug: 'iklan',
      data: {
        ...BAWAAN,
        google: { ga4: 'g-abc1234', gtm: '', ads: 'AW-123456789' },
        meta: { pixel: '123456789012345' },
        kodeKhusus: [{ nama: 'Widget chat', aktif: true, posisi: 'bodyAkhir', jenis: 'wajib', kode: '<script>window.chat=1</script>' }],
        bannerSponsor: [{ nama: 'Toko Contoh', aktif: true, gambar: gambar.id, tautan: 'https://contoh.com/promo', posisi: 'rubrik', ukuran: 'persegi' }],
        verifikasi: { ...BAWAAN.verifikasi, meta: '<meta name="facebook-domain-verification" content="abcdef123456" />' },
        konversi: { ...BAWAAN.konversi, kirimKontak: { aktif: true } },
      },
    })
    const p = await ambilIklan(payload)
    expect(p.pelacak).toEqual({ ga4: 'G-ABC1234', googleAds: 'AW-123456789', meta: '123456789012345' })
    expect(kodeIklan(p).map((k) => k.nama)).toEqual(['Google Analytics', 'Google Ads', 'Meta Pixel', 'Widget chat'])
    expect(p.verifikasi?.meta).toBe('abcdef123456')
    expect(p.konversi?.['kirim-kontak']?.aktif).toBe(true)
    // Klien media palsu di tes: cloud name ada, jadi gambar banner tersusun.
    const slot = pilihSlot(p, 'rubrik')
    expect(slot).toMatchObject({ jenis: 'sponsor', nama: 'Toko Contoh', tautan: 'https://contoh.com/promo', lebar: 300, tinggi: 250 })
    const publik = await payload.findGlobal({ slug: 'iklan', overrideAccess: false })
    expect(publik.kodeKhusus ?? []).toEqual([])
    expect(publik.meta?.pixel).toBe('123456789012345')
  })

  it('saklar utama mati: tanpa kode, banner, dan slot; verifikasi tetap', async () => {
    const payload = await getTestPayload()
    await payload.updateGlobal({ slug: 'iklan', data: { utama: false } })
    const p = await ambilIklan(payload)
    expect(kodeIklan(p)).toEqual([])
    expect(pilihSlot(p, 'rubrik')).toBeNull()
    expect(p.verifikasi?.meta).toBe('abcdef123456')
    await payload.updateGlobal({ slug: 'iklan', data: { utama: true } })
  })

  it('beacon: tayangan dan klik banner aktif serta konversi aktif dihitung; yang lain diabaikan; selalu 204', async () => {
    const payload = await getTestPayload()
    lupakanPengaturanCatat()
    const p = await ambilIklan(payload)
    const idBanner = p.sponsor![0].id
    const kirim = (body: unknown, headers: Record<string, string> = {}) =>
      endpointCatatIklan.handler({
        payload,
        headers: new Headers({ 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) Chrome/130.0', 'sec-fetch-site': 'same-origin', ...headers }),
        text: async () => JSON.stringify(body),
      } as unknown as PayloadRequest)
    const hitung = async (jenis: string, kunci: string) => {
      const { rows } = await payload.db.drizzle.execute(
        sql`select coalesce(sum(jumlah), 0) as n from iklan_harian where jenis = ${jenis} and kunci = ${kunci} and tanggal >= '2026-01-01'`,
      )
      return Number(rows[0].n)
    }
    const awal = { tayang: await hitung('tayang', idBanner), konversi: await hitung('konversi', 'kirim-kontak') }
    expect((await kirim({ j: 'tayang', k: idBanner })).status).toBe(204)
    await kirim({ j: 'klik', k: idBanner })
    await kirim({ j: 'konversi', k: 'kirim-kontak' })
    await kirim({ j: 'konversi', k: 'daftar-newsletter' })
    await kirim({ j: 'tayang', k: 'bukan-banner' })
    await kirim({ j: 'tayang', k: idBanner }, { 'sec-fetch-site': 'cross-site' })
    await kirim({ j: 'tayang', k: idBanner }, { 'user-agent': 'Googlebot/2.1' })
    await kirim({ j: 'tayang', k: idBanner }, { cookie: 'payload-token=abc' })
    expect(await hitung('tayang', idBanner)).toBe(awal.tayang + 1)
    expect(await hitung('konversi', 'kirim-kontak')).toBe(awal.konversi + 1)
    expect(await hitung('konversi', 'daftar-newsletter')).toBe(0)
  })

  it('laporan: total periode, banner, peristiwa, dan perbandingan dengan periode sebelumnya', async () => {
    const payload = await getTestPayload()
    await payload.db.drizzle.execute(sql`delete from iklan_harian where tanggal like '2025-0%'`)
    const p = await ambilIklan(payload)
    const id = p.sponsor![0].id
    for (let i = 0; i < 4; i++) await catatIklan(payload, { jenis: 'tayang', kunci: id, nama: 'Toko Contoh', sekarang: HARI })
    await catatIklan(payload, { jenis: 'klik', kunci: id, nama: 'Toko Contoh', sekarang: HARI })
    await catatIklan(payload, { jenis: 'konversi', kunci: 'kirim-kontak', nama: 'Kirim form kontak', sekarang: HARI })
    // Periode sebelumnya (7 hari lebih awal) dan banner yang sudah dihapus dari panel.
    await catatIklan(payload, { jenis: 'konversi', kunci: 'kirim-kontak', nama: 'Kirim form kontak', sekarang: new Date('2025-03-02T03:00:00.000Z') })
    await catatIklan(payload, { jenis: 'tayang', kunci: 'banner-lama', nama: 'Sponsor Lama', sekarang: HARI })
    const data = await ambilLaporan(payload, p, 7, HARI)
    expect(data.dari).toBe('2025-03-04')
    expect(data.sampai).toBe('2025-03-10')
    expect(data.total).toEqual({ tayang: 5, klik: 1, konversi: 1, ctr: 0.2 })
    expect(data.sebelumnya.konversi).toBe(1)
    expect(data.banner.find((b) => b.id === id)).toMatchObject({ nama: 'Toko Contoh', tayang: 4, klik: 1, ctr: 0.25, status: 'tayang' })
    expect(data.banner.find((b) => b.id === 'banner-lama')).toMatchObject({ nama: 'Sponsor Lama', status: 'dihapus' })
    expect(data.konversi.find((k) => k.kunci === 'kirim-kontak')).toMatchObject({ jumlah: 1, sebelumnya: 1, aktif: true })
    expect(data.harian).toHaveLength(7)
    expect(data.harian.at(-1)).toEqual({ tanggal: '2025-03-10', konversi: 1, klik: 1, tayang: 5 })
    expect(data.layanan.map((l) => l.nama)).toEqual(['Google Analytics', 'Google Ads', 'Meta Pixel'])
  })
})

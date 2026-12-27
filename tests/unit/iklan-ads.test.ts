import { readFileSync } from 'node:fs'
import vm from 'node:vm'

import { describe, expect, it, vi } from 'vitest'

import { kodeIklan, pilihSlot, teksBanner } from '@/modules/iklan/aturan'
import {
  dataKonversi,
  ID_FORM_KALKULATOR,
  rapikanEvent,
  skripKonversi,
  validasiEventX,
  validasiLabelAds,
  validasiNamaEvent,
} from '@/modules/iklan/konversi'
import { bacaKirimanIklan, daftarHari, mundur, namaHitungan, rasioKlik } from '@/modules/iklan/laporan'
import { idSah, KUKI_PLATFORM, rapikanId, susunPelacak, validasiIdPlatform } from '@/modules/iklan/pelacak'
import { dalamMasaTayang, pilihSponsor, statusSponsor, validasiMasaSponsor, validasiTautanSponsor } from '@/modules/iklan/sponsor'
import type { BannerSponsor, EventKonversi, PengaturanIklan } from '@/modules/iklan/tipe'
import { ambilKodeVerifikasi, metadataVerifikasi, rapikanVerifikasi, validasiKodeVerifikasi } from '@/modules/iklan/verifikasi'

const PENERBIT = 'ca-pub-0000000000000000'
const SEKARANG = new Date('2026-12-27T05:00:00.000Z')

const banner = (ubah: Partial<BannerSponsor> = {}): BannerSponsor => ({
  id: 'b1',
  nama: 'Sponsor Contoh',
  aktif: true,
  gambar: { src: 'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto/banner', alt: 'Promo contoh' },
  tautan: 'https://contoh.com/promo',
  posisi: 'artikel-akhir',
  ukuran: 'persegi-besar',
  ...ubah,
})

const pengaturan = (ubah: Partial<PengaturanIklan> = {}): PengaturanIklan => ({
  utama: true,
  aktif: true,
  penyedia: 'adsense',
  idPenerbit: PENERBIT,
  modeUji: false,
  adsTxtTambahan: null,
  kebijakanTerbit: true,
  slot: [
    { id: 'artikel-akhir', posisi: 'artikel-akhir', ukuran: 'persegi', unit: '2222222222', aktif: true },
    { id: 'beranda-samping', posisi: 'beranda', ukuran: 'banner', unit: '3333333333', aktif: true },
  ],
  ...ubah,
})

const event = (ubah: Partial<EventKonversi> = {}): EventKonversi => ({
  aktif: true,
  ga4: null,
  labelAds: null,
  meta: null,
  tiktok: null,
  linkedin: null,
  x: null,
  ...ubah,
})

describe('ID pixel dan tag', () => {
  it('ID dirapikan (spasi dibuang, huruf besar atau kecil sesuai layanan) dan divalidasi polanya', () => {
    expect(rapikanId('ga4', ' g-abc123 xyz ')).toBe('G-ABC123XYZ')
    expect(rapikanId('clarity', 'ABCD1234EF')).toBe('abcd1234ef')
    expect(validasiIdPlatform('ga4', '')).toBe(true)
    expect(validasiIdPlatform('ga4', 'G-ABC123XYZ9')).toBe(true)
    expect(validasiIdPlatform('ga4', 'UA-12345-1')).toMatch(/Contoh: G-/)
    expect(validasiIdPlatform('meta', '12345')).toMatch(/Meta Pixel/)
    expect(validasiIdPlatform('snapchat', '1A2B3C4D-1A2B-1A2B-1A2B-1A2B3C4D5E6F')).toBe(true)
    expect(idSah({ ga4: 'g-abc1234', meta: 'bukan-angka', gtm: 'GTM-ABC1234' })).toEqual({ ga4: 'G-ABC1234', gtm: 'GTM-ABC1234' })
  })

  it('kode pemasang dari ID: jenis Butuh persetujuan di <head>, cookie layanan, satu pemuat gtag.js untuk GA4 dan Google Ads', () => {
    const kode = susunPelacak({ ga4: 'G-ABC1234', googleAds: 'AW-123456789', meta: '123456789012345', tiktok: 'CABCDEFGHIJ1234567890' })
    expect(kode.map((k) => k.nama)).toEqual(['Google Analytics', 'Google Ads', 'Meta Pixel', 'TikTok Pixel'])
    expect(kode.every((k) => k.jenis === 'persetujuan' && k.posisi === 'head')).toBe(true)
    expect(kode[0].kode).toContain('https://www.googletagmanager.com/gtag/js?id=G-ABC1234')
    expect(kode[0].kode).toContain(`gtag('config',"G-ABC1234")`)
    expect(kode[1].kode).not.toContain('gtag/js')
    expect(kode[1].kode).toContain(`gtag('config',"AW-123456789")`)
    expect(kode[2].kode).toContain(`fbq('init',"123456789012345")`)
    expect(kode[2].kuki).toEqual(KUKI_PLATFORM.meta)
    expect(kode[3].kode).toContain('ttq.load("CABCDEFGHIJ1234567890")')
    // Google Ads tanpa GA4 memuat gtag.js sendiri.
    expect(susunPelacak({ googleAds: 'AW-123456789' })[0].kode).toContain('gtag/js?id=AW-123456789')
  })

  it('setiap kode pemasang adalah skrip yang bisa diurai (tanpa galat sintaks)', () => {
    const kode = susunPelacak({
      ga4: 'G-ABC1234',
      gtm: 'GTM-ABC1234',
      googleAds: 'AW-123456789',
      meta: '123456789012345',
      tiktok: 'CABCDEFGHIJ1234567890',
      pinterest: '2612345678901',
      linkedin: '1234567',
      x: 'o1ab2',
      snapchat: '1a2b3c4d-1a2b-1a2b-1a2b-1a2b3c4d5e6f',
      clarity: 'abcd1234ef',
      uet: '12345678',
    })
    expect(kode).toHaveLength(11)
    for (const k of kode) {
      for (const isi of k.kode.matchAll(/<script>([\s\S]*?)<\/script>/g)) expect(() => new vm.Script(isi[1]), k.nama).not.toThrow()
    }
  })

  it('kode yang dimuat: kosong bila saklar utama mati; pixel hanya bila Kebijakan Privasi terbit; Kode khusus ikut', () => {
    const kodeKhusus = [{ id: 'k1', nama: 'Widget chat', posisi: 'bodyAkhir' as const, jenis: 'wajib' as const, kode: '<script>1</script>', kuki: [] }]
    const p = pengaturan({ pelacak: { ga4: 'G-ABC1234' }, kodeKhusus })
    expect(kodeIklan(p).map((k) => k.id)).toEqual(['pelacak-ga4', 'k1'])
    expect(kodeIklan({ ...p, kebijakanTerbit: false }).map((k) => k.id)).toEqual(['k1'])
    expect(kodeIklan({ ...p, utama: false })).toEqual([])
    expect(kodeIklan(null)).toEqual([])
  })
})

describe('event konversi', () => {
  it('validasi nama event, label Google Ads, dan ID event X', () => {
    expect(validasiNamaEvent('sign_up')).toBe(true)
    expect(validasiNamaEvent('1salah')).toMatch(/diawali huruf/)
    expect(validasiLabelAds('AbCdEf12345')).toBe(true)
    expect(validasiLabelAds('AW-123/abc')).toMatch(/label konversi saja/)
    expect(validasiEventX('tw-o1ab2-o1ab3')).toBe(true)
    expect(validasiEventX('o1ab2')).toMatch(/tw-xxxxx/)
    expect(rapikanEvent({ aktif: true, ga4: ' daftar ', meta: '1x' })).toMatchObject({ aktif: true, ga4: 'daftar', meta: null })
  })

  it('hanya peristiwa aktif, hanya layanan yang terpasang; nama kosong memakai nama bawaan', () => {
    const data = dataKonversi(
      {
        'daftar-newsletter': event({ labelAds: 'AbCdEf12345' }),
        'kirim-kontak': event({ aktif: false }),
        'pakai-kalkulator': event({ meta: 'HitungGaji', linkedin: '1234567' }),
      },
      { ga4: 'G-ABC1234', googleAds: 'AW-123456789', meta: '123456789012345', pinterest: '2612345678901' },
    )
    expect(Object.keys(data.e)).toEqual(['daftar-newsletter', 'pakai-kalkulator'])
    expect(data.e['daftar-newsletter']).toEqual({
      ga4: 'sign_up',
      ads: 'AW-123456789/AbCdEf12345',
      meta: 'Lead',
      metaCara: 'track',
      pinterest: 'signup',
    })
    // LinkedIn tidak terpasang, jadi ID konversinya tidak dikirim; nama Meta khusus lewat trackCustom.
    expect(data.e['pakai-kalkulator']).toEqual({ ga4: 'pakai_kalkulator', meta: 'HitungGaji', metaCara: 'trackCustom', pinterest: 'custom' })
    expect(data.gtm).toBe(false)
    expect(dataKonversi(undefined, {})).toEqual({ e: {}, gtm: false })
  })

  /** Menjalankan skrip konversi di lingkungan tiruan; mengembalikan panggilan ke layanan dan beacon. */
  function jalankanSkrip(opsi: { persetujuan: string; webdriver?: boolean; data: unknown }) {
    const panggilan: unknown[][] = []
    const beacon: string[] = []
    const dengar: Record<string, (e: unknown) => void> = {}
    const window: Record<string, unknown> = {
      gtag: (...a: unknown[]) => panggilan.push(['gtag', ...a]),
      fbq: (...a: unknown[]) => panggilan.push(['fbq', ...a]),
      ttq: { track: (...a: unknown[]) => panggilan.push(['ttq', ...a]), page: () => panggilan.push(['ttq.page']) },
      addEventListener: () => undefined,
    }
    const document = {
      readyState: 'complete',
      documentElement: { getAttribute: () => opsi.persetujuan },
      getElementById: () => ({ textContent: JSON.stringify(opsi.data) }),
      querySelectorAll: () => [],
      addEventListener: (nama: string, f: (e: unknown) => void) => (dengar[nama] = f),
    }
    const konteks = vm.createContext({
      window,
      document,
      navigator: { webdriver: opsi.webdriver ?? false, sendBeacon: (_url: string, b: Blob) => (beacon.push(String(b.size)), true) },
      history: { pushState: () => undefined, replaceState: () => undefined },
      location: { pathname: '/' },
      Blob,
      JSON,
      setTimeout,
      fetch: vi.fn(),
    })
    vm.runInContext(skripKonversi(), konteks)
    return { window, panggilan, beacon, dengar }
  }

  it('skrip: setelah Izinkan semua, peristiwa dihitung dan diteruskan ke layanan; sebelum itu hanya dihitung', async () => {
    const data = { e: { 'daftar-newsletter': { ga4: 'sign_up', meta: 'Lead', metaCara: 'track', tiktok: 'SubmitForm', ads: 'AW-1/abc' } }, gtm: false }
    const semua = jalankanSkrip({ persetujuan: 'semua', data })
    ;(semua.window.pointKonversi as (k: string) => void)('daftar-newsletter')
    expect(semua.panggilan).toEqual([
      ['gtag', 'event', 'sign_up'],
      ['gtag', 'event', 'conversion', { send_to: 'AW-1/abc' }],
      ['fbq', 'track', 'Lead'],
      ['ttq', 'SubmitForm'],
    ])
    expect(semua.beacon).toHaveLength(1)
    ;(semua.window.pointKonversi as (k: string) => void)('kirim-kontak')
    expect(semua.beacon).toHaveLength(1)

    const belum = jalankanSkrip({ persetujuan: 'perlu', data })
    ;(belum.window.pointKonversi as (k: string) => void)('daftar-newsletter')
    expect(belum.panggilan).toEqual([])
    expect(belum.beacon).toHaveLength(1)

    // Kiriman form kalkulator yang berhasil: sekali per kunjungan halaman; kiriman dengan isian salah tidak dihitung.
    const kalk = jalankanSkrip({ persetujuan: 'perlu', data: { e: { 'pakai-kalkulator': { ga4: 'pakai_kalkulator' } }, gtm: false } })
    kalk.dengar.submit({ target: { id: 'kalkulator', querySelector: () => ({}) } })
    await new Promise((r) => setTimeout(r, 80))
    expect(kalk.beacon).toHaveLength(0)
    kalk.dengar.submit({ target: { id: 'kalkulator', querySelector: () => null } })
    kalk.dengar.submit({ target: { id: 'kalkulator', querySelector: () => null } })
    kalk.dengar.submit({ target: { id: 'form-lain', querySelector: () => null } })
    await new Promise((r) => setTimeout(r, 80))
    expect(kalk.beacon).toHaveLength(1)

    const robot = jalankanSkrip({ persetujuan: 'semua', webdriver: true, data })
    ;(robot.window.pointKonversi as (k: string) => void)('daftar-newsletter')
    expect(robot.beacon).toHaveLength(0)
  })
})

describe('kalkulator untuk event konversi', () => {
  it('id form yang dikenali skrip konversi sama dengan id form di halaman tools', () => {
    const halaman = readFileSync('src/components/tools/HalamanTool.tsx', 'utf8')
    expect(halaman).toContain(`export const ID_KALKULATOR = '${ID_FORM_KALKULATOR}'`)
  })
})

describe('banner sponsor', () => {
  it('tautan https saja dan tanggal selesai tidak sebelum mulai', () => {
    expect(validasiTautanSponsor('https://contoh.com/promo')).toBe(true)
    expect(validasiTautanSponsor('http://contoh.com')).toMatch(/https/)
    expect(validasiTautanSponsor('javascript:alert(1)')).toMatch(/https/)
    expect(validasiTautanSponsor('')).toMatch(/Isi tautan/)
    expect(validasiMasaSponsor('2026-12-01', '2026-12-10')).toMatch(/tidak boleh sebelum/)
    expect(validasiMasaSponsor('2026-12-10', '2026-12-01')).toBe(true)
  })

  it('masa tayang: tanggal selesai berlaku sampai akhir hari; status untuk admin dan Laporan', () => {
    expect(dalamMasaTayang({ mulai: '2026-12-28T00:00:00.000Z' }, SEKARANG)).toBe(false)
    expect(dalamMasaTayang({ selesai: '2026-12-27T00:00:00.000Z' }, SEKARANG)).toBe(true)
    expect(dalamMasaTayang({ selesai: '2026-12-25T00:00:00.000Z' }, SEKARANG)).toBe(false)
    expect(statusSponsor(banner(), SEKARANG)).toBe('tayang')
    expect(statusSponsor(banner({ aktif: false }), SEKARANG)).toBe('nonaktif')
    expect(statusSponsor(banner({ gambar: null }), SEKARANG)).toBe('belum-lengkap')
    expect(statusSponsor(banner({ posisi: 'beranda' }), SEKARANG)).toBe('belum-lengkap')
    expect(statusSponsor(banner({ mulai: '2027-01-01T00:00:00.000Z' }), SEKARANG)).toBe('terjadwal')
    expect(statusSponsor(banner({ selesai: '2026-12-01T00:00:00.000Z' }), SEKARANG)).toBe('selesai')
  })

  it('banner didahulukan dari AdSense di posisinya, tampil walau AdSense mati, dan berhenti bila saklar utama mati', () => {
    const p = pengaturan({ sponsor: [banner()] })
    expect(pilihSlot(p, 'artikel-akhir', null, SEKARANG)).toMatchObject({ jenis: 'sponsor', id: 'b1', lebar: 336, tinggi: 280, tautan: 'https://contoh.com/promo' })
    expect(pilihSlot({ ...p, aktif: false, kebijakanTerbit: false }, 'artikel-akhir', null, SEKARANG)).toMatchObject({ jenis: 'sponsor' })
    expect(pilihSlot({ ...p, utama: false }, 'artikel-akhir', null, SEKARANG)).toBeNull()
    expect(pilihSlot(pengaturan({ utama: false }), 'artikel-akhir', null, SEKARANG)).toBeNull()
    // Di luar masa tayang kembali ke AdSense.
    expect(pilihSlot(pengaturan({ sponsor: [banner({ selesai: '2026-12-01T00:00:00.000Z' })] }), 'artikel-akhir', null, SEKARANG)).toMatchObject({
      unit: '2222222222',
    })
  })

  it('posisi beranda memakai ID blok Slot iklan; urutan daftar menentukan banner yang dipakai', () => {
    const daftar = [banner({ id: 'b-beranda', posisi: 'beranda', idSlot: 'beranda-samping' }), banner({ id: 'b2', nama: 'Kedua' })]
    expect(pilihSponsor(daftar, 'beranda', 'beranda-samping', SEKARANG, (n) => n ?? 3)?.id).toBe('b-beranda')
    expect(pilihSponsor(daftar, 'beranda', 'lain', SEKARANG, (n) => n ?? 3)).toBeNull()
    expect(pilihSponsor([banner(), banner({ id: 'b2' })], 'artikel-akhir', null, SEKARANG, (n) => n ?? 3)?.id).toBe('b1')
  })
})

describe('verifikasi domain', () => {
  it('kode dari seluruh tag <meta> atau kode saja; yang salah format diabaikan', () => {
    expect(ambilKodeVerifikasi('<meta name="google-site-verification" content="abc123XYZ_def" />')).toBe('abc123XYZ_def')
    expect(ambilKodeVerifikasi(' abc123 ')).toBe('abc123')
    expect(validasiKodeVerifikasi('<script>')).toMatch(/Tempel kode/)
    expect(rapikanVerifikasi({ google: 'abc123XYZ_def', meta: '<b>', pinterest: '' })).toEqual({
      google: 'abc123XYZ_def',
      bing: null,
      meta: null,
      pinterest: null,
      yandex: null,
    })
  })

  it('metadata verification Next.js, termasuk google-adsense-account dari ID penerbit', () => {
    expect(metadataVerifikasi({ google: 'g1234', bing: 'B1234', meta: 'm1234', pinterest: 'p1234', yandex: 'y1234' }, PENERBIT)).toEqual({
      google: 'g1234',
      yandex: 'y1234',
      other: { 'msvalidate.01': 'B1234', 'facebook-domain-verification': 'm1234', 'p:domain_verify': 'p1234', 'google-adsense-account': PENERBIT },
    })
    expect(metadataVerifikasi(null, 'pub-salah')).toBeUndefined()
  })
})

describe('laporan dan teks banner', () => {
  it('kiriman beacon yang sah saja; kunci harus peristiwa aktif atau banner aktif', () => {
    expect(bacaKirimanIklan('{"j":"klik","k":"b1"}')).toEqual({ jenis: 'klik', kunci: 'b1' })
    expect(bacaKirimanIklan('{"j":"klik","k":"<b>"}')).toBeNull()
    expect(bacaKirimanIklan('{"j":"lain","k":"b1"}')).toBeNull()
    expect(bacaKirimanIklan('bukan json')).toBeNull()
    const p = pengaturan({ sponsor: [banner(), banner({ id: 'mati', aktif: false })], konversi: { 'kirim-kontak': event() } })
    expect(namaHitungan(p, 'tayang', 'b1')).toBe('Sponsor Contoh')
    expect(namaHitungan(p, 'klik', 'mati')).toBeNull()
    expect(namaHitungan(p, 'konversi', 'kirim-kontak')).toBe('Kirim form kontak')
    expect(namaHitungan(p, 'konversi', 'daftar-newsletter')).toBeNull()
    expect(namaHitungan({ ...p, utama: false }, 'tayang', 'b1')).toBeNull()
  })

  it('tanggal periode dan rasio klik', () => {
    expect(mundur('2026-12-27', 6)).toBe('2026-12-21')
    expect(daftarHari('2026-12-30', '2027-01-02')).toEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02'])
    expect(rasioKlik(5, 200)).toBe(0.025)
    expect(rasioKlik(5, 0)).toBeNull()
  })

  it('teks banner persetujuan: isian pemilik menggantikan teks otomatis', () => {
    const otomatis = { judul: 'Cookie', isi: 'Teks otomatis.' }
    expect(teksBanner(pengaturan({ teksBanner: { judul: 'Pilih cookie', isi: null } }), otomatis)).toEqual({ judul: 'Pilih cookie', isi: 'Teks otomatis.' })
    expect(teksBanner(null, otomatis)).toEqual(otomatis)
  })
})

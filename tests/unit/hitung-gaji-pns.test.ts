import { describe, expect, it } from 'vitest'

import { hitung, siapkanKalkulator } from '@/modules/hitung'
import { PARAMETER_AWAL, PARAMETER_GAJI_PNS } from '@/seed/parameter-tools'

import { berhasil, langkah, ringkasan, rp } from './hitung-bantu'

const HARI_INI = '2026-12-27'
const dasar = { status: 'PNS', golongan: 'III/a', masaKerja: '0', keluarga: 'tidak-menikah', anak: '0', jabatan: 'tanpa', fungsional: '', tukin: '' }
const mentah = (masukan: Partial<typeof dasar>) => hitung('gaji-pns', { ...dasar, ...masukan }, HARI_INI, PARAMETER_AWAL)
const pns = (masukan: Partial<typeof dasar>) => berhasil(mentah(masukan))
const bersih = (masukan: Partial<typeof dasar>) => pns(masukan).utama.nilai

describe('gaji PNS', () => {
  it('kasus uji spesifikasi: lajang, menikah dengan 2 anak, dan eselon III.a dengan tunjangan kinerja', () => {
    expect(bersih({})).toBe(2_790_557)
    expect(bersih({ keluarga: 'menikah', anak: '2' })).toBe(3_362_715)
    expect(bersih({ golongan: 'IV/a', keluarga: 'menikah', jabatan: 'III.a', tukin: '5.000.000' })).toBe(9_633_328)
  })

  it('masa kerja memakai baris terakhir yang sudah dicapai, dan baris pertama bila tabel mulai lebih lambat', () => {
    expect(langkah(pns({ masaKerja: '3' }), 'Gaji pokok')).toBe(langkah(pns({ masaKerja: '2' }), 'Gaji pokok'))
    expect(ringkasan(pns({ golongan: 'II/b', masaKerja: '0' }), 'Gaji pokok')).toBe(2_385_000)
    expect(ringkasan(pns({ golongan: 'IV/e', masaKerja: '40' }), 'Gaji pokok')).toBe(6_373_200)
  })

  it('CPNS 80%, batas dasar BPJS, dan pasangan sesama PNS tanpa tunjangan keluarga', () => {
    expect(ringkasan(pns({ status: 'CPNS' }), 'Gaji pokok')).toBe(2_228_560)
    expect(langkah(pns({ tukin: '30.000.000' }), 'BPJS Kesehatan')).toBe(rp('Rp 120.000'))
    expect(bersih({ keluarga: 'ikut-pasangan', anak: '2' })).toBe(bersih({}))
  })

  it('tunjangan fungsional wajib untuk jabatan fungsional dan ditolak untuk jabatan lain', () => {
    expect(mentah({ jabatan: 'fungsional' })).toMatchObject({ ok: false, galat: { fungsional: expect.stringMatching(/belum diisi/) } })
    expect(mentah({ fungsional: '500.000' })).toMatchObject({ ok: false, galat: { fungsional: expect.stringMatching(/^Pilih jabatan Fungsional/) } })
    expect(langkah(pns({ jabatan: 'fungsional', fungsional: '540.000' }), 'Tunjangan fungsional')).toBe(rp('Rp 540.000'))
  })

  it('272 angka gaji pokok untuk 17 golongan, naik di setiap baris, tanpa peringatan', () => {
    const tabel = PARAMETER_GAJI_PNS.filter((p) => p.kunci.startsWith('gaji-pokok-')).map((p) => p.tabel ?? [])
    expect([tabel.length, tabel.flat().length]).toEqual([17, 272])
    for (const t of tabel) for (let i = 1; i < t.length; i++) expect(t[i].nilai!).toBeGreaterThan(t[i - 1].nilai!)
    const k = siapkanKalkulator('gaji-pns', PARAMETER_AWAL, HARI_INI)
    expect([k.pesan, k.peringatan, k.dasar.length]).toEqual([null, [], 27])
    for (const golongan of ['I/a', 'II/d', 'III/b', 'IV/e']) for (let m = 0; m <= 40; m++) expect(Number.isInteger(bersih({ golongan, masaKerja: String(m) }))).toBe(true)
  })
})

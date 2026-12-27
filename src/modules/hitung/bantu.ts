import { teksAngka } from './format'
import type { Angka, IsianAngka, Satuan } from './tipe'

/** Pembantu yang dipakai beberapa rumus. File sendiri supaya halaman satu kalkulator tidak ikut memuat rumus Gaji Bersih. */

export const rp = (nilai: number) => teksAngka(nilai, 'rupiah')

export const angka = (label: string, nilai: number, satuan: Satuan = 'rupiah'): Angka => ({ label, nilai, satuan, teks: teksAngka(nilai, satuan) })

/** Batas atas isian rupiah: cukup untuk gaji sangat besar, tetap muat di layar 375 px. */
export const MAKS_RUPIAH = 10_000_000_000

export const isianRupiah = (isian: Omit<IsianAngka, 'jenis' | 'satuan' | 'desimal' | 'maks'> & { maks?: number }): IsianAngka => ({
  jenis: 'angka',
  satuan: 'rupiah',
  desimal: false,
  maks: MAKS_RUPIAH,
  ...isian,
})

import type { ToolId } from '@/lib/konstanta'

import { hitungDengan } from './mesin'
import type { Rumus } from './rumus'
import type { Hasil, Masukan, ParameterTersimpan, TeksIsian } from './tipe'

/**
 * Pintu modul hitung untuk browser: hanya rumus kalkulator yang dibuka yang diunduh, jadi menambah kalkulator tidak
 * memperberat halaman tools lain (anggaran JavaScript, spesifikasi §12). Perhitungannya sama dengan `hitung`.
 */
const PEMUAT: Record<ToolId, () => Promise<Rumus>> = {
  'gaji-bersih': () => import('./gaji-bersih').then((m) => m.gajiBersih),
  'gaji-pns': () => import('./gaji-pns').then((m) => m.gajiPns),
  thr: () => import('./thr').then((m) => m.thr),
  'cicilan-kpr': () => import('./cicilan-kpr').then((m) => m.cicilanKpr),
  'dana-darurat': () => import('./dana-darurat').then((m) => m.danaDarurat),
  'bmi-kalori': () => import('./bmi-kalori').then((m) => m.bmiKalori),
  ipk: () => import('./ipk').then((m) => m.ipk),
}

export type Penghitung = (masukan: Masukan, tanggal: Date | string, parameter: ParameterTersimpan[], teks?: TeksIsian) => Hasil

export async function muatPenghitung(toolId: ToolId): Promise<Penghitung> {
  const rumus = await PEMUAT[toolId]()
  // THR membaca definisi parameter milik Gaji Bersih, jadi rumus sumbernya ikut dimuat.
  const sumber = await Promise.all(rumus.sumber.map(async (id) => [id, await PEMUAT[id]()] as const))
  const kumpulan = { ...Object.fromEntries(sumber), [toolId]: rumus }
  return (masukan, tanggal, parameter, teks) => hitungDengan(kumpulan, toolId, masukan, tanggal, parameter, teks)
}

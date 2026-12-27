import type { ToolId } from '@/lib/konstanta'

import { bmiKalori } from './bmi-kalori'
import { cicilanKpr } from './cicilan-kpr'
import { danaDarurat } from './dana-darurat'
import { gajiBersih } from './gaji-bersih'
import { gajiPns } from './gaji-pns'
import { ipk } from './ipk'
import { contohMasukan } from './masukan'
import { aturanUntuk, BELUM_TERSEDIA, definisiDari, hitungDengan, isianDengan, pesanKosong } from './mesin'
import { ParameterKosong, periksaDokumen, type GalatParameter } from './parameter'
import type { Rumus } from './rumus'
import { thr } from './thr'
import type { Hasil, Kalkulator, Masukan, ParameterTersimpan, TeksIsian } from './tipe'

/**
 * Modul hitung (spesifikasi §5): `hitung(toolId, masukan, tanggal, parameter)` adalah satu-satunya
 * titik masuk perhitungan. Fungsi murni tanpa akses database, jadi dipakai sama persis di server
 * (hasil contoh, log parameter) dan di browser (kalkulator, lewat `muatPenghitung` di `muat.ts` yang hanya
 * mengunduh rumus halaman itu). Parameter dari CMS dikirim pemanggil;
 * pemilihan parameter sesuai tanggal dan cadangan "parameter terakhir yang valid" ada di sini.
 *
 * - `siapkanKalkulator` untuk halaman: isian form, contoh masukan, teks tombol, parameter yang berlaku.
 * - `teks` (opsional, di kedua fungsi): label dan bantuan isian dari CMS. Pesan galat ikut memakai
 *   label itu, jadi yang dibaca pembaca selalu sama dengan yang tertulis di form.
 * - `periksaParameter` untuk validasi koleksi `parameter-tools`.
 * - `sumberParameter` untuk pemuat data: kalkulator mana saja yang dokumen parameternya dibaca.
 */

const RUMUS: Record<ToolId, Rumus> = {
  'gaji-bersih': gajiBersih,
  'gaji-pns': gajiPns,
  thr,
  'cicilan-kpr': cicilanKpr,
  'dana-darurat': danaDarurat,
  'bmi-kalori': bmiKalori,
  ipk,
}

export const hitung = (toolId: ToolId, masukan: Masukan, tanggal: Date | string, parameter: ParameterTersimpan[], teks?: TeksIsian): Hasil =>
  hitungDengan(RUMUS, toolId, masukan, tanggal, parameter, teks)

export function siapkanKalkulator(toolId: ToolId, parameter: ParameterTersimpan[], tanggal: Date | string, teks?: TeksIsian): Kalkulator {
  const rumus = RUMUS[toolId]
  if (!rumus) return { isian: [], contoh: {}, tombol: '', lanjutan: null, dasar: [], peringatan: [], pesan: BELUM_TERSEDIA }
  const aturan = aturanUntuk(RUMUS, rumus, parameter, tanggal)
  try {
    const isian = isianDengan(rumus, aturan, teks)
    // Semua parameter wajib ada; yang pertama kosong melempar `ParameterKosong`.
    for (const d of definisiDari(RUMUS, rumus)) {
      if (d.jenis === 'angka') aturan.angka(d.kunci)
      else aturan.tabel(d.kunci)
    }
    const dasar = aturan.tampil()
    const lanjutan = rumus.lanjutan ?? null
    return { isian, contoh: contohMasukan(isian), tombol: rumus.tombol, lanjutan, dasar, peringatan: [...aturan.peringatan], pesan: null }
  } catch (galat) {
    if (!(galat instanceof ParameterKosong)) throw galat
    const dasar = aturan.tampil()
    return { isian: [], contoh: {}, tombol: rumus.tombol, lanjutan: null, dasar, peringatan: [...aturan.peringatan], pesan: pesanKosong(galat) }
  }
}

/** Kalkulator yang dokumen parameternya dibaca `toolId` (untuk query `parameter-tools`). */
export function sumberParameter(toolId: ToolId): ToolId[] {
  return RUMUS[toolId]?.sumber ?? [toolId]
}

/** Validasi satu dokumen `parameter-tools`: kunci dikenal kalkulatornya dan bentuk nilai atau tabelnya cocok. */
export function periksaParameter(doc: Pick<ParameterTersimpan, 'toolId' | 'kunci' | 'nilai' | 'tabel'>): GalatParameter {
  const definisi = RUMUS[doc.toolId]?.parameter ?? []
  return periksaDokumen(
    definisi.find((d) => d.kunci === doc.kunci),
    doc,
    definisi.map((d) => d.kunci),
  )
}

export { teksAngka, teksRibuan } from './format'
export type * from './tipe'

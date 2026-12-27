import type { ToolId } from '@/lib/konstanta'

import { tengahKalimat } from './format'
import { bacaMasukan } from './masukan'
import { buatAturan, ParameterKosong, type Aturan } from './parameter'
import type { Rumus } from './rumus'
import type { DefinisiParameter, Hasil, Isian, Masukan, ParameterTersimpan, TeksIsian } from './tipe'

export type KumpulanRumus = Partial<Record<ToolId, Rumus>>

export const BELUM_TERSEDIA = 'Kalkulator ini belum tersedia.'

export const definisiDari = (kumpulan: KumpulanRumus, rumus: Rumus): DefinisiParameter[] =>
  rumus.sumber.flatMap((id) => kumpulan[id]?.parameter ?? [])

export function aturanUntuk(kumpulan: KumpulanRumus, rumus: Rumus, parameter: ParameterTersimpan[], tanggal: Date | string) {
  return buatAturan(definisiDari(kumpulan, rumus), parameter.filter((p) => rumus.sumber.includes(p.toolId)), tanggal)
}

/** Label dan bantuan dari CMS menimpa teks bawaan, termasuk kolom isian baris. Label kosong diabaikan. */
function timpaTeks<T extends Isian>(isian: T, teks: TeksIsian | undefined): T {
  const cms = teks?.[isian.kunci]
  const hasil = cms ? { ...isian, label: cms.label.trim() || isian.label, bantuan: cms.bantuan?.trim() || null } : isian
  if (hasil.jenis !== 'baris') return hasil
  return { ...hasil, kolom: [timpaTeks(hasil.kolom[0], teks), timpaTeks(hasil.kolom[1], teks)] }
}

export const isianDengan = (rumus: Rumus, aturan: Aturan, teks: TeksIsian | undefined) =>
  rumus.isian(aturan).map((i) => timpaTeks(i, teks))

export const pesanKosong = (galat: ParameterKosong) =>
  `Kalkulator ini sedang diperbarui: angka ${tengahKalimat(galat.label)} belum tersedia. Coba lagi nanti.`

/** Isi `hitung` (indeks modul) untuk kumpulan rumus tertentu: semua rumus di server, satu halaman di browser. */
export function hitungDengan(
  kumpulan: KumpulanRumus,
  toolId: ToolId,
  masukan: Masukan,
  tanggal: Date | string,
  parameter: ParameterTersimpan[],
  teks?: TeksIsian,
): Hasil {
  const rumus = kumpulan[toolId]
  if (!rumus) return { ok: false, galat: {}, pesan: BELUM_TERSEDIA }
  const aturan = aturanUntuk(kumpulan, rumus, parameter, tanggal)
  try {
    const { nilai, galat } = bacaMasukan(isianDengan(rumus, aturan, teks), masukan)
    if (Object.keys(galat).length > 0) return { ok: false, galat, pesan: null }
    const hasil = rumus.hitung(nilai, aturan)
    if ('galat' in hasil) return { ok: false, galat: hasil.galat, pesan: null }
    return { ok: true, ...hasil, peringatan: [...aturan.peringatan] }
  } catch (galat) {
    if (galat instanceof ParameterKosong) return { ok: false, galat: {}, pesan: pesanKosong(galat) }
    throw galat
  }
}

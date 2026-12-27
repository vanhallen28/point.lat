import { DIMENSI_IKLAN, type BannerSponsor, type PosisiIklan, type SlotSponsor } from './tipe'

/**
 * Banner sponsor (spesifikasi §28) sebagai fungsi murni: tautan yang sah, masa tayang, dan banner yang tampil di satu
 * posisi. Banner hanya gambar bertautan dari Cloudinary milik situs (tanpa skrip dan cookie pihak ketiga), jadi tidak
 * menunggu persetujuan cookie dan tidak butuh Kebijakan Privasi; yang dibutuhkan hanya saklar utama.
 */

/** Tautan banner: https saja, supaya pembaca tidak dibawa ke halaman tanpa enkripsi. */
export function validasiTautanSponsor(nilai: unknown): true | string {
  if (nilai == null || nilai === '') return 'Isi tautan tujuan banner (https://...).'
  if (typeof nilai !== 'string') return 'Tautan tidak sah.'
  try {
    const url = new URL(nilai.trim())
    return url.protocol === 'https:' && url.hostname.includes('.') ? true : 'Tautan harus diawali https:// dan berisi nama domain.'
  } catch {
    return 'Tautan tidak sah. Contoh: https://contoh.com/promo.'
  }
}

/** Tanggal selesai tidak boleh sebelum tanggal mulai. */
export function validasiMasaSponsor(selesai: unknown, mulai: unknown): true | string {
  if (!selesai || !mulai) return true
  const a = Date.parse(String(mulai))
  const b = Date.parse(String(selesai))
  return Number.isNaN(a) || Number.isNaN(b) || b >= a ? true : 'Tanggal selesai tidak boleh sebelum tanggal mulai.'
}

/**
 * Banner dalam masa tayang pada `sekarang`. Tanggal disimpan Payload sebagai awal hari (jam 00.00 zona admin), jadi
 * tanggal selesai berlaku sampai akhir hari itu (ditambah 24 jam).
 */
export function dalamMasaTayang(b: Pick<BannerSponsor, 'mulai' | 'selesai'>, sekarang: Date): boolean {
  const t = sekarang.getTime()
  const mulai = b.mulai ? Date.parse(b.mulai) : NaN
  const selesai = b.selesai ? Date.parse(b.selesai) : NaN
  if (!Number.isNaN(mulai) && t < mulai) return false
  if (!Number.isNaN(selesai) && t >= selesai + 86_400_000) return false
  return true
}

/** Status satu banner untuk admin dan Laporan. */
export type StatusSponsor = 'tayang' | 'terjadwal' | 'selesai' | 'nonaktif' | 'belum-lengkap'

export function statusSponsor(b: BannerSponsor, sekarang: Date): StatusSponsor {
  if (!b.aktif) return 'nonaktif'
  if (!b.gambar || !b.tautan || validasiTautanSponsor(b.tautan) !== true) return 'belum-lengkap'
  if (b.posisi === 'beranda' && !b.idSlot) return 'belum-lengkap'
  const t = sekarang.getTime()
  if (b.mulai && t < Date.parse(b.mulai)) return 'terjadwal'
  if (!dalamMasaTayang(b, sekarang)) return 'selesai'
  return 'tayang'
}

/**
 * Banner sponsor yang tampil di satu posisi (dan ID blok untuk beranda), atau `null`. Bila beberapa banner cocok,
 * yang paling atas di daftar admin yang dipakai (pemilik mengatur urutan dengan menyeret baris).
 */
export function pilihSponsor(
  daftar: readonly BannerSponsor[] | null | undefined,
  posisi: PosisiIklan,
  id: string | null | undefined,
  sekarang: Date,
  setelahParagraf: (n: number | null | undefined) => number,
): SlotSponsor | null {
  const b = (daftar ?? []).find(
    (s) => statusSponsor(s, sekarang) === 'tayang' && s.posisi === posisi && (posisi !== 'beranda' || (Boolean(id) && s.idSlot === id)),
  )
  if (!b || !b.gambar || !b.tautan) return null
  const { lebar, tinggi } = DIMENSI_IKLAN[b.ukuran]
  return {
    jenis: 'sponsor',
    id: b.id,
    posisi: b.posisi,
    lebar,
    tinggi,
    nama: b.nama,
    tautan: b.tautan.trim(),
    gambar: b.gambar,
    setelahParagraf: setelahParagraf(b.setelahParagraf),
  }
}

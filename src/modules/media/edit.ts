/**
 * Potong dan putar gambar per pemakaian (blok Gambar di isi artikel, spesifikasi §30). File asli di Cloudinary tidak
 * pernah diubah: putaran dan potongan menjadi segmen transformasi di URL pengiriman. Fungsi murni, dipakai server
 * (halaman artikel, validasi blok) dan editor gambar di admin.
 *
 * Urutan Cloudinary: putar dulu (`a_90`), lalu potong (`c_crop`) dalam koordinat gambar yang sudah diputar, lalu segmen
 * pengiriman (`c_limit,w_..,f_auto,q_auto`) dari `bangunUrl`. Potongan disimpan relatif (0 sampai 1) terhadap gambar yang
 * sudah diputar, dan diubah ke piksel dari ukuran asli media supaya tidak bergantung pada aturan nilai relatif Cloudinary.
 */

export const PUTARAN = [0, 90, 180, 270] as const
export type Putaran = (typeof PUTARAN)[number]

/** Potongan relatif terhadap gambar yang sudah diputar: titik kiri atas, lebar, dan tinggi, masing-masing 0 sampai 1. */
export type Potong = { x: number; y: number; lebar: number; tinggi: number }

export type EditGambar = { putar?: number | null; potong?: Partial<Record<keyof Potong, number | null>> | null }

export type Ukuran = { width: number; height: number }

/** Sisi potongan terkecil: 5% dari sisi gambar, supaya potongan tidak menjadi garis. */
export const SISI_POTONG_MIN = 0.05

/** Pilihan rasio di editor. `null` = bebas. */
export const RASIO_POTONG: { label: string; nilai: number | null }[] = [
  { label: 'Bebas', nilai: null },
  { label: '16:9', nilai: 16 / 9 },
  { label: '4:3', nilai: 4 / 3 },
  { label: '1:1', nilai: 1 },
  { label: '3:4', nilai: 3 / 4 },
]

const bulat4 = (n: number) => Math.round(n * 10000) / 10000

export function putaranSah(nilai: unknown): nilai is Putaran {
  return typeof nilai === 'number' && (PUTARAN as readonly number[]).includes(nilai)
}

/** Putaran berikutnya searah (`1`) atau berlawanan (`-1`) jarum jam. */
export function putarLagi(putar: number | null | undefined, arah: 1 | -1): Putaran {
  const awal = putaranSah(putar) ? putar : 0
  return (((awal + arah * 90) % 360) + 360) % 360 as Putaran
}

/** Ukuran gambar setelah diputar: sisi bertukar pada 90 dan 270 derajat. */
export function ukuranDiputar(asli: Ukuran, putar: number | null | undefined): Ukuran {
  return putar === 90 || putar === 270 ? { width: asli.height, height: asli.width } : asli
}

/**
 * Alasan potongan tidak sah, atau `null` bila sah (termasuk tanpa potongan). Dipakai validasi blok, jadi pesannya
 * dibaca editor.
 */
export function masalahPotong(potong: EditGambar['potong']): string | null {
  if (!potong) return null
  const { x, y, lebar, tinggi } = potong
  const nilai = [x, y, lebar, tinggi]
  if (nilai.every((n) => n === null || n === undefined)) return null
  if (!nilai.every((n) => typeof n === 'number' && Number.isFinite(n))) return 'Potongan gambar tidak lengkap. Atur ulang potongannya.'
  const [px, py, pl, pt] = nilai as number[]
  if (px < 0 || py < 0 || pl <= 0 || pt <= 0) return 'Potongan gambar di luar gambar. Atur ulang potongannya.'
  if (px + pl > 1.0001 || py + pt > 1.0001) return 'Potongan gambar melewati tepi gambar. Atur ulang potongannya.'
  if (pl < SISI_POTONG_MIN - 0.0001 || pt < SISI_POTONG_MIN - 0.0001) return 'Potongan gambar terlalu kecil.'
  return null
}

/** Potongan yang dipakai, atau `null` bila tanpa potongan, tidak sah, atau mencakup seluruh gambar. */
export function potonganBerlaku(potong: EditGambar['potong']): Potong | null {
  if (!potong || masalahPotong(potong) !== null) return null
  const { x, y, lebar, tinggi } = potong as Potong
  if (typeof x !== 'number') return null
  if (x <= 0.0001 && y <= 0.0001 && lebar >= 0.9999 && tinggi >= 0.9999) return null
  return { x: bulat4(x), y: bulat4(y), lebar: bulat4(lebar), tinggi: bulat4(tinggi) }
}

/** Potongan dalam piksel gambar yang sudah diputar, dijaga tetap di dalam gambar. */
function potongPiksel(potong: Potong, ukuran: Ukuran): { x: number; y: number; w: number; h: number } {
  const w = Math.max(1, Math.min(ukuran.width, Math.round(potong.lebar * ukuran.width)))
  const h = Math.max(1, Math.min(ukuran.height, Math.round(potong.tinggi * ukuran.height)))
  const x = Math.min(ukuran.width - w, Math.max(0, Math.round(potong.x * ukuran.width)))
  const y = Math.min(ukuran.height - h, Math.max(0, Math.round(potong.y * ukuran.height)))
  return { x, y, w, h }
}

/**
 * Segmen transformasi putar dan potong untuk `bangunUrl` (opsi `awal`), dan ukuran hasilnya untuk `width`/`height`
 * gambar (tanpa CLS). Tanpa edit: segmen `null` dan ukuran asli.
 */
export function transformasiEdit(edit: EditGambar | null | undefined, asli: Ukuran): { segmen: string | null; ukuran: Ukuran } {
  const putar = putaranSah(edit?.putar) ? edit.putar : 0
  const diputar = ukuranDiputar(asli, putar)
  const potong = potonganBerlaku(edit?.potong)
  const bagian: string[] = []
  if (putar !== 0) bagian.push(`a_${putar}`)
  if (!potong) return { segmen: bagian.join('/') || null, ukuran: diputar }
  const p = potongPiksel(potong, diputar)
  bagian.push(`c_crop,g_north_west,x_${p.x},y_${p.y},w_${p.w},h_${p.h}`)
  return { segmen: bagian.join('/'), ukuran: { width: p.w, height: p.h } }
}

/**
 * Potongan terbesar di tengah gambar dengan rasio lebar/tinggi `rasio`, dalam satuan relatif. `ukuran` = gambar yang
 * sudah diputar. Tanpa rasio: seluruh gambar.
 */
export function potongRasio(rasio: number | null, ukuran: Ukuran): Potong {
  if (!rasio) return { x: 0, y: 0, lebar: 1, tinggi: 1 }
  const rasioGambar = ukuran.width / ukuran.height
  if (rasioGambar > rasio) {
    const lebar = bulat4(rasio / rasioGambar)
    return { x: bulat4((1 - lebar) / 2), y: 0, lebar, tinggi: 1 }
  }
  const tinggi = bulat4(rasioGambar / rasio)
  return { x: 0, y: bulat4((1 - tinggi) / 2), lebar: 1, tinggi }
}

const jepit = (n: number, min: number, maks: number) => Math.min(maks, Math.max(min, n))

/** Potongan digeser `dx`, `dy` (relatif), tetap di dalam gambar. */
export function geserPotong(potong: Potong, dx: number, dy: number): Potong {
  return {
    ...potong,
    x: bulat4(jepit(potong.x + dx, 0, 1 - potong.lebar)),
    y: bulat4(jepit(potong.y + dy, 0, 1 - potong.tinggi)),
  }
}

/**
 * Potongan dengan sudut kanan bawah ditarik `dl`, `dt` (relatif). Dengan `rasio` (rasio lebar/tinggi dalam piksel
 * gambar yang sudah diputar), tinggi mengikuti lebar.
 */
export function ubahUkuranPotong(potong: Potong, dl: number, dt: number, opsi: { rasio?: number | null; ukuran?: Ukuran } = {}): Potong {
  let lebar = jepit(potong.lebar + dl, SISI_POTONG_MIN, 1 - potong.x)
  let tinggi = jepit(potong.tinggi + dt, SISI_POTONG_MIN, 1 - potong.y)
  if (opsi.rasio && opsi.ukuran) {
    // Tinggi relatif untuk lebar relatif tertentu: (lebar * W / rasio) / H.
    const faktor = opsi.ukuran.width / opsi.ukuran.height / opsi.rasio
    tinggi = lebar * faktor
    if (tinggi > 1 - potong.y) {
      tinggi = 1 - potong.y
      lebar = tinggi / faktor
    }
    if (tinggi < SISI_POTONG_MIN || lebar < SISI_POTONG_MIN) return potong
  }
  return { ...potong, lebar: bulat4(lebar), tinggi: bulat4(tinggi) }
}

/** Teks ringkas potongan untuk pembaca layar dan keterangan editor, dalam persen. */
export function teksPotong(potong: Potong | null): string {
  if (!potong) return 'Tanpa potongan, gambar utuh.'
  const persen = (n: number) => `${Math.round(n * 100)}%`
  return `Potongan ${persen(potong.lebar)} x ${persen(potong.tinggi)} dari gambar, mulai ${persen(potong.x)} dari kiri dan ${persen(potong.y)} dari atas.`
}

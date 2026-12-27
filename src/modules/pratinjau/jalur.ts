/**
 * Jalur sunting pratinjau langsung (spesifikasi §29): alamat isian global yang ditandai `data-sunting` di halaman
 * pratinjau. Baris array dan blok ditunjuk lewat id barisnya, bukan indeks, karena indeks berubah saat baris diurutkan
 * ulang di form dan teks yang tampil di situs sudah tersaring (menu pilar kosong disembunyikan, blok kosong dilewati).
 *
 * Bentuk: segmen dipisah titik, baris dengan `[id]`. Contoh `tataLetak[66f1c2].judul`, `menu[66f1c3].label`,
 * `tombolTools.label`, `teksHakCipta`, `persetujuan.judul`.
 *
 * Fungsi di berkas ini dipakai di browser (iframe pratinjau dan form admin), jadi tanpa impor lain.
 */

/** Pesan dari iframe pratinjau ke form admin: isi baru untuk satu jalur. */
export const PESAN_SUNTING = 'point-sunting'
/** Jawaban form admin ke iframe setelah menyimpan. */
export const PESAN_HASIL_SUNTING = 'point-sunting-hasil'
/** Atribut penanda teks yang bisa disunting di halaman pratinjau. */
export const ATRIBUT_SUNTING = 'data-sunting'
/** Batas panjang isi satu kiriman sunting (teks terpanjang yang bisa disunting: isi banner persetujuan, 600). */
export const MAKS_NILAI_SUNTING = 2000
/** Atribut penanda kartu Artikel hero di halaman pratinjau; nilainya jalur field relasinya. */
export const ATRIBUT_GANTI_ARTIKEL = 'data-ganti-artikel'
/** Field relasi yang boleh diganti dari pratinjau (nilainya id dokumen); field lain hanya teks. */
export const FIELD_RELASI_SUNTING: ReadonlySet<string> = new Set(['artikelUtama'])

export type SegmenJalur = { nama: string; id?: string }

const POLA_SEGMEN = /^([A-Za-z][A-Za-z0-9]*)(?:\[([A-Za-z0-9_-]{1,64})\])?$/

/** Jalur untuk satu field di baris array atau blok; `undefined` bila baris tanpa id (tidak bisa ditunjuk). */
export function jalurBaris(daftar: string, id: string | number | null | undefined, field: string): string | undefined {
  return id === null || id === undefined || id === '' ? undefined : `${daftar}[${id}].${field}`
}

/** Segmen jalur, atau `null` bila bentuknya tidak sah. */
export function uraiJalur(jalur: unknown): SegmenJalur[] | null {
  if (typeof jalur !== 'string' || jalur.length === 0 || jalur.length > 200) return null
  const segmen: SegmenJalur[] = []
  for (const bagian of jalur.split('.')) {
    const cocok = POLA_SEGMEN.exec(bagian)
    if (!cocok) return null
    segmen.push(cocok[2] === undefined ? { nama: cocok[1] } : { nama: cocok[1], id: cocok[2] })
  }
  return segmen
}

/**
 * Path field di state form Payload (`tataLetak.2.judul`) untuk jalur sunting. `nilai(path)` membaca nilai field di state
 * form; baris dicari lewat field `{daftar}.{i}.id`. `null` bila jalur tidak sah atau barisnya tidak ada di form.
 */
export function jalurForm(jalur: unknown, nilai: (path: string) => unknown, maksBaris = 500): string | null {
  const segmen = uraiJalur(jalur)
  if (!segmen) return null
  let path = ''
  for (const s of segmen) {
    path = path ? `${path}.${s.nama}` : s.nama
    if (s.id === undefined) continue
    let indeks = -1
    for (let i = 0; i < maksBaris; i++) {
      const id = nilai(`${path}.${i}.id`)
      if (id === undefined) break
      if (String(id) === s.id) {
        indeks = i
        break
      }
    }
    if (indeks < 0) return null
    path = `${path}.${indeks}`
  }
  return path
}

/** Nilai jalur di data dokumen bertingkat (data pesan Live Preview Payload); `undefined` bila tidak ada. */
export function nilaiDariData(jalur: unknown, data: unknown): unknown {
  const segmen = uraiJalur(jalur)
  if (!segmen) return undefined
  let sekarang: unknown = data
  for (const s of segmen) {
    if (!sekarang || typeof sekarang !== 'object') return undefined
    sekarang = (sekarang as Record<string, unknown>)[s.nama]
    if (s.id === undefined) continue
    if (!Array.isArray(sekarang)) return undefined
    sekarang = sekarang.find((baris) => baris && typeof baris === 'object' && String((baris as { id?: unknown }).id) === s.id)
  }
  return sekarang
}

/**
 * Nilai kiriman sunting yang sah untuk jalurnya: id dokumen (bilangan bulat positif) untuk field relasi
 * (`FIELD_RELASI_SUNTING`), teks tidak kosong paling panjang `MAKS_NILAI_SUNTING` untuk field lain. `null` bila tidak sah.
 */
export function nilaiSuntingSah(jalur: unknown, nilai: unknown): string | number | null {
  const segmen = uraiJalur(jalur)
  if (!segmen) return null
  if (FIELD_RELASI_SUNTING.has(segmen[segmen.length - 1].nama)) {
    return typeof nilai === 'number' && Number.isSafeInteger(nilai) && nilai > 0 ? nilai : null
  }
  if (typeof nilai !== 'string') return null
  const teks = nilai.trim()
  return teks && teks.length <= MAKS_NILAI_SUNTING ? teks : null
}

/** Teks hasil ketikan di pratinjau: spasi dirapikan menjadi satu baris, dipotong di batas kiriman. */
export function rapikanNilaiSunting(teks: string): string {
  return teks.replace(/\s+/g, ' ').trim().slice(0, MAKS_NILAI_SUNTING)
}

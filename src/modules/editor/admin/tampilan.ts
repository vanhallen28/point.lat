import { useSyncExternalStore } from 'react'

/**
 * Tampilan editor isi artikel (spesifikasi §31): Tulis, Pratinjau, atau Berdampingan. Dibagi antara toolbar (di atas
 * editor) dan panel pratinjau (di bawah editor), yang berupa dua plugin Lexical terpisah, per instance editor.
 */
export type Tampilan = 'tulis' | 'pratinjau' | 'berdampingan'

export const PILIHAN_TAMPILAN: { nilai: Tampilan; label: string }[] = [
  { nilai: 'tulis', label: 'Tulis' },
  { nilai: 'pratinjau', label: 'Pratinjau' },
  { nilai: 'berdampingan', label: 'Berdampingan' },
]

/** Pilihan Berdampingan diingat di browser ini; Pratinjau tidak (membuka artikel selalu bisa langsung menulis). */
const KUNCI_SIMPAN = 'point:tampilan-editor'

const toko = new Map<string, { nilai: Tampilan; pendengar: Set<() => void> }>()

function awal(): Tampilan {
  try {
    return window.localStorage.getItem(KUNCI_SIMPAN) === 'berdampingan' ? 'berdampingan' : 'tulis'
  } catch {
    return 'tulis'
  }
}

function ambil(kunci: string) {
  let isi = toko.get(kunci)
  if (!isi) {
    isi = { nilai: typeof window === 'undefined' ? 'tulis' : awal(), pendengar: new Set() }
    toko.set(kunci, isi)
  }
  return isi
}

export function aturTampilan(kunci: string, nilai: Tampilan) {
  const isi = ambil(kunci)
  isi.nilai = nilai
  try {
    window.localStorage.setItem(KUNCI_SIMPAN, nilai === 'berdampingan' ? 'berdampingan' : 'tulis')
  } catch {
    // Penyimpanan browser tidak tersedia: pilihan hanya berlaku sampai halaman ditutup.
  }
  isi.pendengar.forEach((f) => f())
}

export function useTampilan(kunci: string): Tampilan {
  return useSyncExternalStore(
    (f) => {
      const isi = ambil(kunci)
      isi.pendengar.add(f)
      return () => isi.pendengar.delete(f)
    },
    () => ambil(kunci).nilai,
    () => 'tulis',
  )
}

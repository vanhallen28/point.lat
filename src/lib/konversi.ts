import type { PeristiwaKonversi } from '@/modules/iklan/tipe'

/**
 * Mengirim peristiwa konversi (spesifikasi §28) lewat `window.pointKonversi`, fungsi dari skrip sebaris `skripKonversi`.
 * Tanpa skrip itu (saklar utama mati atau peristiwa nonaktif) tidak terjadi apa-apa. Modul kecil tanpa impor berat,
 * karena dipakai komponen klien (form pembaca, kalkulator) yang anggaran JavaScript-nya ketat.
 */
export function kirimKonversi(kunci: PeristiwaKonversi): void {
  ;(window as { pointKonversi?: (k: string) => void }).pointKonversi?.(kunci)
}

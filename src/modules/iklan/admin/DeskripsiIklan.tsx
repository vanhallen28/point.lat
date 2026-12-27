import './iklan.scss'

/**
 * Penjelasan di bawah judul panel Iklan & Ads (`admin.components.elements.Description`). Komponen sendiri, bukan
 * `admin.description`, supaya warnanya memakai teks tema (deskripsi bawaan Payload gagal kontras).
 */
export function DeskripsiIklan() {
  return (
    <p className="iklan-deskripsi">
      Pixel dan tag (Google, Meta, TikTok, dan lainnya), event konversi, verifikasi domain, Google AdSense, dan banner sponsor. Khusus admin.
    </p>
  )
}

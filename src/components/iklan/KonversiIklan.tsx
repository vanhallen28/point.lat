import { dataKonversi, ID_DATA_KONVERSI, skripKonversi } from '@/modules/iklan/konversi'
import type { PengaturanIklan } from '@/modules/iklan/tipe'

/**
 * Event konversi dan penghitung banner sponsor (spesifikasi §28) di akhir `<body>`: data JSON dan skrip sebaris (tanpa
 * berkas JavaScript). Tidak dirender bila saklar utama mati, atau bila tidak ada peristiwa aktif dan banner sponsor.
 */
export function KonversiIklan({ iklan }: { iklan: PengaturanIklan }) {
  if (iklan.utama === false) return null
  const data = dataKonversi(iklan.konversi, iklan.pelacak ?? {})
  const adaSponsor = (iklan.sponsor ?? []).some((b) => b.aktif)
  if (!Object.keys(data.e).length && !adaSponsor) return null
  return (
    <>
      <script type="application/json" id={ID_DATA_KONVERSI} dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
      <script dangerouslySetInnerHTML={{ __html: skripKonversi() }} />
    </>
  )
}

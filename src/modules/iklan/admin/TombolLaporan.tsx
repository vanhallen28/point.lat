import { PATH_ADMIN } from '@/lib/admin'

import { IkonIklan } from './IkonIklan'
import { PATH_LAPORAN_IKLAN } from './path'

import './iklan.scss'

/** Tombol Laporan di kanan atas panel Iklan & Ads (sebelum tombol Simpan): tayangan, klik, dan konversi. */
export function TombolLaporan() {
  return (
    <a className="iklan-laporan-tombol" href={`${PATH_ADMIN}${PATH_LAPORAN_IKLAN}`}>
      <IkonIklan nama="laporan" />
      Laporan
    </a>
  )
}

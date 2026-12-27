import Image from 'next/image'

import { ATRIBUT_SPONSOR } from '@/modules/iklan/konversi'
import type { SlotSponsor } from '@/modules/iklan/tipe'

import gaya from './SlotIklan.module.css'

/**
 * Banner sponsor (spesifikasi §28), server component: gambar bertautan di kotak berukuran tetap (CLS 0), berlabel
 * "Sponsor", tautan `rel="sponsored noopener"` di tab baru. Tidak menunggu persetujuan cookie karena tidak memuat skrip
 * atau cookie pihak ketiga; tayangan dan klik dihitung skrip konversi lewat atribut `data-sponsor`.
 */
export function BannerSponsor({ slot, className }: { slot: SlotSponsor; className?: string }) {
  return (
    <div className={className ? `${gaya.sponsor} ${className}` : gaya.sponsor} data-lebar={slot.lebar}>
      <p className={gaya.label}>Sponsor</p>
      <a
        href={slot.tautan}
        target="_blank"
        rel="sponsored noopener"
        className={gaya.kotakSponsor}
        style={{ width: slot.lebar, aspectRatio: `${slot.lebar} / ${slot.tinggi}` }}
        {...{ [ATRIBUT_SPONSOR]: slot.id }}
      >
        <Image
          src={slot.gambar.src}
          alt={slot.gambar.alt ? `${slot.gambar.alt} (sponsor ${slot.nama}, buka di tab baru)` : `Sponsor ${slot.nama}, buka di tab baru`}
          width={slot.lebar}
          height={slot.tinggi}
          sizes={`${slot.lebar}px`}
        />
      </a>
    </div>
  )
}

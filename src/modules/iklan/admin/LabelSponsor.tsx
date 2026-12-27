'use client'

import { useRowLabel } from '@payloadcms/ui'

import { LABEL_POSISI_SINGKAT, type PosisiIklan } from '../tipe'

/** Label baris banner sponsor: nama, posisi, dan masa tayang, supaya daftar yang dilipat tetap terbaca. */
export function LabelSponsor() {
  const { data, rowNumber } = useRowLabel<{ nama?: string; aktif?: boolean; posisi?: PosisiIklan; mulai?: string; selesai?: string }>()
  const nama = data?.nama?.trim() || `Banner ${(rowNumber ?? 0) + 1}`
  const posisi = data?.posisi ? LABEL_POSISI_SINGKAT[data.posisi] : null
  const tanggal = (v?: string) => (v ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(new Date(v)) : null)
  const masa = data?.mulai || data?.selesai ? `${tanggal(data?.mulai) ?? 'sekarang'} sampai ${tanggal(data?.selesai) ?? 'tanpa batas'}` : null
  return <span>{[nama, posisi, masa, data?.aktif === false ? 'nonaktif' : null].filter(Boolean).join(' · ')}</span>
}

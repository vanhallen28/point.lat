import type { UIFieldServerProps } from 'payload'

import { urlAdmin } from '@/lib/admin'

import { SLUG_KEBIJAKAN_PRIVASI } from '../aturan'
import { kebijakanPrivasiTerbit } from '../data'
import { RingkasanStatusKlien } from './RingkasanStatusKlien'

/**
 * Ringkasan di tab Status (field `ui`, server component): status halaman Kebijakan Privasi dibaca di server, sisanya
 * dihitung di klien dari isian form, jadi ikut berubah saat pemilik mengetik sebelum menyimpan.
 */
export async function RingkasanStatus({ payload }: UIFieldServerProps) {
  const kebijakan = await kebijakanPrivasiTerbit(payload)
  const { docs } = await payload.find({ collection: 'halaman', where: { slug: { equals: SLUG_KEBIJAKAN_PRIVASI } }, limit: 1, depth: 0, draft: true })
  const href = docs[0] ? urlAdmin.dokumen('halaman', docs[0].id) : urlAdmin.buat('halaman')
  return <RingkasanStatusKlien kebijakanTerbit={kebijakan} hrefKebijakan={href} />
}

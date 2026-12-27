import type { CollectionConfig } from 'payload'

import { isAdmin, nobody } from '@/access'
import { endpointCatatIklan } from '@/modules/iklan/endpoint'
import { JENIS_HITUNGAN } from '@/modules/iklan/laporan'

/**
 * Hitungan harian panel Iklan & Ads (spesifikasi §28): tayangan dan klik banner sponsor dan event konversi per hari WIB,
 * ditambah satu per kiriman beacon (`INSERT ... ON CONFLICT DO UPDATE`). Dibaca halaman Laporan; tanpa data pembaca.
 */
export const IklanHarian: CollectionConfig = {
  slug: 'iklan-harian',
  labels: { singular: 'Hitungan iklan', plural: 'Hitungan iklan' },
  defaultSort: '-tanggal',
  admin: { useAsTitle: 'tanggal', group: 'Tampilan', hidden: true },
  access: { read: isAdmin, create: nobody, update: nobody, delete: isAdmin },
  indexes: [{ fields: ['tanggal', 'jenis', 'kunci'], unique: true }],
  endpoints: [endpointCatatIklan],
  fields: [
    { name: 'tanggal', type: 'text', required: true, index: true, admin: { description: 'YYYY-MM-DD, WIB.' } },
    {
      name: 'jenis',
      type: 'select',
      required: true,
      options: JENIS_HITUNGAN.map((value) => ({ value, label: { tayang: 'Tayangan banner', klik: 'Klik banner', konversi: 'Event konversi' }[value] })),
    },
    { name: 'kunci', type: 'text', required: true, admin: { description: 'Id banner sponsor atau kunci peristiwa konversi.' } },
    { name: 'nama', type: 'text' },
    { name: 'jumlah', type: 'number', required: true, defaultValue: 0 },
  ],
}

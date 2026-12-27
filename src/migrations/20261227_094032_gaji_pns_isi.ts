import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

import { seedTools } from '@/seed/tools'

/**
 * v1.8.0: kalkulator Gaji PNS langsung terbit di situs yang sudah berisi (pilar Uang & Karier ada). Terpisah dari
 * migrasi `gaji_pns` karena Postgres menolak nilai enum baru dipakai di transaksi yang menambahkannya. Database kosong
 * (CI) dilewati: isinya dibuat `npm run seed`. Aman diulang: parameter dan tools yang sudah ada tidak ditimpa.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const { totalDocs } = await payload.count({ collection: 'pilar', where: { slug: { equals: 'uang-karier' } }, req })
  if (totalDocs === 0) return
  const { tools, parameter } = await seedTools(payload, { toolId: 'gaji-pns', terbit: true, req })
  payload.logger.info(`Migrasi gaji_pns_isi: ${tools} tools terbit, ${parameter} parameter dibuat.`)
}

/** Isi dihapus supaya nilai enum `gaji-pns` bisa dicabut oleh `down` migrasi `gaji_pns`. */
export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await payload.delete({ collection: 'tools', where: { toolId: { equals: 'gaji-pns' } }, req })
  await payload.delete({ collection: 'parameter-tools', where: { toolId: { equals: 'gaji-pns' } }, req })
}

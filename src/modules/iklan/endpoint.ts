import type { Endpoint, Payload } from 'payload'

import { apakahBot } from '@/modules/kunjungan/aturan'

import { ambilIklan } from './data'
import { bacaKirimanIklan, catatIklan, MAKS_ISIAN_CATAT, namaHitungan } from './laporan'
import type { PengaturanIklan } from './tipe'

const selesai = () => new Response(null, { status: 204 })

/** Nama cookie login Payload: tayangan dan klik oleh pengguna admin yang sedang masuk tidak dihitung. */
const KUKI_MASUK = /(^|;\s*)payload-token=/

/** Pengaturan dibaca paling sering sekali per menit per instance, supaya beacon tidak membebani database. */
const SEMENIT = 60_000
let simpanan: { kapan: number; p: PengaturanIklan } | null = null

async function pengaturan(payload: Payload): Promise<PengaturanIklan> {
  if (simpanan && Date.now() - simpanan.kapan < SEMENIT) return simpanan.p
  const p = await ambilIklan(payload)
  simpanan = { kapan: Date.now(), p }
  return p
}

/** Untuk tes: lupakan pengaturan yang tersimpan sementara. */
export function lupakanPengaturanCatat(): void {
  simpanan = null
}

/**
 * `POST /api/iklan-harian/catat`: beacon skrip konversi (spesifikasi §28), terbuka tanpa login, selalu 204. Kiriman
 * diabaikan bila dari situs lain (`Sec-Fetch-Site`), lebih dari 256 byte atau cacat, dari bot atau pengguna admin yang
 * masuk, atau kuncinya bukan peristiwa aktif atau banner sponsor aktif. Tanpa IP, cookie, atau data pembaca: hanya
 * hitungan per hari.
 */
export const endpointCatatIklan: Endpoint = {
  path: '/catat',
  method: 'post',
  handler: async (req) => {
    const asal = req.headers.get('sec-fetch-site')
    if (asal && asal !== 'same-origin') return selesai()
    if (Number(req.headers.get('content-length') ?? 0) > MAKS_ISIAN_CATAT) return selesai()
    if (apakahBot(req.headers.get('user-agent') ?? '')) return selesai()
    if (KUKI_MASUK.test(req.headers.get('cookie') ?? '')) return selesai()
    const kiriman = bacaKirimanIklan((await req.text?.().catch(() => '')) ?? '')
    if (!kiriman) return selesai()
    try {
      const nama = namaHitungan(await pengaturan(req.payload), kiriman.jenis, kiriman.kunci)
      if (nama) await catatIklan(req.payload, { ...kiriman, nama })
    } catch (galat) {
      req.payload.logger.error({ err: galat }, 'Hitungan iklan gagal dicatat')
    }
    return selesai()
  },
}

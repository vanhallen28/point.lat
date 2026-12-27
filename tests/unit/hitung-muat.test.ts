import { describe, expect, it } from 'vitest'

import { TOOL_IDS } from '@/lib/konstanta'
import { hitung, siapkanKalkulator } from '@/modules/hitung'
import { muatPenghitung } from '@/modules/hitung/muat'
import { PARAMETER_AWAL } from '@/seed/parameter-tools'

const TANGGAL = '2026-12-27'

describe('muatPenghitung (rumus per halaman di browser)', () => {
  it.each(TOOL_IDS)('%s: hasilnya sama dengan `hitung` di server', async (toolId) => {
    const { contoh } = siapkanKalkulator(toolId, PARAMETER_AWAL, TANGGAL)
    const hasil = (await muatPenghitung(toolId))(contoh, TANGGAL, PARAMETER_AWAL)
    expect(hasil.ok).toBe(true)
    expect(hasil).toEqual(hitung(toolId, contoh, TANGGAL, PARAMETER_AWAL))
  })
})

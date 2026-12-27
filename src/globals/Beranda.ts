import type { GlobalConfig } from 'payload'

import { anyone, isAdmin } from '@/access'
import { pratinjauLangsung } from '@/modules/pratinjau/config'
import { blokBeranda } from '@/blocks/beranda'
import { revalidasiBeranda } from '@/hooks/revalidasiPublik'

export const Beranda: GlobalConfig = {
  slug: 'beranda',
  label: 'Beranda',
  admin: {
    group: 'Tampilan',
    // Pratinjau langsung di samping form; teksnya bisa disunting langsung (spesifikasi §29).
    livePreview: pratinjauLangsung('beranda'),
    components: { elements: { beforeDocumentControls: ['@/modules/pratinjau/admin/PratinjauLangsung#PratinjauLangsung'] } },
  },
  access: { read: anyone, update: isAdmin },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [revalidasiBeranda] },
  fields: [{ name: 'tataLetak', type: 'blocks', label: 'Tata letak', blocks: blokBeranda }],
}

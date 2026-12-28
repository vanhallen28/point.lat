import { createServerFeature } from '@payloadcms/richtext-lexical'

/**
 * Tombol "Gambar" di toolbar atas editor isi artikel (spesifikasi §30): menyisipkan blok `gambar` di posisi kursor.
 * Butuh `BlocksFeature` dengan blok itu dan `FixedToolbarFeature` di editor yang sama.
 */
export const TombolGambarFeature = createServerFeature({
  feature: { ClientFeature: '@/modules/media/admin/TombolGambarKlien#TombolGambarKlien' },
  key: 'tombolGambar',
})

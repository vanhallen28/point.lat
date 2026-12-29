import { createServerFeature } from '@payloadcms/richtext-lexical'

/**
 * Editor isi artikel bergaya CMS Aliya Syifaa (spesifikasi §31): toolbar tombol langsung, tampilan Tulis, Pratinjau,
 * Berdampingan, dan pratinjau seperti di situs. Hanya antarmuka admin; isi tetap disimpan sebagai Lexical yang sama.
 * Butuh `BlocksFeature` dengan blok artikel (callout, embedTool, tabelPerbandingan, embedVideo, gambar) di editor yang sama.
 */
export const EditorArtikelFeature = createServerFeature({
  feature: { ClientFeature: '@/modules/editor/admin/FiturEditorKlien#FiturEditorKlien' },
  key: 'editorArtikel',
})

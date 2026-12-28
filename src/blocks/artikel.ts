import type { Block, NumberFieldSingleValidation } from 'payload'

import { masalahPotong, putaranSah, type EditGambar } from '@/modules/media/edit'

export const BlokCallout: Block = {
  slug: 'callout',
  interfaceName: 'BlokCallout',
  labels: { singular: 'Callout', plural: 'Callout' },
  fields: [
    {
      name: 'gaya',
      type: 'select',
      required: true,
      defaultValue: 'info',
      options: [
        { label: 'Info', value: 'info' },
        { label: 'Tips', value: 'tips' },
        { label: 'Peringatan', value: 'peringatan' },
      ],
    },
    { name: 'judul', type: 'text' },
    { name: 'isi', type: 'textarea', required: true },
  ],
}

export const BlokEmbedTool: Block = {
  slug: 'embedTool',
  interfaceName: 'BlokEmbedTool',
  labels: { singular: 'Embed tool', plural: 'Embed tool' },
  fields: [{ name: 'tool', type: 'relationship', relationTo: 'tools', required: true }],
}

export const BlokEmbedVideo: Block = {
  slug: 'embedVideo',
  interfaceName: 'BlokEmbedVideo',
  labels: { singular: 'Embed video', plural: 'Embed video' },
  fields: [{ name: 'video', type: 'relationship', relationTo: 'video', required: true }],
}

export const BlokTabelPerbandingan: Block = {
  slug: 'tabelPerbandingan',
  interfaceName: 'BlokTabelPerbandingan',
  labels: { singular: 'Tabel perbandingan', plural: 'Tabel perbandingan' },
  fields: [
    { name: 'judul', type: 'text' },
    {
      name: 'kolom',
      type: 'array',
      required: true,
      minRows: 2,
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    {
      name: 'baris',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        {
          name: 'sel',
          type: 'array',
          required: true,
          fields: [{ name: 'teks', type: 'text', required: true }],
        },
      ],
    },
  ],
}

const validasiPutar: NumberFieldSingleValidation = (nilai) =>
  nilai === null || nilai === undefined || putaranSah(nilai) || 'Putaran gambar hanya 0, 90, 180, atau 270 derajat.'

/** Potongan diperiksa utuh dari field pertama grupnya (`siblingData` = grup `potong`). */
const validasiPotong: NumberFieldSingleValidation = (_nilai, { siblingData }) =>
  masalahPotong(siblingData as EditGambar['potong']) ?? true

const angkaPotong = (name: 'x' | 'y' | 'lebar' | 'tinggi') =>
  ({ name, type: 'number', min: 0, max: 1, ...(name === 'x' ? { validate: validasiPotong } : {}) }) as const

/**
 * Gambar di isi artikel (spesifikasi §30): media, putar dan potong per pemakaian (URL Cloudinary, file asli tetap),
 * ukuran dan posisi (kiri atau kanan dengan teks mengalir di layar lebar), keterangan dan teks alternatif khusus artikel
 * ini. Putar dan potong diatur editor visual `EditorGambar`; field angkanya tersembunyi.
 */
export const BlokGambar: Block = {
  slug: 'gambar',
  interfaceName: 'BlokGambar',
  labels: { singular: 'Gambar', plural: 'Gambar' },
  fields: [
    {
      name: 'gambar',
      type: 'upload',
      relationTo: 'media',
      required: true,
      label: 'Gambar',
      filterOptions: { mimeType: { contains: 'image' } },
      admin: { description: 'Pilih dari Media atau unggah gambar baru. Untuk ukuran Penuh, minimal 1200px lebarnya.' },
    },
    {
      name: 'editorGambar',
      type: 'ui',
      admin: { components: { Field: '@/modules/media/admin/EditorGambar#EditorGambar' } },
    },
    { name: 'putar', type: 'number', defaultValue: 0, admin: { hidden: true }, validate: validasiPutar },
    {
      name: 'potong',
      type: 'group',
      admin: { hidden: true },
      fields: [angkaPotong('x'), angkaPotong('y'), angkaPotong('lebar'), angkaPotong('tinggi')],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'ukuran',
          type: 'select',
          label: 'Ukuran',
          // Tidak wajib: blok dari API (impor, otomasi) tanpa nilai tampil Penuh di tengah, sama dengan bawaan editor.
          defaultValue: 'penuh',
          options: [
            { label: 'Penuh (selebar teks)', value: 'penuh' },
            { label: 'Sedang', value: 'sedang' },
            { label: 'Kecil', value: 'kecil' },
          ],
          admin: { width: '50%', description: 'Di HP semua gambar selebar layar.' },
        },
        {
          name: 'posisi',
          type: 'select',
          label: 'Posisi',
          defaultValue: 'tengah',
          options: [
            { label: 'Tengah', value: 'tengah' },
            { label: 'Kiri, teks di kanan', value: 'kiri' },
            { label: 'Kanan, teks di kiri', value: 'kanan' },
          ],
          admin: { width: '50%', description: 'Kiri atau kanan: gambar Penuh dan Sedang sama-sama setengah lebar teks.' },
        },
      ],
    },
    {
      name: 'keterangan',
      type: 'text',
      label: 'Keterangan',
      admin: { description: 'Tampil di bawah gambar di artikel ini. Kosong: keterangan dari data media. Kredit media tetap tampil.' },
    },
    {
      name: 'alt',
      type: 'text',
      label: 'Teks alternatif',
      admin: { description: 'Untuk pembaca layar dan mesin pencari, khusus di artikel ini. Kosong: teks alternatif dari data media.' },
    },
  ],
}

/** Blok yang bisa disisipkan di tengah isi artikel. */
export const blokArtikel: Block[] = [BlokGambar, BlokCallout, BlokEmbedTool, BlokEmbedVideo, BlokTabelPerbandingan]

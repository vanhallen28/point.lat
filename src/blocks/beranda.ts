import type { Block } from 'payload'

export const BlokHeroBeranda: Block = {
  slug: 'heroBeranda',
  interfaceName: 'BlokHeroBeranda',
  labels: { singular: 'Hero beranda', plural: 'Hero beranda' },
  fields: [
    { name: 'judul', type: 'text', required: true, defaultValue: 'Intinya dulu.' },
    { name: 'subjudul', type: 'textarea' },
    { name: 'placeholderCari', type: 'text', defaultValue: 'misal: cara hitung THR' },
  ],
}

export const BlokMozaikPilihan: Block = {
  slug: 'mozaikPilihan',
  interfaceName: 'BlokMozaikPilihan',
  labels: { singular: 'Mozaik pilihan redaksi', plural: 'Mozaik pilihan redaksi' },
  fields: [
    { name: 'judul', type: 'text' },
    {
      // Artikel hero (spesifikasi §29): kartu paling besar di bawah judul beranda, bisa diganti dari Pratinjau langsung.
      name: 'artikelUtama',
      type: 'relationship',
      relationTo: 'artikel',
      label: 'Artikel hero',
      // Hanya artikel terbit yang ditawarkan (v1.10.1: pemilik sempat memilih draf paket yang judulnya mirip artikel terbit,
      // dan mozaik tidak tampil). Validasi bawaan Payload ikut memeriksa filterOptions; diganti supaya Artikel hero yang
      // kemudian ditarik dari terbit tidak menahan simpan Beranda (kartu besar kembali ke artikel pertama daftar).
      filterOptions: { _status: { equals: 'published' } },
      validate: () => true as const,
      admin: {
        description:
          'Kartu paling besar di bawah judul beranda. Hanya artikel yang sudah terbit. Kosong: artikel pertama di daftar Artikel yang sudah terbit. Bisa juga diganti dari Pratinjau langsung dengan mengeklik kartunya.',
      },
    },
    {
      name: 'artikel',
      type: 'relationship',
      relationTo: 'artikel',
      hasMany: true,
      required: true,
      minRows: 1,
      maxRows: 5,
      admin: {
        description:
          'Kartu lain di mozaik. Artikel draf boleh dipilih, tetapi baru tampil setelah terbit. Bila Artikel hero kosong, artikel terbit pertama tampil paling besar. Bersama Artikel hero, paling banyak 5 kartu tampil.',
      },
    },
    {
      name: 'tampilkanTools',
      type: 'checkbox',
      label: 'Tampilkan kotak "Hitung sendiri"',
      defaultValue: true,
      admin: { description: 'Daftar kalkulator terbit di baris kedua mozaik.' },
    },
  ],
}

export const BlokStripVideo: Block = {
  slug: 'stripVideo',
  interfaceName: 'BlokStripVideo',
  labels: { singular: 'Strip video', plural: 'Strip video' },
  fields: [
    { name: 'judul', type: 'text', defaultValue: 'Intinya dalam 45 detik' },
    { name: 'video', type: 'relationship', relationTo: 'video', hasMany: true, maxRows: 4 },
  ],
}

export const BlokPalingDibaca: Block = {
  slug: 'palingDibaca',
  interfaceName: 'BlokPalingDibaca',
  labels: { singular: 'Paling dicari', plural: 'Paling dicari' },
  fields: [
    {
      name: 'judul',
      type: 'text',
      defaultValue: 'Paling dicari pekan ini',
      admin: {
        description:
          'Diisi artikel dengan klik Google terbanyak 7 hari terakhir (disinkron harian). Bila datanya belum cukup untuk semua tempat, blok ini menampilkan tulisan terbaru dengan judul "Tulisan terbaru".',
      },
    },
    { name: 'jumlah', type: 'number', defaultValue: 4, min: 1, max: 10 },
  ],
}

export const BlokNewsletter: Block = {
  slug: 'newsletterBlok',
  interfaceName: 'BlokNewsletter',
  labels: { singular: 'Newsletter', plural: 'Newsletter' },
  fields: [
    { name: 'judul', type: 'text', defaultValue: 'Intinya, tiap Senin.' },
    { name: 'teks', type: 'textarea' },
  ],
}

export const BlokSlotIklan: Block = {
  slug: 'slotIklan',
  interfaceName: 'BlokSlotIklan',
  labels: { singular: 'Slot iklan', plural: 'Slot iklan' },
  fields: [
    {
      name: 'idSlot',
      type: 'text',
      required: true,
      admin: { description: 'ID slot di global Iklan dengan posisi Beranda. Slot yang tidak aktif tidak ditampilkan.' },
    },
  ],
}

export const BlokBarisRubrik: Block = {
  slug: 'barisRubrik',
  interfaceName: 'BlokBarisRubrik',
  labels: { singular: 'Baris rubrik', plural: 'Baris rubrik' },
  fields: [
    {
      name: 'pilar',
      type: 'relationship',
      relationTo: 'pilar',
      hasMany: true,
      admin: {
        description:
          'Satu baris per pilar berisi tulisan terbarunya. Kosongkan untuk semua pilar sesuai urutan pilar. Pilar tanpa tulisan terbit tidak ditampilkan.',
      },
    },
    { name: 'jumlah', type: 'number', defaultValue: 4, min: 2, max: 8, admin: { description: 'Jumlah tulisan per pilar.' } },
  ],
}

export const BlokStripTools: Block = {
  slug: 'stripTools',
  interfaceName: 'BlokStripTools',
  labels: { singular: 'Strip kalkulator', plural: 'Strip kalkulator' },
  fields: [
    { name: 'judul', type: 'text', defaultValue: 'Hitung sendiri' },
    { name: 'teks', type: 'textarea', defaultValue: 'Kalkulator dengan rumus dan sumber aturannya, gratis dan tanpa daftar.' },
  ],
}

/** Blok yang menyusun beranda. Urutannya bisa diubah editor. */
export const blokBeranda: Block[] = [
  BlokHeroBeranda,
  BlokMozaikPilihan,
  BlokStripVideo,
  BlokPalingDibaca,
  BlokBarisRubrik,
  BlokStripTools,
  BlokNewsletter,
  BlokSlotIklan,
]

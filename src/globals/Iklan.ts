import type { Field, GlobalConfig, PayloadRequest, Tab } from 'payload'

import { anyone, isAdmin, isAdminField } from '@/access'
import { revalidasiIklan } from '@/hooks/revalidasiPublik'
import { pratinjauLangsung } from '@/modules/pratinjau/config'
import {
  PARAGRAF_IKLAN,
  validasiAdsTxt,
  validasiDaftarSlot,
  validasiIdPenerbit,
  validasiIdSlot,
  validasiTampilkanIklan,
  validasiUnit,
} from '@/modules/iklan/aturan'
import { kebijakanPrivasiTerbit } from '@/modules/iklan/data'
import {
  FIELD_PERISTIWA,
  KETERANGAN_PERISTIWA,
  LABEL_PERISTIWA,
  NAMA_BAWAAN,
  validasiEventX,
  validasiKonversiLinkedin,
  validasiLabelAds,
  validasiNamaEvent,
} from '@/modules/iklan/konversi'
import { LABEL_PLATFORM, POLA_PLATFORM, validasiIdPlatform } from '@/modules/iklan/pelacak'
import { validasiMasaSponsor, validasiTautanSponsor } from '@/modules/iklan/sponsor'
import { BAGIAN_IKLAN, type KunciBagian } from '@/modules/iklan/bagian'
import { LABEL_POSISI_IKLAN, LABEL_UKURAN_IKLAN, PERISTIWA_KONVERSI, POSISI_IKLAN, UKURAN_IKLAN, type PlatformPelacak } from '@/modules/iklan/tipe'
import { INFO_VERIFIKASI, LAYANAN_VERIFIKASI, validasiKodeVerifikasi } from '@/modules/iklan/verifikasi'
import { validasiKuki } from '@/modules/sematan/aturan'
import { JENIS_SEMATAN, LABEL_JENIS_SEMATAN, LABEL_POSISI_SEMATAN, MAKS_KODE, POSISI_SEMATAN } from '@/modules/sematan/tipe'

/** Kepala kartu di awal setiap tab: ikon, judul, dan penjelasan bagian (komponen `KepalaBagian`). */
function kepala(kunci: KunciBagian): Field {
  return {
    name: `kepala_${kunci}`,
    type: 'ui',
    admin: { components: { Field: { path: '@/modules/iklan/admin/KepalaBagian#KepalaBagian', clientProps: { kunci } } } },
  }
}

/** Tab panel: label dari `BAGIAN_IKLAN`, diawali kepala kartu. Tab tanpa `name`, jadi field tetap di tingkat atas. */
function tab(kunci: KunciBagian, fields: Field[]): Tab {
  return { label: BAGIAN_IKLAN[kunci].label, fields: [kepala(kunci), ...fields] }
}

/** Field ID satu layanan pelacak. */
function idLayanan(name: string, platform: PlatformPelacak, label: string): Field {
  return {
    name,
    type: 'text',
    label,
    validate: (nilai: unknown) => validasiIdPlatform(platform, nilai),
    admin: { placeholder: POLA_PLATFORM[platform].contoh, width: '50%' },
  }
}

/** Grup satu peristiwa konversi: saklar dan nama event per layanan (kosong = nama bawaan atau tidak dikirim). */
function grupEvent(kunci: (typeof PERISTIWA_KONVERSI)[number]): Field {
  const bawaan = NAMA_BAWAAN[kunci]
  return {
    name: FIELD_PERISTIWA[kunci],
    type: 'group',
    label: LABEL_PERISTIWA[kunci],
    admin: { className: 'iklan-event' },
    fields: [
      { name: 'aktif', type: 'checkbox', label: `Kirim dan hitung: ${KETERANGAN_PERISTIWA[kunci]}`, defaultValue: false },
      {
        type: 'row',
        fields: [
          { name: 'ga4', type: 'text', label: 'Nama event Google', validate: validasiNamaEvent, admin: { placeholder: bawaan.ga4, width: '33%' } },
          { name: 'meta', type: 'text', label: 'Nama event Meta', validate: validasiNamaEvent, admin: { placeholder: bawaan.meta, width: '33%' } },
          { name: 'tiktok', type: 'text', label: 'Nama event TikTok', validate: validasiNamaEvent, admin: { placeholder: bawaan.tiktok, width: '33%' } },
        ],
      },
      {
        type: 'row',
        fields: [
          { name: 'labelAds', type: 'text', label: 'Label konversi Google Ads', validate: validasiLabelAds, admin: { placeholder: 'Opsional', width: '33%' } },
          { name: 'linkedin', type: 'text', label: 'ID konversi LinkedIn', validate: validasiKonversiLinkedin, admin: { placeholder: 'Opsional', width: '33%' } },
          { name: 'x', type: 'text', label: 'ID event X', validate: validasiEventX, admin: { placeholder: 'Opsional', width: '33%' } },
        ],
      },
    ],
  }
}

/**
 * Panel Iklan & Ads (spesifikasi §11 dan §28), satu halaman untuk semua yang dimuat situs demi iklan dan pengukuran:
 * saklar utama, pixel dan tag (Google, Meta, TikTok, platform lain), kode khusus, event konversi, verifikasi domain,
 * teks persetujuan cookie, Google AdSense, dan banner sponsor. Tab tampil sebagai menu kiri berikon (`iklan.scss`).
 * Semua isinya publik (ID tampil di kode halaman), kecuali Kode khusus yang hanya dibaca admin lewat API.
 */
export const Iklan: GlobalConfig = {
  slug: 'iklan',
  label: 'Iklan & Ads',
  admin: {
    group: 'Tampilan',
    // Pratinjau langsung di samping form; judul dan isi banner persetujuan bisa disunting langsung (spesifikasi §29).
    livePreview: pratinjauLangsung('iklan'),
    components: {
      elements: {
        Description: '@/modules/iklan/admin/DeskripsiIklan#DeskripsiIklan',
        beforeDocumentControls: ['@/modules/pratinjau/admin/PratinjauLangsung#PratinjauLangsung', '@/modules/iklan/admin/TombolLaporan#TombolLaporan'],
      },
    },
  },
  access: { read: anyone, update: isAdmin },
  hooks: { afterChange: [revalidasiIklan] },
  fields: [
    {
      type: 'tabs',
      admin: { className: 'iklan-panel' },
      tabs: [
        tab('status', [
          {
            name: 'utama',
            type: 'checkbox',
            label: 'Aktifkan iklan & pelacakan di situs',
            defaultValue: true,
            admin: { className: 'iklan-saklar', description: 'Matikan untuk menghentikan sementara semuanya tanpa menghapus pengaturan.' },
          },
          { name: 'ringkasan', type: 'ui', admin: { components: { Field: '@/modules/iklan/admin/RingkasanStatus#RingkasanStatus' } } },
        ]),
        tab('google', [
          {
            name: 'google',
            type: 'group',
            label: false,
            fields: [
              {
                type: 'row',
                fields: [idLayanan('ga4', 'ga4', 'ID pengukuran Google Analytics 4'), idLayanan('gtm', 'gtm', 'ID kontainer Google Tag Manager')],
              },
              { type: 'row', fields: [idLayanan('ads', 'googleAds', 'ID tag Google Ads')] },
            ],
          },
        ]),
        tab('meta', [{ name: 'meta', type: 'group', label: false, fields: [{ type: 'row', fields: [idLayanan('pixel', 'meta', 'ID Meta Pixel (dataset)')] }] }]),
        tab('tiktok', [{ name: 'tiktok', type: 'group', label: false, fields: [{ type: 'row', fields: [idLayanan('pixel', 'tiktok', 'ID TikTok Pixel')] }] }]),
        tab('lain', [
          {
            name: 'lain',
            type: 'group',
            label: false,
            fields: [
              { type: 'row', fields: [idLayanan('pinterest', 'pinterest', `ID ${LABEL_PLATFORM.pinterest}`), idLayanan('linkedin', 'linkedin', 'Partner ID LinkedIn')] },
              { type: 'row', fields: [idLayanan('x', 'x', `ID ${LABEL_PLATFORM.x}`), idLayanan('snapchat', 'snapchat', `ID ${LABEL_PLATFORM.snapchat}`)] },
              { type: 'row', fields: [idLayanan('clarity', 'clarity', 'ID proyek Microsoft Clarity'), idLayanan('uet', 'uet', 'ID tag UET Microsoft Advertising')] },
            ],
          },
        ]),
        tab('kode', [
          {
            name: 'kodeKhusus',
            type: 'array',
            label: 'Daftar kode',
            labels: { singular: 'Kode', plural: 'Kode' },
            // Kode yang belum aktif tidak perlu terbaca lewat API publik; situs membacanya di server.
            access: { read: isAdminField },
            admin: { initCollapsed: false, components: { RowLabel: '@/modules/sematan/admin/LabelBaris#LabelBaris' } },
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'nama', type: 'text', required: true, admin: { width: '50%', placeholder: 'Misalnya Widget chat' } },
                  { name: 'aktif', type: 'checkbox', defaultValue: true, admin: { width: '50%', style: { alignSelf: 'center' } } },
                ],
              },
              {
                type: 'row',
                fields: [
                  {
                    name: 'posisi',
                    type: 'select',
                    required: true,
                    defaultValue: 'head',
                    options: POSISI_SEMATAN.map((value) => ({ value, label: LABEL_POSISI_SEMATAN[value] })),
                    admin: { width: '50%' },
                  },
                  {
                    name: 'jenis',
                    type: 'select',
                    required: true,
                    defaultValue: 'persetujuan',
                    options: JENIS_SEMATAN.map((value) => ({ value, label: LABEL_JENIS_SEMATAN[value] })),
                    admin: { width: '50%' },
                  },
                ],
              },
              {
                name: 'kuki',
                type: 'text',
                label: 'Cookie yang dipakai',
                validate: (value: unknown) => validasiKuki(value),
                admin: { placeholder: '_ga, _ga_*, _fbp' },
              },
              { name: 'kode', type: 'code', label: 'Kode HTML', required: true, maxLength: MAKS_KODE, admin: { language: 'html' } },
            ],
          },
        ]),
        tab('konversi', [{ name: 'konversi', type: 'group', label: false, fields: PERISTIWA_KONVERSI.map(grupEvent) }]),
        tab('verifikasi', [
          {
            name: 'verifikasi',
            type: 'group',
            label: false,
            fields: LAYANAN_VERIFIKASI.map((k) => ({
              name: k,
              type: 'text' as const,
              label: INFO_VERIFIKASI[k].label,
              validate: validasiKodeVerifikasi,
              admin: { placeholder: INFO_VERIFIKASI[k].contoh },
            })),
          },
        ]),
        tab('persetujuan', [
          {
            name: 'persetujuan',
            type: 'group',
            label: false,
            fields: [
              { name: 'judul', type: 'text', label: 'Judul banner', maxLength: 60 },
              { name: 'isi', type: 'textarea', label: 'Isi banner', maxLength: 600 },
            ],
          },
          { name: 'pratinjauBanner', type: 'ui', admin: { components: { Field: '@/modules/iklan/admin/PratinjauBanner#PratinjauBanner' } } },
        ]),
        tab('adsense', [
          { name: 'petunjuk', type: 'ui', admin: { components: { Field: '@/modules/iklan/admin/PetunjukIklan#PetunjukIklan' } } },
          {
            // Satu kartu untuk saklar, ID penerbit, dan mode uji (row hanya tata letak, kolom database tetap).
            type: 'row',
            fields: [
              {
                name: 'aktif',
                type: 'checkbox',
                label: 'Tampilkan iklan AdSense',
                defaultValue: false,
                admin: { width: '100%' },
                // Keputusan pemilik: banner menautkan Kebijakan Privasi, jadi saklar ditolak selama halaman itu belum terbit.
                validate: async (nilai: unknown, { req }: { req: PayloadRequest }) =>
                  validasiTampilkanIklan(nilai, nilai === true && (await kebijakanPrivasiTerbit(req.payload, req))),
              },
              {
                name: 'penyedia',
                type: 'select',
                label: 'Penyedia iklan',
                required: true,
                defaultValue: 'adsense',
                options: [{ label: 'Google AdSense', value: 'adsense' }],
                admin: { hidden: true },
              },
              {
                name: 'idPenerbit',
                type: 'text',
                label: 'ID penerbit AdSense (ca-pub-...)',
                validate: (nilai: unknown, { siblingData }: { siblingData: Partial<{ aktif: boolean }> }) => validasiIdPenerbit(nilai, siblingData?.aktif),
                admin: { placeholder: 'ca-pub-0000000000000000', width: '100%' },
              },
              {
                name: 'modeUji',
                type: 'checkbox',
                label: 'Mode uji: minta iklan uji (data-adtest), bukan tayangan sungguhan',
                defaultValue: false,
                admin: { width: '100%' },
              },
            ],
          },
          {
            name: 'slot',
            type: 'array',
            label: 'Slot iklan',
            labels: { singular: 'Slot', plural: 'Slot' },
            // Label baris: ID slot dan posisi ("beranda-samping · Beranda"), bukan "Slot 01".
            admin: { components: { RowLabel: '@/modules/iklan/admin/LabelSlot#LabelSlot' } },
            validate: (nilai: unknown) => validasiDaftarSlot(nilai),
            fields: [
              // Bukan `id`: nama itu dipakai Payload sebagai kunci baris array.
              { name: 'idSlot', type: 'text', label: 'ID slot', required: true, validate: (nilai: unknown) => validasiIdSlot(nilai) },
              {
                name: 'posisi',
                type: 'select',
                label: 'Posisi',
                required: true,
                options: POSISI_IKLAN.map((value) => ({ value, label: LABEL_POSISI_IKLAN[value] })),
              },
              {
                name: 'setelahParagraf',
                type: 'number',
                label: 'Setelah paragraf ke',
                min: PARAGRAF_IKLAN.min,
                max: PARAGRAF_IKLAN.maks,
                defaultValue: PARAGRAF_IKLAN.bawaan,
                admin: { condition: (_, slot) => slot?.posisi === 'artikel-tengah' },
              },
              {
                name: 'ukuran',
                type: 'select',
                label: 'Ukuran',
                required: true,
                defaultValue: 'persegi',
                options: UKURAN_IKLAN.map((value) => ({ value, label: LABEL_UKURAN_IKLAN[value] })),
              },
              { name: 'unit', type: 'text', label: 'Unit iklan (angka data-ad-slot)', required: true, validate: (nilai: unknown) => validasiUnit(nilai) },
              { name: 'aktif', type: 'checkbox', label: 'Aktif', defaultValue: true },
            ],
          },
          {
            name: 'adsTxtTambahan',
            type: 'textarea',
            label: 'Baris ads.txt tambahan',
            validate: (nilai: unknown) => validasiAdsTxt(nilai),
          },
          { name: 'pratinjauAdsTxt', type: 'ui', admin: { components: { Field: '@/modules/iklan/admin/PratinjauAdsTxt#PratinjauAdsTxt' } } },
        ]),
        tab('sponsor', [
          {
            name: 'bannerSponsor',
            type: 'array',
            label: 'Banner sponsor',
            labels: { singular: 'Banner', plural: 'Banner' },
            admin: { initCollapsed: true, components: { RowLabel: '@/modules/iklan/admin/LabelSponsor#LabelSponsor' } },
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'nama', type: 'text', label: 'Nama sponsor', required: true, maxLength: 80, admin: { width: '50%' } },
                  { name: 'aktif', type: 'checkbox', label: 'Aktif', defaultValue: true, admin: { width: '50%', style: { alignSelf: 'center' } } },
                ],
              },
              {
                name: 'gambar',
                type: 'upload',
                relationTo: 'media',
                label: 'Gambar banner',
                required: true,
                filterOptions: { mimeType: { contains: 'image' } },
              },
              { name: 'tautan', type: 'text', label: 'Tautan tujuan', required: true, validate: (nilai: unknown) => validasiTautanSponsor(nilai), admin: { placeholder: 'https://contoh.com/promo' } },
              {
                type: 'row',
                fields: [
                  {
                    name: 'posisi',
                    type: 'select',
                    label: 'Posisi',
                    required: true,
                    defaultValue: 'artikel-akhir',
                    options: POSISI_IKLAN.map((value) => ({ value, label: LABEL_POSISI_IKLAN[value] })),
                    admin: { width: '50%' },
                  },
                  {
                    name: 'ukuran',
                    type: 'select',
                    label: 'Ukuran',
                    required: true,
                    defaultValue: 'persegi',
                    options: UKURAN_IKLAN.map((value) => ({ value, label: LABEL_UKURAN_IKLAN[value] })),
                    admin: { width: '50%' },
                  },
                ],
              },
              {
                name: 'idSlot',
                type: 'text',
                label: 'ID blok Slot iklan di Beranda',
                validate: (nilai: unknown, { siblingData }: { siblingData: Partial<{ posisi: string }> }) =>
                  siblingData?.posisi !== 'beranda' || (typeof nilai === 'string' && nilai.trim() !== '')
                    ? true
                    : 'Isi ID blok Slot iklan di global Beranda tempat banner ini tampil.',
                admin: { condition: (_, banner) => banner?.posisi === 'beranda', placeholder: 'beranda-samping' },
              },
              {
                name: 'setelahParagraf',
                type: 'number',
                label: 'Setelah paragraf ke',
                min: PARAGRAF_IKLAN.min,
                max: PARAGRAF_IKLAN.maks,
                defaultValue: PARAGRAF_IKLAN.bawaan,
                admin: { condition: (_, banner) => banner?.posisi === 'artikel-tengah' },
              },
              {
                type: 'row',
                fields: [
                  { name: 'mulai', type: 'date', label: 'Mulai tayang', admin: { width: '50%', date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' } } },
                  {
                    name: 'selesai',
                    type: 'date',
                    label: 'Selesai tayang',
                    validate: (nilai: unknown, { siblingData }: { siblingData: Partial<{ mulai: unknown }> }) => validasiMasaSponsor(nilai, siblingData?.mulai),
                    admin: { width: '50%', date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' } },
                  },
                ],
              },
            ],
          },
        ]),
      ],
    },
    { name: 'barSimpan', type: 'ui', admin: { components: { Field: '@/modules/iklan/admin/BarSimpan#BarSimpan' } } },
  ],
}

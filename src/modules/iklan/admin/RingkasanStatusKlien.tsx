'use client'

import { useAllFormFields } from '@payloadcms/ui'

import { POLA_ID_PENERBIT } from '../aturan'
import { LABEL_PLATFORM, validasiIdPlatform } from '../pelacak'
import { PERISTIWA_KONVERSI, type PlatformPelacak } from '../tipe'
import { FIELD_PERISTIWA } from '../konversi'

type Keadaan = 'nyala' | 'mati' | 'perlu'
type Butir = { nama: string; keadaan: Keadaan; teks: string }

/** Path field ID tiap layanan di global `iklan`. */
const PATH_PLATFORM: Record<PlatformPelacak, string> = {
  ga4: 'google.ga4',
  gtm: 'google.gtm',
  googleAds: 'google.ads',
  meta: 'meta.pixel',
  tiktok: 'tiktok.pixel',
  pinterest: 'lain.pinterest',
  linkedin: 'lain.linkedin',
  x: 'lain.x',
  snapchat: 'lain.snapchat',
  clarity: 'lain.clarity',
  uet: 'lain.uet',
}

const LABEL_KEADAAN: Record<Keadaan, string> = { nyala: 'Nyala', mati: 'Mati', perlu: 'Perlu diatur' }

/** Jumlah baris field array dari state form (Payload menyimpan jumlah baris sebagai angka di nilai field array). */
function jumlahBaris(nilai: unknown): number {
  return typeof nilai === 'number' ? nilai : Array.isArray(nilai) ? nilai.length : 0
}

/** Ringkasan isi panel dari isian form (tab Status). Warna keadaan selalu bersama ikon dan label. */
export function RingkasanStatusKlien({ kebijakanTerbit, hrefKebijakan }: { kebijakanTerbit: boolean; hrefKebijakan: string }) {
  const [fields] = useAllFormFields()
  const nilai = (path: string) => fields[path]?.value
  const utama = nilai('utama') !== false

  const terpasang = (Object.keys(PATH_PLATFORM) as PlatformPelacak[]).filter((p) => {
    const v = nilai(PATH_PLATFORM[p])
    return typeof v === 'string' && v.trim() !== '' && validasiIdPlatform(p, v) === true
  })
  const nKode = jumlahBaris(nilai('kodeKhusus'))
  const kodeAktif = Array.from({ length: nKode }, (_, i) => nilai(`kodeKhusus.${i}.aktif`) !== false).filter(Boolean).length
  const eventAktif = PERISTIWA_KONVERSI.filter((k) => nilai(`konversi.${FIELD_PERISTIWA[k]}.aktif`) === true).length
  const verifikasi = ['google', 'bing', 'meta', 'pinterest', 'yandex'].filter((k) => String(nilai(`verifikasi.${k}`) ?? '').trim() !== '').length
  const idPenerbit = String(nilai('idPenerbit') ?? '').trim()
  const nSlot = jumlahBaris(nilai('slot'))
  const slotAktif = Array.from({ length: nSlot }, (_, i) => nilai(`slot.${i}.aktif`) !== false).filter(Boolean).length
  const adsense = nilai('aktif') === true
  const nSponsor = jumlahBaris(nilai('bannerSponsor'))
  const sponsorAktif = Array.from({ length: nSponsor }, (_, i) => nilai(`bannerSponsor.${i}.aktif`) !== false).filter(Boolean).length

  const butuhKebijakan = terpasang.length > 0 || kodeAktif > 0 || adsense
  const mati = (teks: string): Butir['keadaan'] => (utama ? (teks ? 'nyala' : 'mati') : 'mati')

  const daftar: Butir[] = [
    {
      nama: 'Pixel dan tag',
      keadaan: terpasang.length ? (utama ? (kebijakanTerbit ? 'nyala' : 'perlu') : 'mati') : 'mati',
      teks: terpasang.length ? terpasang.map((p) => LABEL_PLATFORM[p]).join(', ') : 'Belum ada ID yang diisi.',
    },
    { nama: 'Kode khusus', keadaan: mati(kodeAktif ? 'ada' : ''), teks: kodeAktif ? `${kodeAktif} kode aktif dari ${nKode}.` : 'Tidak ada kode aktif.' },
    { nama: 'Event konversi', keadaan: mati(eventAktif ? 'ada' : ''), teks: eventAktif ? `${eventAktif} dari ${PERISTIWA_KONVERSI.length} peristiwa dikirim dan dihitung.` : 'Tidak ada peristiwa aktif.' },
    {
      nama: 'Google AdSense',
      keadaan: !adsense || !utama ? 'mati' : !POLA_ID_PENERBIT.test(idPenerbit) || !slotAktif || !kebijakanTerbit ? 'perlu' : 'nyala',
      teks: adsense ? `${slotAktif} slot aktif${POLA_ID_PENERBIT.test(idPenerbit) ? '' : ', ID penerbit belum benar'}.` : 'Tampilkan iklan AdSense mati.',
    },
    { nama: 'Banner sponsor', keadaan: mati(sponsorAktif ? 'ada' : ''), teks: sponsorAktif ? `${sponsorAktif} banner aktif dari ${nSponsor}.` : 'Tidak ada banner aktif.' },
    { nama: 'Verifikasi domain', keadaan: verifikasi ? 'nyala' : 'mati', teks: verifikasi ? `${verifikasi} kode terpasang di beranda (tidak ikut saklar utama).` : 'Belum ada kode.' },
  ]

  return (
    <section className="iklan-ringkasan" aria-label="Ringkasan panel Iklan & Ads">
      {!utama && <p className="iklan-catatan iklan-catatan--mati">Saklar utama mati: tidak ada pixel, kode khusus, AdSense, banner sponsor, atau event konversi yang dimuat di situs.</p>}
      {utama && butuhKebijakan && !kebijakanTerbit && (
        <p className="iklan-catatan iklan-catatan--perlu">
          Halaman Kebijakan Privasi belum terbit, jadi pixel, kode khusus jenis Butuh persetujuan, dan AdSense belum dimuat. Banner persetujuan cookie
          menautkan halaman itu. <a href={hrefKebijakan}>Buka Kebijakan Privasi</a>
        </p>
      )}
      <dl className="iklan-ringkasan__daftar">
        {daftar.map((b) => (
          <div key={b.nama} className="iklan-ringkasan__baris">
            <dt>{b.nama}</dt>
            <dd>
              <span className={`iklan-tanda iklan-tanda--${b.keadaan}`}>
                <span aria-hidden="true" className="iklan-tanda__ikon" />
                {LABEL_KEADAAN[b.keadaan]}
              </span>
              <span className="iklan-ringkasan__teks">{b.teks}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

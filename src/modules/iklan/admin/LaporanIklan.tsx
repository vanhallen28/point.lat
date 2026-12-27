import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'

import { PATH_ADMIN, urlAdmin } from '@/lib/admin'
import { batasSumbu, teksJumlah, teksPersen, teksTanggal } from '@/modules/pantau/format'
import { bandingkan, bacaPeriode } from '@/modules/redaksi/aturan'
import { Perubahan } from '@/modules/redaksi/admin/Perubahan'

import { ambilIklan } from '../data'
import { ambilLaporan, PERIODE_LAPORAN, type DataLaporan, type TitikHarian } from '../laporan'
import type { StatusSponsor } from '../sponsor'
import { IkonIklan } from './IkonIklan'
import { PATH_LAPORAN_IKLAN } from './path'

import '@/modules/redaksi/admin/redaksi.scss'
import '@/modules/pantau/admin/dashboard.scss'
import './iklan.scss'

const LABEL_STATUS: Record<StatusSponsor | 'dihapus', string> = {
  tayang: 'Tayang',
  terjadwal: 'Terjadwal',
  selesai: 'Selesai',
  nonaktif: 'Nonaktif',
  'belum-lengkap': 'Belum lengkap',
  dihapus: 'Dihapus dari panel',
}

/** Lebar viewBox: cukup untuk 90 batang, dan teks tetap terbaca di HP; tinggi grafik dibatasi CSS di layar lebar. */
const LEBAR = 360
const DASAR = 120
const ATAS = 18

/**
 * Batang konversi per hari (satu seri, skill dataviz): ujung membulat 4 px berdiri di garis dasar, label angka hanya di
 * hari terakhir dan tertinggi, garis bantu redup, tabel tersembunyi untuk pembaca layar, tooltip `<title>`.
 */
function GrafikHarian({ harian }: { harian: TitikHarian[] }) {
  const maks = Math.max(...harian.map((h) => h.konversi), 0)
  const batas = batasSumbu(maks)
  const langkah = LEBAR / harian.length
  const lebarBatang = Math.max(2, Math.min(18, langkah - 2))
  const tertinggi = harian.reduce((m, h, i) => (h.konversi > harian[m].konversi ? i : m), 0)
  const y = (v: number) => DASAR - (v / batas) * (DASAR - ATAS)
  const total = harian.reduce((n, h) => n + h.konversi, 0)
  const ringkasan = `Event konversi per hari, ${teksTanggal(harian[0].tanggal)} sampai ${teksTanggal(harian.at(-1)!.tanggal)}: total ${teksJumlah(total)}.`
  const setiap = Math.max(1, Math.ceil(harian.length / 6))
  return (
    <figure className="redaksi-grafik iklan-grafik">
      <svg viewBox={`0 0 ${LEBAR} 144`} role="img" aria-label={ringkasan} focusable="false">
        {(batas >= 2 ? [batas, batas / 2] : [batas]).map((g) => (
          <g key={g}>
            <line className="redaksi-grafik__bantu" x1={0} x2={LEBAR} y1={y(g)} y2={y(g)} />
            <text className="redaksi-grafik__sumbu" x={0} y={y(g) - 4}>
              {teksJumlah(g)}
            </text>
          </g>
        ))}
        {harian.map((h, i) => {
          const x = i * langkah + (langkah - lebarBatang) / 2
          const atas = y(h.konversi)
          const tinggi = DASAR - atas
          const r = Math.min(4, tinggi / 2, lebarBatang / 2)
          const d =
            tinggi <= 0 ? '' : `M${x},${DASAR}V${atas + r}a${r},${r} 0 0 1 ${r},${-r}h${lebarBatang - 2 * r}a${r},${r} 0 0 1 ${r},${r}V${DASAR}Z`
          const label = h.konversi > 0 && (i === harian.length - 1 || i === tertinggi)
          return (
            <g key={h.tanggal}>
              <rect className="redaksi-grafik__sentuh" x={i * langkah} y={0} width={langkah} height={DASAR}>
                <title>{`${teksTanggal(h.tanggal, true)}: ${teksJumlah(h.konversi)} konversi`}</title>
              </rect>
              {d && <path className="redaksi-grafik__batang" d={d} />}
              {label && (
                <text className="redaksi-grafik__nilai" x={x + lebarBatang / 2} y={atas - 6} textAnchor="middle">
                  {teksJumlah(h.konversi)}
                </text>
              )}
              {(harian.length - 1 - i) % setiap === 0 && (
                <text className="redaksi-grafik__sumbu" x={x + lebarBatang / 2} y={138} textAnchor="middle">
                  {teksTanggal(h.tanggal, true)}
                </text>
              )}
            </g>
          )
        })}
        <line className="redaksi-grafik__dasar" x1={0} x2={LEBAR} y1={DASAR} y2={DASAR} />
      </svg>
      <table className="redaksi-sr">
        <caption>Event konversi per hari</caption>
        <thead>
          <tr>
            <th scope="col">Tanggal</th>
            <th scope="col">Konversi</th>
            <th scope="col">Klik banner</th>
            <th scope="col">Tayangan banner</th>
          </tr>
        </thead>
        <tbody>
          {harian.map((h) => (
            <tr key={h.tanggal}>
              <th scope="row">{teksTanggal(h.tanggal)}</th>
              <td>{teksJumlah(h.konversi)}</td>
              <td>{teksJumlah(h.klik)}</td>
              <td>{teksJumlah(h.tayang)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

function KartuAngka({ label, nilai, aksen, children }: { label: string; nilai: string; aksen: 'biru' | 'hijau' | 'kuning' | 'oranye'; children?: React.ReactNode }) {
  return (
    <section className={`redaksi-kartu redaksi-angka redaksi-angka--${aksen}`} aria-label={label}>
      <h2 className="redaksi-angka__label">{label}</h2>
      <p className="redaksi-angka__nilai">{nilai}</p>
      {children}
    </section>
  )
}

function IsiLaporan({ data }: { data: DataLaporan }) {
  const { total, sebelumnya, periode } = data
  const ket = (n: number) => <p className="redaksi-angka__ket">{`${periode} hari, sebelumnya ${teksJumlah(n)}`}</p>
  return (
    <>
      <div className="redaksi-angka-baris">
        <KartuAngka label="Tayangan banner" nilai={teksJumlah(total.tayang)} aksen="biru">
          <Perubahan b={bandingkan(total.tayang, sebelumnya.tayang)} satuan="tayangan" />
          {ket(sebelumnya.tayang)}
        </KartuAngka>
        <KartuAngka label="Klik banner" nilai={teksJumlah(total.klik)} aksen="hijau">
          <Perubahan b={bandingkan(total.klik, sebelumnya.klik)} satuan="klik" />
          {ket(sebelumnya.klik)}
        </KartuAngka>
        <KartuAngka label="Rasio klik" nilai={total.ctr === null ? '-' : teksPersen(total.ctr)} aksen="kuning">
          <p className="redaksi-angka__ket">Klik dibagi tayangan banner sponsor</p>
        </KartuAngka>
        <KartuAngka label="Event konversi" nilai={teksJumlah(total.konversi)} aksen="oranye">
          <Perubahan b={bandingkan(total.konversi, sebelumnya.konversi)} satuan="konversi" />
          {ket(sebelumnya.konversi)}
        </KartuAngka>
      </div>
      <div className="pantau-kisi iklan-laporan-kisi">
        <section className="pantau-bagian pantau-bagian--lebar" aria-labelledby="iklan-harian">
          <h2 id="iklan-harian">Event konversi per hari</h2>
          <GrafikHarian harian={data.harian} />
        </section>
        <section className="pantau-bagian" aria-labelledby="iklan-banner">
          <h2 id="iklan-banner">Banner sponsor</h2>
          {data.banner.length ? (
            <div className="pantau-gulir" role="region" aria-label="Tayangan dan klik banner sponsor" tabIndex={0}>
              <table className="pantau-tabel">
                <thead>
                  <tr>
                    <th scope="col">Banner</th>
                    <th scope="col">Status</th>
                    <th scope="col">Tayangan</th>
                    <th scope="col">Klik</th>
                    <th scope="col">Rasio klik</th>
                  </tr>
                </thead>
                <tbody>
                  {data.banner.map((b) => (
                    <tr key={b.id}>
                      <th scope="row">
                        {b.nama}
                        {b.posisi ? <span className="iklan-laporan-posisi">{b.posisi}</span> : null}
                      </th>
                      <td>{LABEL_STATUS[b.status]}</td>
                      <td>{teksJumlah(b.tayang)}</td>
                      <td>{teksJumlah(b.klik)}</td>
                      <td>{b.ctr === null ? '-' : teksPersen(b.ctr)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="pantau-kosong">Belum ada banner sponsor. Tambahkan di panel Iklan & Ads, bagian Banner sponsor.</p>
          )}
        </section>
        <section className="pantau-bagian" aria-labelledby="iklan-konversi">
          <h2 id="iklan-konversi">Event konversi per peristiwa</h2>
          <div className="pantau-gulir" role="region" aria-label="Jumlah event konversi per peristiwa" tabIndex={0}>
            <table className="pantau-tabel">
              <thead>
                <tr>
                  <th scope="col">Peristiwa</th>
                  <th scope="col">Status</th>
                  <th scope="col">Jumlah</th>
                  <th scope="col">Perubahan</th>
                </tr>
              </thead>
              <tbody>
                {data.konversi.map((k) => (
                  <tr key={k.kunci}>
                    <th scope="row">{k.nama}</th>
                    <td>{k.aktif ? 'Aktif' : 'Nonaktif'}</td>
                    <td>{teksJumlah(k.jumlah)}</td>
                    <td>
                      <Perubahan b={bandingkan(k.jumlah, k.sebelumnya)} satuan="konversi" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="pantau-bagian pantau-bagian--lebar" aria-labelledby="iklan-layanan">
          <h2 id="iklan-layanan">Dasbor layanan</h2>
          <p className="pantau-keterangan">
            Angka pixel dan tag (pengunjung, konversi yang diatribusikan, pendapatan AdSense) ada di dasbor tiap layanan. Angka di atas dihitung situs
            sendiri, jadi bisa berbeda.
          </p>
          {data.layanan.length ? (
            <ul className="iklan-laporan-layanan">
              {data.layanan.map((l) => (
                <li key={l.nama}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.nama}
                    <span className="redaksi-sr"> (buka di tab baru)</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="pantau-kosong">Belum ada layanan yang terpasang.</p>
          )}
        </section>
      </div>
    </>
  )
}

/**
 * Laporan panel Iklan & Ads di `/admin/iklan/laporan` (spesifikasi §28): tayangan dan klik banner sponsor, event
 * konversi per hari dan per peristiwa, dibandingkan periode sebelumnya, dan tautan dasbor layanan yang terpasang.
 * View kustom Payload tidak memeriksa akses sendiri: yang belum masuk diarahkan ke login, selain admin melihat pesan.
 */
export async function LaporanIklan({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, locale, visibleEntities } = initPageResult
  const pengguna = req.user as ({ peran?: string | null } & NonNullable<typeof req.user>) | null
  if (!pengguna) redirect(`${PATH_ADMIN}/login?redirect=${encodeURIComponent(`${PATH_ADMIN}${PATH_LAPORAN_IKLAN}`)}`)
  const periode = bacaPeriode(searchParams?.periode, PERIODE_LAPORAN, 30)
  const data = pengguna.peran === 'admin' ? await ambilLaporan(req.payload, await ambilIklan(req.payload), periode) : null
  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user ?? undefined}
      visibleEntities={visibleEntities}
    >
      <Gutter className="pantau redaksi iklan-laporan">
        <header className="pantau-kepala">
          <div>
            <h1>Laporan iklan</h1>
            <p>Tayangan dan klik banner sponsor, dan event konversi, dihitung situs sendiri tanpa cookie. Diperbarui setiap ada kiriman.</p>
          </div>
          <div className="iklan-laporan-aksi">
            {data && (
              <nav className="redaksi-periode" aria-label="Periode laporan">
                <IkonIklan nama="laporan" />
                {PERIODE_LAPORAN.map((p) => (
                  <a key={p} href={p === 30 ? `${PATH_ADMIN}${PATH_LAPORAN_IKLAN}` : `${PATH_ADMIN}${PATH_LAPORAN_IKLAN}?periode=${p}`} aria-current={p === periode ? 'true' : undefined}>
                    {p} hari
                  </a>
                ))}
              </nav>
            )}
            <a className="iklan-laporan-tombol" href={urlAdmin.global('iklan')}>
              Kembali ke Iklan & Ads
            </a>
          </div>
        </header>
        {data ? <IsiLaporan data={data} /> : <p className="pantau-kosong">Laporan iklan hanya untuk admin.</p>}
      </Gutter>
    </DefaultTemplate>
  )
}

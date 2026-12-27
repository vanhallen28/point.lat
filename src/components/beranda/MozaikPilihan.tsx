import { Ikon } from '@/components/dasar/Ikon'
import { Tautan } from '@/components/dasar/Tautan'
import { KartuArtikel } from '@/components/kartu/KartuArtikel'
import { PATH_INDEKS } from '@/lib/paths'
import type { BagianBeranda, CatatanMozaik, ItemTools } from '@/modules/konten/tipe'

import gaya from './Beranda.module.css'

function KotakTools({ tools, tingkat }: { tools: ItemTools[]; tingkat: 'h2' | 'h3' }) {
  const Judul = tingkat
  return (
    <div className={gaya.tools} data-masuk="">
      <div className={gaya.toolsKepala}>
        <Judul className={gaya.toolsJudul}>Hitung sendiri</Judul>
        <Tautan href={PATH_INDEKS.tools} className={gaya.semua}>
          Semua tools
          <Ikon nama="arrow-right" ukuran={18} />
        </Tautan>
      </div>
      <ul className={gaya.toolsDaftar}>
        {tools.map((t) => (
          <li key={t.id}>
            <Tautan href={t.href}>{t.nama}</Tautan>
          </li>
        ))}
      </ul>
      <p className={gaya.toolsCatatan}>Setiap kalkulator disertai penjelasan rumus dan sumber aturannya.</p>
    </div>
  )
}

/**
 * Catatan halaman pratinjau (spesifikasi §29): pilihan yang belum terbit, jadi tidak tampil di situs. Hanya ada bila
 * susunan beranda dipanggil dengan `sunting`, jadi tidak pernah ada di halaman publik.
 */
function Catatan({ catatan }: { catatan: CatatanMozaik }) {
  if (!catatan.heroBelumTerbit && catatan.belumTerbit.length === 0) return null
  return (
    <div className="pratinjau-catatan" data-pratinjau-catatan="">
      {catatan.heroBelumTerbit && (
        <p>
          Artikel hero belum terbit, jadi belum tampil di situs: <strong>{catatan.heroBelumTerbit}</strong>. Pilih artikel
          yang sudah terbit, atau terbitkan artikel itu dulu.
        </p>
      )}
      {catatan.belumTerbit.length > 0 && (
        <>
          <p>Artikel di daftar ini belum terbit, jadi belum tampil sampai diterbitkan:</p>
          <ul>
            {catatan.belumTerbit.map((judul, i) => (
              <li key={i}>{judul}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

/**
 * Berita utama beranda (mozaik pilihan redaksi, spesifikasi §25): kartu pertama bergambar besar, dua berikutnya
 * di kolom samping, sisanya di baris kedua bersama kotak "Hitung sendiri". Baris memakai flex-wrap, jadi jumlah
 * kartu berapa pun (1-5) tidak meninggalkan sel grid kosong. Gambar kartu utama dimuat lebih dulu (LCP).
 */
export function MozaikPilihan({ mozaik }: { mozaik: Extract<BagianBeranda, { jenis: 'mozaik' }> }) {
  const [utama, ...lain] = mozaik.artikel
  const samping = lain.slice(0, 2)
  const bawah = lain.slice(2)
  const tingkat = mozaik.judul ? 'h3' : 'h2'
  // Tanpa artikel terbit: hanya di halaman pratinjau (di situs bagian ini tidak dibuat). Kotak penanda bisa diklik untuk
  // memilih Artikel hero dari artikel yang sudah terbit.
  if (!utama) {
    return (
      <section aria-label="Pilihan redaksi" className={`kontainer ${gaya.bagian}`}>
        <div className="pratinjau-mozaik-kosong" data-ganti-artikel={mozaik.sunting?.artikelUtama}>
          <p>
            <strong>Mozaik pilihan redaksi belum tampil di situs</strong> karena belum ada artikel terbit di blok ini. Klik
            kotak ini untuk memilih Artikel hero dari artikel yang sudah terbit.
          </p>
        </div>
        {mozaik.pratinjau && <Catatan catatan={mozaik.pratinjau} />}
      </section>
    )
  }
  return (
    <section
      aria-labelledby={mozaik.judul ? `${mozaik.id}-judul` : undefined}
      aria-label={mozaik.judul ? undefined : 'Pilihan redaksi'}
      className={`kontainer ${gaya.bagian} ${gaya.mozaik}`}
    >
      {mozaik.judul && (
        <h2 id={`${mozaik.id}-judul`} className={gaya.subjudul} data-sunting={mozaik.sunting?.judul}>
          {mozaik.judul}
        </h2>
      )}
      {mozaik.pratinjau && <Catatan catatan={mozaik.pratinjau} />}
      <div className={gaya.baris}>
        {/* `data-ganti-artikel`: hanya di halaman pratinjau, kartu ini bisa diklik untuk memilih Artikel hero lain (§29). */}
        <div className={gaya.utama} data-ganti-artikel={mozaik.sunting?.artikelUtama}>
          <KartuArtikel kartu={utama} tingkat={tingkat} ukuran="besar" utama />
        </div>
        {samping.length > 0 && (
          <div className={gaya.kolom}>
            {samping.map((k) => (
              <div key={k.id} className={gaya.sel}>
                <KartuArtikel kartu={k} tingkat={tingkat} ukuran="sedang" />
              </div>
            ))}
          </div>
        )}
      </div>
      {(bawah.length > 0 || mozaik.tools.length > 0) && (
        <div className={`${gaya.baris} ${gaya.bawah}`}>
          {bawah.map((k) => (
            <div key={k.id} className={gaya.sedang} data-masuk="">
              <KartuArtikel kartu={k} tingkat={tingkat} />
            </div>
          ))}
          {mozaik.tools.length > 0 && <KotakTools tools={mozaik.tools} tingkat={tingkat} />}
        </div>
      )}
    </section>
  )
}

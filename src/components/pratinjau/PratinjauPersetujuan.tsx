import { Tautan } from '@/components/dasar/Tautan'
import gaya from '@/components/iklan/Persetujuan.module.css'
import type { SuntingTeks } from '@/modules/konten/tipe'

/**
 * Banner persetujuan cookie di pratinjau Iklan & Ads (spesifikasi §29): markup dan gaya sama dengan `PanelPersetujuan`,
 * tetapi selalu terbuka, tanpa skrip, dan judul serta isinya bisa disunting. Komponen klien aslinya tidak diubah supaya
 * JavaScript situs tidak bertambah.
 */
export function PratinjauPersetujuan({ judul, isi, kebijakan, sunting }: { judul: string; isi: string; kebijakan: string; sunting: SuntingTeks }) {
  return (
    <section aria-labelledby="persetujuan-judul" className={gaya.panel} style={{ display: 'block' }}>
      <div className={`kontainer ${gaya.isi}`}>
        <div className={gaya.teks}>
          <p id="persetujuan-judul" className={gaya.judul} data-sunting={sunting.judul}>
            {judul}
          </p>
          <p data-sunting={sunting.teks}>{isi}</p>
          <p>
            Pilihanmu disimpan 12 bulan dan bisa kamu ubah kapan saja lewat Pengaturan cookie di bagian bawah halaman.{' '}
            <Tautan href={kebijakan}>Baca Kebijakan Privasi</Tautan>
          </p>
        </div>
        <div className={gaya.pilihan}>
          <button type="button" className={gaya.tombol}>
            Hanya yang perlu
          </button>
          <button type="button" className={gaya.tombol}>
            Izinkan semua
          </button>
        </div>
      </div>
    </section>
  )
}

import { angka, isianRupiah, rp } from './bantu'
import { teksAngka } from './format'
import type { NilaiMasukan } from './masukan'
import type { Aturan } from './parameter'
import { persenDari, type Rumus } from './rumus'
import type { DefinisiParameter, Langkah } from './tipe'

/**
 * Gaji bersih PNS dan CPNS sebulan: gaji pokok menurut golongan dan masa kerja ditambah tunjangan, dikurangi
 * iuran wajib pegawai (IWP) dan BPJS Kesehatan. PPh 21 atas penghasilan tetap ditanggung pemerintah, jadi tidak
 * dipotong. Setiap komponen dibulatkan ke rupiah terdekat.
 */

const GOLONGAN = ['I/a', 'I/b', 'I/c', 'I/d', 'II/a', 'II/b', 'II/c', 'II/d', 'III/a', 'III/b', 'III/c', 'III/d', 'IV/a', 'IV/b', 'IV/c', 'IV/d', 'IV/e']

/** "III/a" menjadi `gaji-pokok-iii-a`: satu tabel gaji pokok per golongan. */
export const kunciGajiPokok = (golongan: string) => `gaji-pokok-${golongan.toLowerCase().replace('/', '-')}`

const satuAngka = (kunci: string, label: string, satuan: 'rupiah' | 'persen' | 'kg'): DefinisiParameter => ({ kunci, label, jenis: 'angka', satuan })
const tabelBesaran = (kunci: string, label: string, judul: string): DefinisiParameter => ({
  kunci,
  label,
  jenis: 'tabel',
  kolom: { label: { judul }, nilai: { judul: 'Per bulan', satuan: 'rupiah' } },
})

const bagian = (dasar: number, persen: number) => Math.round(persenDari(dasar, persen))

function gajiPokok(golongan: string, masaKerja: number, aturan: Aturan) {
  const tabel = aturan.tabel(kunciGajiPokok(golongan))
  const baris = tabel.filter((b) => (b.batas ?? Infinity) <= masaKerja).at(-1) ?? tabel[0]
  return { mulai: baris.batas ?? 0, penuh: baris.nilai ?? 0 }
}

function hitungGajiPns(nilai: NilaiMasukan, aturan: Aturan) {
  const golongan = nilai.golongan as string
  const jabatan = nilai.jabatan as string
  const cpns = nilai.status === 'CPNS'
  const ditanggung = nilai.keluarga !== 'ikut-pasangan'
  const pasangan = nilai.keluarga === 'menikah' ? 1 : 0
  const anak = ditanggung ? Number(nilai.anak) : 0
  const tukin = (nilai.tukin as number | null) ?? 0

  const { mulai, penuh } = gajiPokok(golongan, nilai.masaKerja as number, aturan)
  const pokok = cpns ? bagian(penuh, aturan.angka('cpns')) : penuh
  const tunjPasangan = pasangan * bagian(pokok, aturan.angka('tunjangan-pasangan'))
  const tunjAnak = bagian(pokok, aturan.angka('tunjangan-anak') * anak)
  const jiwa = 1 + pasangan + anak
  const beras = jiwa * aturan.angka('beras-kg') * aturan.angka('beras-harga')
  const [kelas] = golongan.split('/')
  const cari = (kunci: string, label: string) => aturan.tabel(kunci).find((b) => b.label === label)?.nilai ?? 0
  const tunjJabatan =
    jabatan === 'fungsional' ? (nilai.fungsional as number) : jabatan === 'tanpa' ? cari('tunjangan-umum', kelas) : cari('tunjangan-struktural', jabatan)
  const namaJabatan = jabatan === 'fungsional' ? 'Tunjangan fungsional' : jabatan === 'tanpa' ? 'Tunjangan umum' : 'Tunjangan struktural'

  const dasarIwp = pokok + tunjPasangan + tunjAnak
  const dasarBpjs = Math.min(dasarIwp + tunjJabatan + tukin, aturan.angka('bpjs-kesehatan-batas'))
  const iwp = bagian(dasarIwp, aturan.angka('iwp'))
  const bpjs = bagian(dasarBpjs, aturan.angka('bpjs-kesehatan'))
  const kotor = dasarIwp + beras + tunjJabatan + tukin
  return { golongan, jabatan, cpns, pasangan, anak, tukin, mulai, penuh, pokok, tunjPasangan, tunjAnak, jiwa, beras, kelas, tunjJabatan, namaJabatan, dasarIwp, dasarBpjs, iwp, bpjs, kotor }
}

export const gajiPns: Rumus = {
  tombol: 'Hitung gaji PNS',
  sumber: ['gaji-pns'],
  parameter: [
    ...GOLONGAN.map(
      (g): DefinisiParameter => ({
        kunci: kunciGajiPokok(g),
        label: `Gaji pokok golongan ${g}`,
        jenis: 'tabel',
        kolom: { batas: { judul: 'Masa kerja mulai', satuan: 'tahun' }, nilai: { judul: 'Gaji pokok', satuan: 'rupiah' } },
      }),
    ),
    satuAngka('cpns', 'Gaji pokok CPNS', 'persen'),
    satuAngka('tunjangan-pasangan', 'Tunjangan suami atau istri', 'persen'),
    satuAngka('tunjangan-anak', 'Tunjangan per anak', 'persen'),
    satuAngka('beras-kg', 'Beras per orang sebulan', 'kg'),
    satuAngka('beras-harga', 'Harga beras per kg', 'rupiah'),
    tabelBesaran('tunjangan-umum', 'Tunjangan umum', 'Golongan'),
    tabelBesaran('tunjangan-struktural', 'Tunjangan jabatan struktural', 'Eselon'),
    satuAngka('iwp', 'Iuran wajib pegawai (IWP)', 'persen'),
    satuAngka('bpjs-kesehatan', 'BPJS Kesehatan', 'persen'),
    satuAngka('bpjs-kesehatan-batas', 'Batas dasar BPJS Kesehatan', 'rupiah'),
  ],
  isian: (aturan) => [
    { jenis: 'pilihan', kunci: 'status', label: 'Status', bantuan: null, opsi: ['PNS', 'CPNS'].map((s) => ({ nilai: s, label: s })), contoh: 'PNS' },
    { jenis: 'pilihan', kunci: 'golongan', label: 'Golongan', bantuan: null, opsi: GOLONGAN.map((g) => ({ nilai: g, label: g })), contoh: 'III/a' },
    {
      jenis: 'angka',
      kunci: 'masaKerja',
      label: 'Masa kerja golongan',
      bantuan: 'Lihat MKG di SK terakhirmu. Isi tahunnya saja.',
      satuan: 'tahun',
      desimal: false,
      wajib: true,
      min: 0,
      maks: 40,
      contoh: '0',
    },
    {
      jenis: 'pilihan',
      kunci: 'keluarga',
      label: 'Status keluarga',
      bantuan: null,
      opsi: [
        { nilai: 'tidak-menikah', label: 'Tidak menikah' },
        { nilai: 'menikah', label: 'Menikah' },
        { nilai: 'ikut-pasangan', label: 'Menikah dengan sesama PNS yang gaji pokoknya lebih tinggi' },
      ],
      contoh: 'menikah',
    },
    {
      jenis: 'pilihan',
      kunci: 'anak',
      label: 'Anak yang ditanggung',
      bantuan: 'Tunjangan diberikan untuk paling banyak 2 anak.',
      opsi: ['0', '1', '2'].map((n) => ({ nilai: n, label: n === '2' ? '2 atau lebih' : n })),
      contoh: '2',
    },
    {
      jenis: 'pilihan',
      kunci: 'jabatan',
      label: 'Jabatan',
      bantuan: null,
      opsi: [
        { nilai: 'tanpa', label: 'Tanpa jabatan' },
        { nilai: 'fungsional', label: 'Fungsional' },
        ...aturan.tabel('tunjangan-struktural').map((b) => ({ nilai: b.label ?? '', label: `Struktural eselon ${b.label}` })),
      ],
      contoh: 'tanpa',
    },
    isianRupiah({
      kunci: 'fungsional',
      label: 'Tunjangan fungsional per bulan',
      bantuan: 'Isi hanya bila jabatanmu fungsional. Besarannya ada di slip gaji.',
      wajib: false,
      min: 0,
      contoh: '',
      petunjuk: '540.000',
    }),
    isianRupiah({
      kunci: 'tukin',
      label: 'Tunjangan kinerja atau TPP per bulan',
      bantuan: 'Boleh dikosongkan. Besarannya berbeda di setiap instansi dan daerah.',
      wajib: false,
      min: 0,
      contoh: '',
      petunjuk: '3.000.000',
    }),
  ],
  hitung(nilai, aturan) {
    const fungsional = nilai.jabatan === 'fungsional'
    if (fungsional && nilai.fungsional === null) return { galat: { fungsional: 'Tunjangan fungsional belum diisi. Tulis angkanya, atau 0 bila tidak ada.' } }
    if (!fungsional && nilai.fungsional) return { galat: { fungsional: 'Pilih jabatan Fungsional, atau kosongkan isian ini.' } }

    const h = hitungGajiPns(nilai, aturan)
    const persen = (kunci: string) => teksAngka(aturan.angka(kunci), 'persen')
    const potongan = h.iwp + h.bpjs
    const penghasilan: Langkah[] = [
      {
        label: 'Gaji pokok',
        teks: rp(h.pokok),
        catatan: `${h.cpns ? `${persen('cpns')} x ${rp(h.penuh)}, tabel` : 'Tabel'} ${h.golongan} baris ${teksAngka(h.mulai, 'tahun')}`,
      },
    ]
    if (h.pasangan) penghasilan.push({ label: 'Tunjangan suami atau istri', teks: rp(h.tunjPasangan), catatan: `${persen('tunjangan-pasangan')} x ${rp(h.pokok)}` })
    if (h.anak) penghasilan.push({ label: 'Tunjangan anak', teks: rp(h.tunjAnak), catatan: `${h.anak} anak x ${persen('tunjangan-anak')} x ${rp(h.pokok)}` })
    penghasilan.push(
      { label: 'Tunjangan beras', teks: rp(h.beras), catatan: `${h.jiwa} orang x ${teksAngka(aturan.angka('beras-kg'), 'kg')} x ${rp(aturan.angka('beras-harga'))}` },
      {
        label: h.namaJabatan,
        teks: rp(h.tunjJabatan),
        catatan: fungsional ? 'Sesuai isianmu' : h.jabatan === 'tanpa' ? `Golongan ${h.kelas}` : `Eselon ${h.jabatan}`,
      },
    )
    if (h.tukin) penghasilan.push({ label: 'Tunjangan kinerja atau TPP', teks: rp(h.tukin), catatan: 'Sesuai isianmu' })
    penghasilan.push({ label: 'Jumlah penghasilan', teks: rp(h.kotor) })

    return {
      utama: { ...angka('Gaji bersih per bulan', h.kotor - potongan), keterangan: `${h.cpns ? 'CPNS' : 'PNS'} golongan ${h.golongan}, masa kerja ${teksAngka(nilai.masaKerja as number, 'tahun')}.` },
      ringkasan: [angka('Gaji pokok', h.pokok), angka('Jumlah tunjangan', h.kotor - h.pokok), angka('Jumlah potongan', potongan)],
      rincian: [
        { judul: 'Penghasilan', langkah: penghasilan },
        {
          judul: 'Potongan',
          langkah: [
            { label: 'IWP', teks: rp(h.iwp), catatan: `${persen('iwp')} x ${rp(h.dasarIwp)}, gaji pokok dan tunjangan keluarga` },
            { label: 'BPJS Kesehatan', teks: rp(h.bpjs), catatan: `${persen('bpjs-kesehatan')} x ${rp(h.dasarBpjs)}, tanpa tunjangan beras` },
            { label: 'Jumlah potongan', teks: rp(potongan) },
          ],
        },
      ],
      catatan: 'Ini perkiraan, slip gaji resmi yang berlaku. point. bukan situs BKN atau instansi pemerintah.',
    }
  },
}

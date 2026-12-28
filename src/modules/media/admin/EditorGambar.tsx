'use client'

import { useField } from '@payloadcms/ui'
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

import {
  geserPotong,
  potongRasio,
  putaranSah,
  putarLagi,
  RASIO_POTONG,
  SISI_POTONG_MIN,
  teksPotong,
  ubahUkuranPotong,
  ukuranDiputar,
  type Potong,
  type Ukuran,
} from '../edit'
import { bangunUrl } from '../url'

import './editor-gambar.scss'

type DataMedia = { url?: string | null; publicId?: string | null; width?: number | null; height?: number | null; alt?: string | null }

/** Mode potong: `utuh` (tanpa potongan), `bebas`, atau indeks rasio di `RASIO_POTONG`. */
type Mode = 'utuh' | number

const POLA_CLOUDINARY = /^https:\/\/res\.cloudinary\.com\/([^/]+)\/image\/upload\//

/** Pratinjau gambar yang sudah diputar, dari Cloudinary (sama dengan halaman artikel), selebar 960px. */
function urlPratinjau(media: DataMedia, putar: number): { src: string; putarCss: number } | null {
  if (!media.url) return null
  const cocok = media.url.match(POLA_CLOUDINARY)
  if (cocok && media.publicId) {
    return { src: bangunUrl(cocok[1], media.publicId, 'asli', { lebar: 960, awal: putar ? `a_${putar}` : null }), putarCss: 0 }
  }
  // Di luar Cloudinary (klien palsu lokal): putar lewat CSS.
  return { src: media.url, putarCss: putar }
}

function idMedia(nilai: unknown): number | string | null {
  if (typeof nilai === 'number' || typeof nilai === 'string') return nilai
  if (nilai && typeof nilai === 'object' && 'id' in nilai) return (nilai as { id: number | string }).id
  return null
}

const jepit = (n: number, min: number, maks: number) => Math.min(maks, Math.max(min, n))
const bulat = (n: number) => Math.round(n * 10000) / 10000

type Sudut = 'kiri-atas' | 'kanan-atas' | 'kiri-bawah' | 'kanan-bawah'
type Seret = { jenis: 'geser' | Sudut; mulaiX: number; mulaiY: number; awal: Potong; kotak: DOMRect }

/** Potongan baru dari sudut yang ditarik ke titik (x, y) relatif; sudut seberangnya tetap. */
function tarikSudut(awal: Potong, sudut: Sudut, x: number, y: number, rasio: number | null, ukuran: Ukuran): Potong {
  const kanan = awal.x + awal.lebar
  const bawah = awal.y + awal.tinggi
  const tetapX = sudut.includes('kiri') ? kanan : awal.x
  const tetapY = sudut.includes('atas') ? bawah : awal.y
  let lebar = Math.max(SISI_POTONG_MIN, Math.abs(jepit(x, 0, 1) - tetapX))
  let tinggi = Math.max(SISI_POTONG_MIN, Math.abs(jepit(y, 0, 1) - tetapY))
  // Ruang yang tersedia dari sudut tetap ke tepi gambar.
  const ruangL = sudut.includes('kiri') ? tetapX : 1 - tetapX
  const ruangT = sudut.includes('atas') ? tetapY : 1 - tetapY
  lebar = Math.min(lebar, ruangL)
  tinggi = Math.min(tinggi, ruangT)
  if (rasio) {
    const faktor = ukuran.width / ukuran.height / rasio
    tinggi = lebar * faktor
    if (tinggi > ruangT) {
      tinggi = ruangT
      lebar = tinggi / faktor
    }
    if (lebar < SISI_POTONG_MIN || tinggi < SISI_POTONG_MIN) return awal
  }
  return {
    x: bulat(sudut.includes('kiri') ? tetapX - lebar : tetapX),
    y: bulat(sudut.includes('atas') ? tetapY - tinggi : tetapY),
    lebar: bulat(lebar),
    tinggi: bulat(tinggi),
  }
}

/**
 * Editor potong dan putar blok Gambar (spesifikasi §30), sebagai field `ui` di blok. Membaca media terpilih dari field
 * saudaranya `gambar`, lalu mengisi field tersembunyi `putar` dan `potong.*`. File asli tidak berubah: halaman artikel
 * memakai nilai ini sebagai transformasi URL Cloudinary.
 */
export function EditorGambar({ path }: { path: string }) {
  const dasar = path.includes('.') ? path.slice(0, path.lastIndexOf('.') + 1) : ''
  const { value: nilaiGambar } = useField<unknown>({ path: `${dasar}gambar` })
  const { value: nilaiPutar, setValue: aturPutar } = useField<number | null>({ path: `${dasar}putar` })
  const fx = useField<number | null>({ path: `${dasar}potong.x` })
  const fy = useField<number | null>({ path: `${dasar}potong.y` })
  const fl = useField<number | null>({ path: `${dasar}potong.lebar` })
  const ft = useField<number | null>({ path: `${dasar}potong.tinggi` })

  const id = idMedia(nilaiGambar)
  const [media, setMedia] = useState<{ id: number | string; data: DataMedia | null; galat: boolean } | null>(null)
  const putar = putaranSah(nilaiPutar) ? nilaiPutar : 0
  const potong: Potong | null =
    typeof fx.value === 'number' && typeof fy.value === 'number' && typeof fl.value === 'number' && typeof ft.value === 'number'
      ? { x: fx.value, y: fy.value, lebar: fl.value, tinggi: ft.value }
      : null
  const [modePilihan, setMode] = useState<Mode>('utuh')
  // Potongan tersimpan tanpa pilihan rasio (blok yang dibuka lagi) tampil sebagai Bebas; tanpa potongan selalu Utuh.
  const mode: Mode = potong ? (modePilihan === 'utuh' ? 0 : modePilihan) : 'utuh'
  const [seret, setSeret] = useState<Seret | null>(null)
  const bingkai = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (id === null) return
    let batal = false
    fetch(`/api/media/${encodeURIComponent(String(id))}?depth=0`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: DataMedia) => !batal && setMedia({ id, data, galat: false }))
      .catch(() => !batal && setMedia({ id, data: null, galat: true }))
    return () => {
      batal = true
    }
  }, [id])

  const data = media && media.id === id ? media.data : null
  const ukuran: Ukuran | null = data?.width && data.height ? ukuranDiputar({ width: data.width, height: data.height }, putar) : null
  const pratinjau = useMemo(() => (data ? urlPratinjau(data, putar) : null), [data, putar])

  const simpanPotong = useCallback(
    (p: Potong | null) => {
      fx.setValue(p ? p.x : null)
      fy.setValue(p ? p.y : null)
      fl.setValue(p ? p.lebar : null)
      ft.setValue(p ? p.tinggi : null)
    },
    [fx, fy, fl, ft],
  )

  const rasioMode = typeof mode === 'number' ? RASIO_POTONG[mode]?.nilai ?? null : null

  const pilihMode = (baru: Mode) => {
    setMode(baru)
    if (baru === 'utuh' || !ukuran) return simpanPotong(null)
    const rasio = RASIO_POTONG[baru]?.nilai ?? null
    simpanPotong(rasio ? potongRasio(rasio, ukuran) : { x: 0.05, y: 0.05, lebar: 0.9, tinggi: 0.9 })
  }

  const putarGambar = (arah: 1 | -1) => {
    const baru = putarLagi(putar, arah)
    aturPutar(baru)
    // Potongan dihitung dalam gambar yang sudah diputar, jadi dibuat ulang untuk putaran baru.
    if (mode === 'utuh' || !data?.width || !data.height) return simpanPotong(null)
    const ukuranBaru = ukuranDiputar({ width: data.width, height: data.height }, baru)
    simpanPotong(rasioMode ? potongRasio(rasioMode, ukuranBaru) : { x: 0.05, y: 0.05, lebar: 0.9, tinggi: 0.9 })
  }

  const aturUlang = () => {
    aturPutar(0)
    setMode('utuh')
    simpanPotong(null)
  }

  /** Seret dimulai dari badan potongan (geser) atau sudutnya (`data-sudut`, ubah ukuran). */
  const mulaiSeret = (e: PointerEvent<HTMLElement>) => {
    if (!potong || !bingkai.current) return
    const jenis = (e.currentTarget.dataset.sudut as Sudut | undefined) ?? 'geser'
    e.preventDefault()
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    setSeret({ jenis, mulaiX: e.clientX, mulaiY: e.clientY, awal: potong, kotak: bingkai.current.getBoundingClientRect() })
  }

  const gerak = (e: PointerEvent<HTMLElement>) => {
    if (!seret || !ukuran) return
    const { kotak, awal } = seret
    if (seret.jenis === 'geser') {
      simpanPotong(geserPotong(awal, (e.clientX - seret.mulaiX) / kotak.width, (e.clientY - seret.mulaiY) / kotak.height))
      return
    }
    const x = (e.clientX - kotak.left) / kotak.width
    const y = (e.clientY - kotak.top) / kotak.height
    simpanPotong(tarikSudut(awal, seret.jenis, x, y, rasioMode, ukuran))
  }

  const tombolArah = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!potong || !ukuran) return
    const arah: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
    const d = arah[e.key]
    if (!d) return
    e.preventDefault()
    const langkah = 0.01
    simpanPotong(
      e.shiftKey
        ? ubahUkuranPotong(potong, d[0] * langkah, d[1] * langkah, { rasio: rasioMode, ukuran })
        : geserPotong(potong, d[0] * langkah, d[1] * langkah),
    )
  }

  if (id === null) {
    return (
      <div className="editor-gambar">
        <p className="editor-gambar__petunjuk">Pilih gambar dulu, lalu potong atau putar di sini.</p>
      </div>
    )
  }

  const ringkas = `${putar ? `Diputar ${putar} derajat. ` : ''}${teksPotong(potong)}`

  return (
    <div className="editor-gambar" role="group" aria-label="Potong dan putar gambar">
      <div className="editor-gambar__alat">
        <button type="button" className="editor-gambar__tombol" onClick={() => putarGambar(-1)}>
          Putar kiri
        </button>
        <button type="button" className="editor-gambar__tombol" onClick={() => putarGambar(1)}>
          Putar kanan
        </button>
        <span className="editor-gambar__pemisah" aria-hidden="true" />
        <span className="editor-gambar__label" id={`${path}-potong`}>
          Potong:
        </span>
        <div className="editor-gambar__pilihan" role="group" aria-labelledby={`${path}-potong`}>
          <button type="button" className="editor-gambar__pil" aria-pressed={mode === 'utuh'} onClick={() => pilihMode('utuh')}>
            Utuh
          </button>
          {RASIO_POTONG.map((r, i) => (
            <button key={r.label} type="button" className="editor-gambar__pil" aria-pressed={mode === i} onClick={() => pilihMode(i)}>
              {r.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="editor-gambar__tombol"
          aria-disabled={!putar && !potong}
          onClick={() => (putar || potong ? aturUlang() : undefined)}
        >
          Atur ulang
        </button>
      </div>

      {media?.id === id && media.galat && <p className="editor-gambar__petunjuk">Data gambar tidak bisa dimuat. Simpan lalu muat ulang halaman.</p>}
      {pratinjau && ukuran && (
        <div
          ref={bingkai}
          className="editor-gambar__bingkai"
          style={{ aspectRatio: `${ukuran.width} / ${ukuran.height}`, ['--rasio' as string]: ukuran.width / ukuran.height }}
          onPointerMove={gerak}
          onPointerUp={() => setSeret(null)}
          onPointerCancel={() => setSeret(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- pratinjau admin dari URL Cloudinary, tanpa loader next/image */}
          <img
            src={pratinjau.src}
            alt=""
            draggable={false}
            className="editor-gambar__gambar"
            style={pratinjau.putarCss ? { transform: `rotate(${pratinjau.putarCss}deg)` } : undefined}
          />
          {potong && (
            <div
              className="editor-gambar__potong"
              style={{ left: `${potong.x * 100}%`, top: `${potong.y * 100}%`, width: `${potong.lebar * 100}%`, height: `${potong.tinggi * 100}%` }}
              tabIndex={0}
              role="group"
              aria-label="Area potongan. Panah untuk menggeser, Shift dan panah untuk mengubah ukuran."
              onPointerDown={mulaiSeret}
              onKeyDown={tombolArah}
            >
              {(['kiri-atas', 'kanan-atas', 'kiri-bawah', 'kanan-bawah'] as const).map((s) => (
                <span key={s} data-sudut={s} className={`editor-gambar__sudut editor-gambar__sudut--${s}`} aria-hidden="true" onPointerDown={mulaiSeret} />
              ))}
            </div>
          )}
        </div>
      )}
      <p className="editor-gambar__status" role="status">
        {ringkas} File asli di Media tidak berubah.
      </p>
    </div>
  )
}

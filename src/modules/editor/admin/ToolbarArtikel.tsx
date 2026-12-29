'use client'

import { INSERT_BLOCK_COMMAND, TOGGLE_LINK_COMMAND, useEditorConfigContext, $isLinkNode } from '@payloadcms/richtext-lexical/client'
import {
  $createParagraphNode,
  $createTextNode,
  $getSelection,
  $isRangeSelection,
  $isRootOrShadowRoot,
  $setSelection,
  FORMAT_TEXT_COMMAND,
  type BaseSelection,
  type LexicalEditor,
} from '@payloadcms/richtext-lexical/lexical'
import { INSERT_ORDERED_LIST_COMMAND, INSERT_UNORDERED_LIST_COMMAND, ListNode, REMOVE_LIST_COMMAND } from '@payloadcms/richtext-lexical/lexical/list'
import { useLexicalComposerContext } from '@payloadcms/richtext-lexical/lexical/react/LexicalComposerContext'
import { $createHeadingNode, $createQuoteNode, $isHeadingNode, $isQuoteNode } from '@payloadcms/richtext-lexical/lexical/rich-text'
import { $setBlocksType } from '@payloadcms/richtext-lexical/lexical/selection'
import { $findMatchingParent, $getNearestNodeOfType, mergeRegister } from '@payloadcms/richtext-lexical/lexical/utils'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

import { DialogTautanInternal, type TujuanTautan } from './DialogTautanInternal'
import { aturTampilan, PILIHAN_TAMPILAN, useTampilan } from './tampilan'

import './editor-artikel.scss'

type Blok = 'paragraf' | 'h2' | 'h3' | 'quote' | 'bullet' | 'number'
type Keadaan = { blok: Blok; tebal: boolean; miring: boolean; tautan: boolean }

const KEADAAN_AWAL: Keadaan = { blok: 'paragraf', tebal: false, miring: false, tautan: false }

/** Ikon garis (path Lucide yang disalin), 18 px, mengikuti warna teks. */
function Ikon({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

const IKON = {
  daftar: (
    <Ikon>
      <path d="M3 12h.01" /><path d="M3 18h.01" /><path d="M3 6h.01" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M8 6h13" />
    </Ikon>
  ),
  // Daftar bernomor sebagai ikon (bukan teks "1."), supaya nama tombol dan teks yang terlihat tidak bertentangan.
  bernomor: (
    <Ikon>
      <path d="M10 12h11" /><path d="M10 18h11" /><path d="M10 6h11" /><path d="M4 10h2" /><path d="M4 6h1v4" /><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
    </Ikon>
  ),
  callout: (
    <Ikon>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" />
    </Ikon>
  ),
  kalkulator: (
    <Ikon>
      <rect width="16" height="20" x="4" y="2" rx="2" /><path d="M8 6h8" /><path d="M16 14v4" /><path d="M16 10h.01" /><path d="M12 10h.01" />
      <path d="M8 10h.01" /><path d="M12 14h.01" /><path d="M8 14h.01" /><path d="M12 18h.01" /><path d="M8 18h.01" />
    </Ikon>
  ),
  tabel: (
    <Ikon>
      <path d="M12 3v18" /><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M3 9h18" /><path d="M3 15h18" />
    </Ikon>
  ),
  video: (
    <Ikon>
      <rect width="18" height="18" x="3" y="3" rx="2" /><path d="m9 8 6 4-6 4Z" />
    </Ikon>
  ),
  tautan: (
    <Ikon>
      <path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </Ikon>
  ),
  gambar: (
    <Ikon>
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
    </Ikon>
  ),
  panduan: (
    <Ikon>
      <circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" />
    </Ikon>
  ),
}

/** Keadaan format di posisi kursor, untuk `aria-pressed` tombol. Dipanggil di dalam `editor.read`. */
function $bacaKeadaan(): Keadaan {
  const pilihan = $getSelection()
  if (!$isRangeSelection(pilihan)) return KEADAAN_AWAL
  const titik = pilihan.anchor.getNode()
  const atas =
    titik.getKey() === 'root'
      ? titik
      : ($findMatchingParent(titik, (n) => {
          const induk = n.getParent()
          return induk !== null && $isRootOrShadowRoot(induk)
        }) ?? titik.getTopLevelElementOrThrow())
  const daftar = $getNearestNodeOfType(titik, ListNode)
  let blok: Blok = 'paragraf'
  if (daftar) blok = daftar.getListType() === 'number' ? 'number' : 'bullet'
  else if ($isHeadingNode(atas) && (atas.getTag() === 'h2' || atas.getTag() === 'h3')) blok = atas.getTag() as Blok
  else if ($isQuoteNode(atas)) blok = 'quote'
  return {
    blok,
    tebal: pilihan.hasFormat('bold'),
    miring: pilihan.hasFormat('italic'),
    tautan: $findMatchingParent(titik, $isLinkNode) !== null,
  }
}

function aturBlok(editor: LexicalEditor, target: 'h2' | 'h3' | 'quote', aktif: boolean) {
  editor.update(() => {
    const pilihan = $getSelection()
    if (!$isRangeSelection(pilihan)) return
    $setBlocksType(pilihan, () => (aktif ? $createParagraphNode() : target === 'quote' ? $createQuoteNode() : $createHeadingNode(target)))
  })
}

type ItemToolbar = { key?: string; items?: ItemToolbar[]; onSelect?: (a: { editor: LexicalEditor; isActive: boolean }) => void }

/** Item toolbar bawaan fitur Payload (misalnya `link`, yang membuka laci tautan Payload) dari config editor. */
function cariItem(grup: ItemToolbar[] | undefined, kunci: string): ItemToolbar | null {
  for (const g of grup ?? []) {
    if (g.key === kunci && g.onSelect) return g
    const di = cariItem(g.items, kunci)
    if (di) return di
  }
  return null
}

type PropsTombol = { label: string; aktif?: boolean; teks?: boolean; onClick: () => void; children: ReactNode }

/** Tombol toolbar: klik tidak memindahkan fokus dari editor, jadi teks yang dipilih tetap terpilih. */
function TombolAlat({ label, aktif, teks, onClick, children }: PropsTombol) {
  return (
    <button
      type="button"
      className={`editor-artikel-alat__tombol${teks ? ' editor-artikel-alat__tombol--teks' : ''}`}
      aria-label={teks ? undefined : label}
      title={label}
      aria-pressed={aktif}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

/**
 * Toolbar editor isi artikel bergaya CMS Aliya Syifaa (spesifikasi §31): tombol langsung tanpa menu turun (H2, H3,
 * tebal, miring, daftar, kutipan, catatan, kalkulator, tabel, video, tautan, tautan internal, gambar), pilihan tampilan
 * Tulis, Pratinjau, Berdampingan, dan panduan menulis. Hanya mengubah cara menyunting: isi tetap disimpan sebagai
 * Lexical yang sama.
 */
export function ToolbarArtikel() {
  const [editor] = useLexicalComposerContext()
  const { editorConfig } = useEditorConfigContext()
  const tampilan = useTampilan(editor.getKey())
  const [keadaan, setKeadaan] = useState<Keadaan>(KEADAAN_AWAL)
  const [panduan, setPanduan] = useState(false)
  const [dialog, setDialog] = useState(false)
  const [pesan, setPesan] = useState('')
  const pilihanTersimpan = useRef<BaseSelection | null>(null)
  const idPanduan = useId()

  useEffect(
    () =>
      mergeRegister(
        editor.registerUpdateListener(({ editorState }) => setKeadaan(editorState.read($bacaKeadaan))),
        // Tampilan ditandai di pembungkus editor Payload, supaya CSS bisa menyembunyikan editor atau membaginya dua.
        editor.registerRootListener((akar) => {
          akar?.closest('.rich-text-lexical__wrap')?.setAttribute('data-editor-artikel', '')
        }),
      ),
    [editor],
  )

  useEffect(() => {
    const bungkus = editor.getRootElement()?.closest('.rich-text-lexical__wrap')
    bungkus?.setAttribute('data-tampilan', tampilan)
  }, [editor, tampilan])

  const tautan = () => {
    const item = cariItem(editorConfig.features.toolbarInline?.groups as ItemToolbar[], 'link') ?? cariItem(editorConfig.features.toolbarFixed?.groups as ItemToolbar[], 'link')
    const adaTeks = editor.getEditorState().read(() => {
      const p = $getSelection()
      return $isRangeSelection(p) && !p.isCollapsed()
    })
    if (!keadaan.tautan && !adaTeks) {
      setPesan('Pilih teks dulu, lalu tekan Tautan.')
      return
    }
    setPesan('')
    item?.onSelect?.({ editor, isActive: keadaan.tautan })
  }

  const bukaTautanInternal = () => {
    pilihanTersimpan.current = editor.getEditorState().read(() => $getSelection()?.clone() ?? null)
    setPesan('')
    setDialog(true)
  }

  const pasangTautanInternal = (tujuan: TujuanTautan) => {
    setDialog(false)
    editor.update(() => {
      if (pilihanTersimpan.current) $setSelection(pilihanTersimpan.current.clone())
      const pilihan = $getSelection()
      if (!$isRangeSelection(pilihan)) return
      // Tanpa teks terpilih, judul tujuan disisipkan sebagai teks tautannya.
      if (pilihan.isCollapsed()) {
        const teks = $createTextNode(tujuan.judul)
        pilihan.insertNodes([teks])
        teks.select(0, tujuan.judul.length)
      }
      editor.dispatchCommand(TOGGLE_LINK_COMMAND, {
        fields: { linkType: 'internal', doc: { relationTo: tujuan.koleksi, value: tujuan.id }, newTab: false, url: '' },
      } as never)
    })
    setPesan(`Tautan ke "${tujuan.judul}" dipasang.`)
    editor.focus()
  }

  const blokBaru = (blockType: string) => editor.dispatchCommand(INSERT_BLOCK_COMMAND, { blockName: '', blockType } as never)

  return (
    <div className="editor-artikel-alat" role="toolbar" aria-label="Format isi artikel">
      <div className="editor-artikel-alat__baris">
        <div className="editor-artikel-alat__grup">
          <TombolAlat label="Subjudul H2" aktif={keadaan.blok === 'h2'} onClick={() => aturBlok(editor, 'h2', keadaan.blok === 'h2')}>
            H2
          </TombolAlat>
          <TombolAlat label="Subjudul H3" aktif={keadaan.blok === 'h3'} onClick={() => aturBlok(editor, 'h3', keadaan.blok === 'h3')}>
            H3
          </TombolAlat>
        </div>
        <div className="editor-artikel-alat__grup">
          <TombolAlat label="Tebal" aktif={keadaan.tebal} onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold')}>
            <b aria-hidden="true">B</b>
          </TombolAlat>
          <TombolAlat label="Miring" aktif={keadaan.miring} onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic')}>
            <i aria-hidden="true">I</i>
          </TombolAlat>
        </div>
        <div className="editor-artikel-alat__grup">
          <TombolAlat
            label="Daftar berbutir"
            aktif={keadaan.blok === 'bullet'}
            onClick={() => editor.dispatchCommand(keadaan.blok === 'bullet' ? REMOVE_LIST_COMMAND : INSERT_UNORDERED_LIST_COMMAND, undefined)}
          >
            {IKON.daftar}
          </TombolAlat>
          <TombolAlat
            label="Daftar bernomor"
            aktif={keadaan.blok === 'number'}
            onClick={() => editor.dispatchCommand(keadaan.blok === 'number' ? REMOVE_LIST_COMMAND : INSERT_ORDERED_LIST_COMMAND, undefined)}
          >
            {IKON.bernomor}
          </TombolAlat>
          <TombolAlat label="Kutipan" aktif={keadaan.blok === 'quote'} onClick={() => aturBlok(editor, 'quote', keadaan.blok === 'quote')}>
            <span className="editor-artikel-alat__kutip" aria-hidden="true">
              {'\u201c \u201d'}
            </span>
          </TombolAlat>
          <TombolAlat label="Catatan (info, tips, peringatan)" onClick={() => blokBaru('callout')}>
            {IKON.callout}
          </TombolAlat>
          <TombolAlat label="Kartu kalkulator" onClick={() => blokBaru('embedTool')}>
            {IKON.kalkulator}
          </TombolAlat>
          <TombolAlat label="Tabel perbandingan" onClick={() => blokBaru('tabelPerbandingan')}>
            {IKON.tabel}
          </TombolAlat>
          <TombolAlat label="Video" onClick={() => blokBaru('embedVideo')}>
            {IKON.video}
          </TombolAlat>
        </div>
        <div className="editor-artikel-alat__grup">
          <TombolAlat label="Tautan" aktif={keadaan.tautan} onClick={tautan}>
            {IKON.tautan}
          </TombolAlat>
          <TombolAlat label="Tautan internal" teks onClick={bukaTautanInternal}>
            Tautan internal
          </TombolAlat>
          <TombolAlat label="Gambar" teks onClick={() => blokBaru('gambar')}>
            {IKON.gambar}
            <span>Gambar</span>
          </TombolAlat>
        </div>
      </div>

      <div className="editor-artikel-alat__baris editor-artikel-alat__baris--kanan">
        <div className="editor-artikel-alat__tampilan" role="group" aria-label="Tampilan editor">
          {PILIHAN_TAMPILAN.map((p) => (
            <button
              key={p.nilai}
              type="button"
              className="editor-artikel-alat__pil"
              aria-pressed={tampilan === p.nilai}
              onClick={() => aturTampilan(editor.getKey(), p.nilai)}
            >
              {p.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="editor-artikel-alat__tombol"
          aria-label="Panduan menulis"
          title="Panduan menulis"
          aria-expanded={panduan}
          aria-controls={idPanduan}
          onClick={() => setPanduan((b) => !b)}
        >
          {IKON.panduan}
        </button>
      </div>

      <p className="editor-artikel-alat__pesan" role="status">
        {pesan}
      </p>

      <div id={idPanduan} className="editor-artikel-panduan" hidden={!panduan}>
        <p>
          <strong>Panduan menulis.</strong> Selain tombol di atas, kamu bisa mengetik langsung:
        </p>
        <ul>
          <li><kbd>##</kbd> lalu spasi: subjudul H2. <kbd>###</kbd> lalu spasi: H3.</li>
          <li><kbd>-</kbd> lalu spasi: daftar berbutir. <kbd>1.</kbd> lalu spasi: daftar bernomor. <kbd>&gt;</kbd> lalu spasi: kutipan.</li>
          <li><kbd>**teks**</kbd> tebal, <kbd>*teks*</kbd> miring. Bisa juga Ctrl atau Cmd dengan <kbd>B</kbd> (tebal) dan <kbd>I</kbd> (miring).</li>
          <li><kbd>/</kbd> di baris kosong: semua blok (Gambar, Catatan, Kalkulator, Tabel, Video).</li>
          <li>Pratinjau menampilkan isi seperti di situs. Berdampingan: menulis di kiri, hasilnya di kanan.</li>
        </ul>
      </div>

      <DialogTautanInternal terbuka={dialog} onTutup={() => setDialog(false)} onPilih={pasangTautanInternal} />
    </div>
  )
}

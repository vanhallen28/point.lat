'use client'

import { createClientFeature, INSERT_BLOCK_COMMAND } from '@payloadcms/richtext-lexical/client'

import './editor-gambar.scss'

/** Ikon gambar (path Lucide `image`) dengan label teks, supaya tombolnya tidak hanya berupa ikon. */
function IsiTombolGambar() {
  return (
    <span className="tombol-gambar-isi">
      <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
      </svg>
      Gambar
    </span>
  )
}

export const TombolGambarKlien = createClientFeature({
  toolbarFixed: {
    groups: [
      {
        type: 'buttons',
        key: 'gambar',
        order: 1,
        items: [
          {
            ChildComponent: IsiTombolGambar,
            key: 'sisipkan-gambar',
            label: 'Sisipkan gambar',
            onSelect: ({ editor }) => {
              editor.dispatchCommand(INSERT_BLOCK_COMMAND, { blockName: '', blockType: 'gambar' })
            },
          },
        ],
      },
    ],
  },
})

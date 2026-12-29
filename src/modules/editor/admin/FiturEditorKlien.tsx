'use client'

import { createClientFeature } from '@payloadcms/richtext-lexical/client'

import { PanelPratinjau } from './PanelPratinjau'
import { ToolbarArtikel } from './ToolbarArtikel'

export const FiturEditorKlien = createClientFeature({
  plugins: [
    { Component: ToolbarArtikel, position: 'aboveContainer' },
    { Component: PanelPratinjau, position: 'belowContainer' },
  ],
})

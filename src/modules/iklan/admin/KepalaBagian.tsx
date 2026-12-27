'use client'

import { BAGIAN_IKLAN, type KunciBagian } from '../bagian'
import { IkonIklan } from './IkonIklan'

import './iklan.scss'

/** Kartu kepala di awal setiap tab panel Iklan & Ads (field `ui`): ikon, judul bagian, dan penjelasannya. */
export function KepalaBagian({ kunci }: { kunci: KunciBagian }) {
  const bagian = BAGIAN_IKLAN[kunci]
  return (
    <header className="iklan-kepala">
      <span className="iklan-kepala__ikon">
        <IkonIklan nama={kunci} />
      </span>
      <div>
        <h2 className="iklan-kepala__judul">{bagian.judul}</h2>
        <p className="iklan-kepala__isi">{bagian.isi}</p>
      </div>
    </header>
  )
}

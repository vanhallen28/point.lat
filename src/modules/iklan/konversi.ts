import type { EventKonversi, IdPelacak, PeristiwaKonversi } from './tipe'
import { PERISTIWA_KONVERSI } from './tipe'

/**
 * Event konversi (spesifikasi §28): peristiwa situs (daftar newsletter, kirim form kontak, pakai kalkulator, klik
 * banner sponsor) diteruskan ke layanan yang terpasang, dan dihitung sendiri untuk Laporan. Kode situs cukup
 * memanggil `window.pointKonversi(kunci)` (`src/lib/konversi.ts`); semua aturan ada di skrip sebaris `skripKonversi`.
 */

export const LABEL_PERISTIWA: Record<PeristiwaKonversi, string> = {
  'daftar-newsletter': 'Daftar newsletter',
  'kirim-kontak': 'Kirim form kontak',
  'pakai-kalkulator': 'Pakai kalkulator',
  'klik-sponsor': 'Klik banner sponsor',
}

export const KETERANGAN_PERISTIWA: Record<PeristiwaKonversi, string> = {
  'daftar-newsletter': 'Pembaca berhasil mendaftar newsletter (form point.).',
  'kirim-kontak': 'Pesan form kontak berhasil terkirim.',
  'pakai-kalkulator': 'Kalkulator berhasil menghitung, sekali per kunjungan halaman.',
  'klik-sponsor': 'Pembaca mengklik banner sponsor.',
}

/** Nama field grup di global `iklan` (nama field Payload tidak boleh memakai tanda hubung). */
export const FIELD_PERISTIWA: Record<PeristiwaKonversi, string> = {
  'daftar-newsletter': 'daftarNewsletter',
  'kirim-kontak': 'kirimKontak',
  'pakai-kalkulator': 'pakaiKalkulator',
  'klik-sponsor': 'klikSponsor',
}

/**
 * Nama event bawaan: event yang direkomendasikan GA4 (`sign_up`, `generate_lead`, `select_promotion`), event standar
 * Meta (`Lead`, `Contact`) dan TikTok (`SubmitForm`, `Contact`, `ClickButton`); selain itu event khusus.
 */
export const NAMA_BAWAAN: Record<PeristiwaKonversi, { ga4: string; meta: string; tiktok: string }> = {
  'daftar-newsletter': { ga4: 'sign_up', meta: 'Lead', tiktok: 'SubmitForm' },
  'kirim-kontak': { ga4: 'generate_lead', meta: 'Contact', tiktok: 'Contact' },
  'pakai-kalkulator': { ga4: 'pakai_kalkulator', meta: 'PakaiKalkulator', tiktok: 'ClickButton' },
  'klik-sponsor': { ga4: 'select_promotion', meta: 'KlikSponsor', tiktok: 'ClickButton' },
}

/** Event standar Meta Pixel: dikirim `fbq('track')`; nama lain lewat `fbq('trackCustom')`. */
export const EVENT_STANDAR_META = [
  'AddPaymentInfo',
  'AddToCart',
  'AddToWishlist',
  'CompleteRegistration',
  'Contact',
  'CustomizeProduct',
  'Donate',
  'FindLocation',
  'InitiateCheckout',
  'Lead',
  'Purchase',
  'Schedule',
  'Search',
  'StartTrial',
  'SubmitApplication',
  'Subscribe',
  'ViewContent',
] as const

/** Event Pinterest dan Snap yang dipetakan otomatis (keduanya hanya menerima daftar event tetap). */
const PINTEREST: Record<PeristiwaKonversi, string> = {
  'daftar-newsletter': 'signup',
  'kirim-kontak': 'lead',
  'pakai-kalkulator': 'custom',
  'klik-sponsor': 'custom',
}
const SNAP: Record<PeristiwaKonversi, string> = {
  'daftar-newsletter': 'SIGN_UP',
  'kirim-kontak': 'CUSTOM_EVENT_1',
  'pakai-kalkulator': 'CUSTOM_EVENT_2',
  'klik-sponsor': 'CUSTOM_EVENT_3',
}

export const POLA_NAMA_EVENT = /^[A-Za-z][A-Za-z0-9_]{0,39}$/
export const POLA_LABEL_ADS = /^[A-Za-z0-9_-]{6,40}$/
export const POLA_KONVERSI_LINKEDIN = /^\d{4,12}$/
export const POLA_EVENT_X = /^tw-[a-z0-9]+-[a-z0-9]+$/

export function validasiNamaEvent(nilai: unknown): true | string {
  if (nilai == null || nilai === '') return true
  return typeof nilai === 'string' && POLA_NAMA_EVENT.test(nilai.trim())
    ? true
    : 'Nama event diawali huruf, hanya huruf, angka, dan garis bawah, paling panjang 40 karakter.'
}

export function validasiLabelAds(nilai: unknown): true | string {
  if (nilai == null || nilai === '') return true
  return typeof nilai === 'string' && POLA_LABEL_ADS.test(nilai.trim())
    ? true
    : 'Isi label konversi saja (bagian setelah garis miring di AW-123456789/label), 6 sampai 40 karakter.'
}

export function validasiKonversiLinkedin(nilai: unknown): true | string {
  if (nilai == null || nilai === '') return true
  return typeof nilai === 'string' && POLA_KONVERSI_LINKEDIN.test(nilai.trim()) ? true : 'ID konversi LinkedIn berupa angka, misalnya 12345678.'
}

export function validasiEventX(nilai: unknown): true | string {
  if (nilai == null || nilai === '') return true
  return typeof nilai === 'string' && POLA_EVENT_X.test(nilai.trim()) ? true : 'ID event X berbentuk tw-xxxxx-xxxxx (dari Events Manager X).'
}

/** Satu event dari isian global, dengan isian yang salah format dibuang. */
export function rapikanEvent(isian: Partial<Record<keyof EventKonversi, unknown>> | null | undefined): EventKonversi {
  const teks = (v: unknown, pola: RegExp) => (typeof v === 'string' && pola.test(v.trim()) ? v.trim() : null)
  return {
    aktif: isian?.aktif === true,
    ga4: teks(isian?.ga4, POLA_NAMA_EVENT),
    labelAds: teks(isian?.labelAds, POLA_LABEL_ADS),
    meta: teks(isian?.meta, POLA_NAMA_EVENT),
    tiktok: teks(isian?.tiktok, POLA_NAMA_EVENT),
    linkedin: teks(isian?.linkedin, POLA_KONVERSI_LINKEDIN),
    x: teks(isian?.x, POLA_EVENT_X),
  }
}

/** Data satu peristiwa di halaman: nama per layanan yang terpasang saja. */
export type DataEvent = {
  ga4?: string
  /** `send_to` Google Ads lengkap: `AW-123456789/label`. */
  ads?: string
  meta?: string
  /** `track` untuk event standar Meta, `trackCustom` untuk event khusus. */
  metaCara?: 'track' | 'trackCustom'
  tiktok?: string
  linkedin?: number
  x?: string
  pinterest?: string
  snap?: string
}

/** Data skrip konversi: event aktif per peristiwa dan penanda Tag Manager (event dikirim lewat `dataLayer`). */
export type DataKonversi = { e: Partial<Record<PeristiwaKonversi, DataEvent>>; gtm: boolean }

/**
 * Data event untuk halaman. Peristiwa nonaktif tidak ada di data (tidak dikirim dan tidak dihitung). Nama yang kosong
 * memakai `NAMA_BAWAAN`. Layanan yang tidak terpasang tidak menerima event walau namanya terisi. Nama GA4 juga dipakai
 * Tag Manager (`dataLayer.push`), Microsoft Clarity, dan Microsoft Advertising, yang menerima nama event bebas. Google
 * Ads, LinkedIn, dan X hanya bila label atau ID konversinya diisi (dibuat di dasbor layanan itu).
 */
export function dataKonversi(konversi: Partial<Record<PeristiwaKonversi, EventKonversi>> | null | undefined, ids: IdPelacak): DataKonversi {
  const e: DataKonversi['e'] = {}
  for (const kunci of PERISTIWA_KONVERSI) {
    const ev = konversi?.[kunci]
    if (!ev?.aktif) continue
    const data: DataEvent = {}
    const bawaan = NAMA_BAWAAN[kunci]
    const ga4 = ev.ga4 ?? bawaan.ga4
    const meta = ev.meta ?? bawaan.meta
    if (ids.ga4 || ids.gtm || ids.clarity || ids.uet) data.ga4 = ga4
    if (ev.labelAds && ids.googleAds) data.ads = `${ids.googleAds}/${ev.labelAds}`
    if (ids.meta) {
      data.meta = meta
      data.metaCara = (EVENT_STANDAR_META as readonly string[]).includes(meta) ? 'track' : 'trackCustom'
    }
    if (ids.tiktok) data.tiktok = ev.tiktok ?? bawaan.tiktok
    if (ev.linkedin && ids.linkedin) data.linkedin = Number(ev.linkedin)
    if (ev.x && ids.x) data.x = ev.x
    if (ids.pinterest) data.pinterest = PINTEREST[kunci]
    if (ids.snapchat) data.snap = SNAP[kunci]
    e[kunci] = data
  }
  return { e, gtm: Boolean(ids.gtm) }
}

/** Id elemen data JSON skrip konversi. */
export const ID_DATA_KONVERSI = 'data-konversi'

/** Path beacon penghitung Laporan (endpoint koleksi `iklan-harian`). */
export const PATH_CATAT_IKLAN = '/api/iklan-harian/catat'

/**
 * Id form kalkulator (`ID_KALKULATOR` di `HalamanTool`, dijaga tes unit). Peristiwa "pakai kalkulator" dikenali skrip
 * konversi dari kiriman form ini tanpa kode di komponen `Kalkulator`, karena anggaran JavaScript halaman tools sudah di
 * batas (spesifikasi §12).
 */
export const ID_FORM_KALKULATOR = 'kalkulator'

/** Atribut banner sponsor: id baris banner, dipakai penghitung tayangan dan klik. */
export const ATRIBUT_SPONSOR = 'data-sponsor'

/**
 * Skrip sebaris di akhir `<body>` (tanpa berkas JS), hanya bila saklar utama menyala:
 * 1. `window.pointKonversi(kunci)`: menghitung peristiwa aktif lewat beacon (tanpa cookie), lalu, hanya bila
 *    `<html data-persetujuan="semua">`, meneruskannya ke layanan yang sudah dimuat (gtag, dataLayer, fbq, ttq,
 *    lintrk, twq, pintrk, snaptr, uetq, clarity).
 * 2. Banner sponsor (`[data-sponsor]`): tayangan dihitung sekali per kunjungan halaman saat setengah banner terlihat,
 *    klik dihitung dan dikirim sebagai peristiwa `klik-sponsor`. Diulang setelah pindah halaman (`pushState`).
 * 3. Kalkulator (`#kalkulator`): kiriman form yang berhasil (tanpa isian `aria-invalid` setelah React memperbarui form)
 *    dikirim sebagai `pakai-kalkulator`, sekali per kunjungan halaman.
 * 4. Halaman baru setelah pindah halaman di dalam situs: `ttq.page()`, `pintrk('page')`, `snaptr('track','PAGE_VIEW')`,
 *    dan `twq('track','PageView')` (Google Analytics, Meta Pixel, dan Microsoft Advertising mencatatnya sendiri).
 * Diam bila `navigator.webdriver`, sama dengan Statistik kunjungan, supaya alat otomatis tidak masuk Laporan.
 */
export function skripKonversi(): string {
  return [
    '(function(){',
    `var d=document,w=window,el=d.getElementById('${ID_DATA_KONVERSI}'),c={e:{}};`,
    'try{c=JSON.parse(el&&el.textContent||"{}")||c}catch(x){}',
    'var robot=navigator.webdriver===true;',
    "function setuju(){return d.documentElement.getAttribute('data-persetujuan')==='semua'}",
    `function catat(j,k,n){if(robot)return;try{var b=JSON.stringify({j:j,k:k});if(!(navigator.sendBeacon&&navigator.sendBeacon('${PATH_CATAT_IKLAN}',new Blob([b],{type:'application/json'}))))fetch('${PATH_CATAT_IKLAN}',{method:'POST',body:b,keepalive:true,headers:{'Content-Type':'application/json'}})}catch(x){}}`,
    'w.pointKonversi=function(k){var e=c.e&&c.e[k];if(!e)return;catat("konversi",k);if(!setuju())return;',
    'try{if(e.ga4&&w.gtag)w.gtag("event",e.ga4);if(e.ads&&w.gtag)w.gtag("event","conversion",{send_to:e.ads});',
    'if(e.ga4&&c.gtm&&w.dataLayer)w.dataLayer.push({event:e.ga4,point_peristiwa:k});',
    'if(e.meta&&w.fbq)w.fbq(e.metaCara||"trackCustom",e.meta);if(e.tiktok&&w.ttq)w.ttq.track(e.tiktok);',
    'if(e.linkedin&&w.lintrk)w.lintrk("track",{conversion_id:e.linkedin});if(e.x&&w.twq)w.twq("event",e.x,{});',
    'if(e.pinterest&&w.pintrk)w.pintrk("track",e.pinterest);if(e.snap&&w.snaptr)w.snaptr("track",e.snap);',
    'if(e.ga4&&w.uetq&&w.uetq.push)w.uetq.push("event",e.ga4,{});if(e.ga4&&w.clarity)w.clarity("event",e.ga4)}catch(x){}};',
    `var dilihat={},io=null;`,
    `function amati(){dilihat={};if(io)io.disconnect();var a=d.querySelectorAll('[${ATRIBUT_SPONSOR}]');if(!a.length||!('IntersectionObserver'in w))return;`,
    `io=new IntersectionObserver(function(es){for(var i=0;i<es.length;i++){var x=es[i];if(x.isIntersecting){var id=x.target.getAttribute('${ATRIBUT_SPONSOR}');io.unobserve(x.target);if(!dilihat[id]){dilihat[id]=1;catat('tayang',id)}}}},{threshold:.5});`,
    'for(var i=0;i<a.length;i++)io.observe(a[i])}',
    `d.addEventListener('click',function(ev){var t=ev.target&&ev.target.closest&&ev.target.closest('[${ATRIBUT_SPONSOR}]');if(!t)return;catat('klik',t.getAttribute('${ATRIBUT_SPONSOR}'));w.pointKonversi('klik-sponsor')},true);`,
    `var hitung=0;d.addEventListener('submit',function(ev){var f=ev.target;if(hitung||!f||f.id!=='${ID_FORM_KALKULATOR}')return;setTimeout(function(){if(!hitung&&!f.querySelector('[aria-invalid="true"]')){hitung=1;w.pointKonversi('pakai-kalkulator')}},50)},true);`,
    'function halaman(){hitung=0;setTimeout(function(){amati();if(!setuju())return;try{if(w.ttq&&w.ttq.page)w.ttq.page();if(w.pintrk)w.pintrk("page");if(w.snaptr)w.snaptr("track","PAGE_VIEW");if(w.twq)w.twq("track","PageView")}catch(x){}},300)}',
    'var lalu=location.pathname;function cek(){if(location.pathname!==lalu){lalu=location.pathname;halaman()}}',
    "['pushState','replaceState'].forEach(function(m){var asli=history[m];history[m]=function(){var r=asli.apply(this,arguments);cek();return r}});",
    "w.addEventListener('popstate',cek);",
    "if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',amati);else amati();",
    '})()',
  ].join('')
}

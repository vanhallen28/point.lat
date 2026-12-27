import type { KodeTerpasang } from '@/modules/sematan/tipe'

import type { IdPelacak, PlatformPelacak } from './tipe'

/**
 * Pixel dan tag pelacak dari ID (spesifikasi §28). Pemilik hanya mengisi ID di panel Iklan & Ads; kode pemasangnya
 * di sini, disalin dari kode dasar resmi tiap layanan dengan ID yang sudah divalidasi pola. Hasilnya `KodeTerpasang`
 * jenis "Butuh persetujuan", jadi dipasang pemuat Kode sematan yang sama (setelah Izinkan semua), ikut teks banner
 * persetujuan, dan cookie-nya dihapus saat pembaca menarik persetujuan.
 */

export const LABEL_PLATFORM: Record<PlatformPelacak, string> = {
  ga4: 'Google Analytics',
  gtm: 'Google Tag Manager',
  googleAds: 'Google Ads',
  meta: 'Meta Pixel',
  tiktok: 'TikTok Pixel',
  pinterest: 'Pinterest Tag',
  linkedin: 'LinkedIn Insight Tag',
  x: 'X Pixel',
  snapchat: 'Snap Pixel',
  clarity: 'Microsoft Clarity',
  uet: 'Microsoft Advertising',
}

/** Pola ID per layanan, dengan contoh untuk pesan galat dan placeholder admin. */
export const POLA_PLATFORM: Record<PlatformPelacak, { pola: RegExp; contoh: string }> = {
  ga4: { pola: /^G-[A-Z0-9]{4,12}$/, contoh: 'G-ABC123XYZ9' },
  gtm: { pola: /^GTM-[A-Z0-9]{4,10}$/, contoh: 'GTM-ABC1234' },
  googleAds: { pola: /^AW-\d{6,12}$/, contoh: 'AW-123456789' },
  meta: { pola: /^\d{10,20}$/, contoh: '123456789012345' },
  tiktok: { pola: /^[A-Z0-9]{15,25}$/, contoh: 'CABCDEFGHIJ1234567890' },
  pinterest: { pola: /^\d{10,16}$/, contoh: '2612345678901' },
  linkedin: { pola: /^\d{4,10}$/, contoh: '1234567' },
  x: { pola: /^[a-z0-9]{4,10}$/, contoh: 'o1ab2' },
  snapchat: { pola: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, contoh: '1a2b3c4d-1a2b-1a2b-1a2b-1a2b3c4d5e6f' },
  clarity: { pola: /^[a-z0-9]{8,12}$/, contoh: 'abcd1234ef' },
  uet: { pola: /^\d{5,12}$/, contoh: '12345678' },
}

/** ID dirapikan: spasi dibuang; GA4, GTM, Google Ads, dan TikTok huruf besar; X, Clarity, dan Snap huruf kecil. */
export function rapikanId(platform: PlatformPelacak, nilai: unknown): string | null {
  if (typeof nilai !== 'string') return null
  const polos = nilai.replace(/\s+/g, '')
  if (!polos) return null
  return ['x', 'clarity', 'snapchat'].includes(platform) ? polos.toLowerCase() : polos.toUpperCase()
}

/** Validasi field ID satu layanan (kosong boleh: layanan itu tidak dipasang). */
export function validasiIdPlatform(platform: PlatformPelacak, nilai: unknown): true | string {
  const id = rapikanId(platform, nilai)
  if (id === null) return true
  const { pola, contoh } = POLA_PLATFORM[platform]
  return pola.test(id) ? true : `Format ID ${LABEL_PLATFORM[platform]} belum benar. Contoh: ${contoh}.`
}

/** ID yang sah saja; ID yang salah format diabaikan (tidak pernah masuk ke halaman). */
export function idSah(ids: Partial<Record<PlatformPelacak, unknown>> | null | undefined): IdPelacak {
  const hasil: IdPelacak = {}
  for (const platform of Object.keys(POLA_PLATFORM) as PlatformPelacak[]) {
    const id = rapikanId(platform, ids?.[platform])
    if (id && POLA_PLATFORM[platform].pola.test(id)) hasil[platform] = id
  }
  return hasil
}

/**
 * Cookie yang ditulis tiap layanan di domain situs, dihapus saat pembaca menarik persetujuan. Dari dokumentasi
 * cookie tiap layanan; Tag Manager memakai cookie tag yang dipasangnya, jadi yang umum dari Google dicantumkan.
 */
export const KUKI_PLATFORM: Record<PlatformPelacak, string[]> = {
  ga4: ['_ga', '_ga_*', '_gid', '_gat*'],
  gtm: ['_ga', '_ga_*', '_gid', '_gcl_*'],
  googleAds: ['_gcl_au', '_gcl_*'],
  meta: ['_fbp', '_fbc'],
  tiktok: ['_ttp', '_tt_enable_cookie', 'ttcsid*'],
  pinterest: ['_pin_unauth', '_epik', '_derived_epik', '_pinterest_ct_ua'],
  linkedin: ['li_fat_id', 'li_giant'],
  x: ['_twclid'],
  snapchat: ['_scid', '_scid_r', '_sctr', '_screload'],
  clarity: ['_clck', '_clsk'],
  uet: ['_uetsid', '_uetvid', '_uetmsclkid'],
}

/** String JavaScript aman untuk ID yang sudah lolos pola (JSON.stringify juga meng-escape `<`). */
const js = (nilai: string) => JSON.stringify(nilai).replace(/</g, '\\u003c')

/** `<script>` sebaris. */
const sebaris = (isi: string) => `<script>${isi}</script>`

/** Kode dasar gtag.js (Google Analytics dan Google Ads berbagi satu pemuat). */
function kodeGtag(ids: IdPelacak): { ga4?: string; googleAds?: string } {
  const pemuat = ids.ga4 ?? ids.googleAds
  if (!pemuat) return {}
  const awal = `<script async src="https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(pemuat)}"></script>`
  const dasar = "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());"
  const hasil: { ga4?: string; googleAds?: string } = {}
  if (ids.ga4) hasil.ga4 = awal + sebaris(`${dasar}gtag('config',${js(ids.ga4)});`)
  if (ids.googleAds) {
    hasil.googleAds = ids.ga4
      ? sebaris(`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('config',${js(ids.googleAds)});`)
      : awal + sebaris(`${dasar}gtag('config',${js(ids.googleAds)});`)
  }
  return hasil
}

/** Kode dasar resmi satu layanan (selain gtag.js). */
function kodeLayanan(platform: Exclude<PlatformPelacak, 'ga4' | 'googleAds'>, id: string): string {
  switch (platform) {
    case 'gtm':
      return sebaris(
        "(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer'," +
          `${js(id)});`,
      )
    case 'meta':
      return sebaris(
        "!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');" +
          `fbq('init',${js(id)});fbq('track','PageView');`,
      )
    case 'tiktok':
      return sebaris(
        '!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=d.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=d.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};' +
          `ttq.load(${js(id)});ttq.page()}(window,document,'ttq');`,
      )
    case 'pinterest':
      return sebaris(
        '!function(e){if(!window.pintrk){window.pintrk=function(){window.pintrk.queue.push(Array.prototype.slice.call(arguments))};var n=window.pintrk;n.queue=[],n.version="3.0";var t=document.createElement("script");t.async=!0,t.src=e;var r=document.getElementsByTagName("script")[0];r.parentNode.insertBefore(t,r)}}("https://s.pinimg.com/ct/core.js");' +
          `pintrk('load',${js(id)});pintrk('page');`,
      )
    case 'linkedin':
      return sebaris(
        `window._linkedin_partner_id=${js(id)};window._linkedin_data_partner_ids=window._linkedin_data_partner_ids||[];window._linkedin_data_partner_ids.push(window._linkedin_partner_id);` +
          '(function(l){if(!l){window.lintrk=function(a,b){window.lintrk.q.push([a,b])};window.lintrk.q=[]}var s=document.getElementsByTagName("script")[0];var b=document.createElement("script");b.type="text/javascript";b.async=true;b.src="https://snap.licdn.com/li.lms-analytics/insight.min.js";s.parentNode.insertBefore(b,s)})(window.lintrk);',
      )
    case 'x':
      return sebaris(
        "!function(e,t,n,s,u,a){e.twq||(s=e.twq=function(){s.exe?s.exe.apply(s,arguments):s.queue.push(arguments)},s.version='1.1',s.queue=[],u=t.createElement(n),u.async=!0,u.src='https://static.ads-twitter.com/uwt.js',a=t.getElementsByTagName(n)[0],a.parentNode.insertBefore(u,a))}(window,document,'script');" +
          `twq('config',${js(id)});`,
      )
    case 'snapchat':
      return sebaris(
        "(function(e,t,n){if(e.snaptr)return;var a=e.snaptr=function(){a.handleRequest?a.handleRequest.apply(a,arguments):a.queue.push(arguments)};a.queue=[];var s='script';var r=t.createElement(s);r.async=!0;r.src=n;var u=t.getElementsByTagName(s)[0];u.parentNode.insertBefore(r,u)})(window,document,'https://sc-static.net/scevent.min.js');" +
          `snaptr('init',${js(id)});snaptr('track','PAGE_VIEW');`,
      )
    case 'clarity':
      return sebaris(
        '(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script",' +
          `${js(id)});`,
      )
    case 'uet':
      return sebaris(
        `(function(w,d,t,r,u){var f,n,i;w[u]=w[u]||[],f=function(){var o={ti:${js(id)},enableAutoSpaTracking:true};o.q=w[u],w[u]=new UET(o),w[u].push("pageLoad")},` +
          'n=d.createElement(t),n.src=r,n.async=1,n.onload=n.onreadystatechange=function(){var s=this.readyState;s&&s!=="loaded"&&s!=="complete"||(f(),n.onload=n.onreadystatechange=null)},i=d.getElementsByTagName(t)[0],i.parentNode.insertBefore(n,i)})(window,document,"script","https://bat.bing.com/bat.js","uetq");',
      )
  }
}

/**
 * Kode terpasang untuk layanan yang ID-nya terisi dan sah, berurutan seperti daftar layanan. Semuanya di `<head>`
 * dan jenis "Butuh persetujuan". `id` berawalan `pelacak-` supaya tidak bertabrakan dengan id baris Kode khusus.
 */
export function susunPelacak(ids: IdPelacak): KodeTerpasang[] {
  const gtag = kodeGtag(ids)
  const hasil: KodeTerpasang[] = []
  for (const platform of Object.keys(POLA_PLATFORM) as PlatformPelacak[]) {
    const id = ids[platform]
    if (!id) continue
    const kode = platform === 'ga4' || platform === 'googleAds' ? gtag[platform] : kodeLayanan(platform, id)
    if (!kode) continue
    hasil.push({ id: `pelacak-${platform}`, nama: LABEL_PLATFORM[platform], posisi: 'head', jenis: 'persetujuan', kode, kuki: KUKI_PLATFORM[platform] })
  }
  return hasil
}

/** Tautan dasbor tiap layanan untuk halaman Laporan (dibuka di tab baru). */
export const DASBOR_PLATFORM: Record<PlatformPelacak, string> = {
  ga4: 'https://analytics.google.com/',
  gtm: 'https://tagmanager.google.com/',
  googleAds: 'https://ads.google.com/',
  meta: 'https://business.facebook.com/events_manager2/',
  tiktok: 'https://ads.tiktok.com/i18n/events_manager/',
  pinterest: 'https://ads.pinterest.com/',
  linkedin: 'https://www.linkedin.com/campaignmanager/',
  x: 'https://ads.x.com/',
  snapchat: 'https://ads.snapchat.com/',
  clarity: 'https://clarity.microsoft.com/',
  uet: 'https://ads.microsoft.com/',
}

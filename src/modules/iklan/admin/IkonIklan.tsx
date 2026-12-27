import { IKON_IKLAN } from './ikon-iklan'

/** Ikon panel Iklan & Ads. Selalu dekoratif: label teks di sebelahnya yang membawa arti, jadi `aria-hidden`. */
export function IkonIklan({ nama, className }: { nama: keyof typeof IKON_IKLAN; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: IKON_IKLAN[nama] }}
    />
  )
}

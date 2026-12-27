import { redirect } from 'next/navigation'

import { urlAdmin } from '@/lib/admin'

/** `/admin/iklan` (alamat pendek panel Iklan & Ads, seperti contoh pemilik) mengarah ke halaman global `iklan`. */
export function KeIklan(): never {
  redirect(urlAdmin.global('iklan'))
}

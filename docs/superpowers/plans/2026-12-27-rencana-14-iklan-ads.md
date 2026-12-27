# Rencana 14: Panel Iklan & Ads (v1.7.0)

**Tujuan:** satu panel admin untuk semua yang dimuat situs demi iklan dan pengukuran, seperti contoh pemilik (titikkembali.id, "Iklan & Ads"): saklar utama, pixel dan tag cukup dengan ID, kode khusus, event konversi, verifikasi domain, persetujuan cookie, Google AdSense, banner sponsor, dan Laporan.

Permintaan pemilik 27 Desember 2026: "buatkan di dashboard admin panel iklan dan ads, seperti gambar yang saya kirimkan, lalu tolong di bagian tampilan disana lengkap dengan tampilan live preview di masing masing halaman nya dan di live preview bisa di rubah langsung isi content nya", lalu "langsung update perubahan nya di repo github dan push di versel, untuk bagian sqlnya biar saya yang pasangkan jika ada".

**Keputusan pemilik** (ditanyakan sebelum mulai):
1. bertahap: v1.7.0 panel Iklan & Ads, lalu v1.8.0 pratinjau langsung yang bisa disunting di menu Tampilan;
2. suntingan di pratinjau langsung tampil (untuk v1.8.0);
3. Laporan dari data situs sendiri, ditambah tautan dasbor tiap layanan.

**Spesifikasi:** §28 di `docs/superpowers/specs/2026-11-03-point-lat-design.md`.

## Keputusan teknis

- **Global `iklan` yang sama, bukan view baru.** Tab Payload tanpa `name` (kolom database lama tetap) digambar CSS menjadi menu kiri berikon. Validasi, akses, revalidasi, editor kode, dan unggah gambar tetap milik Payload.
- **Pixel lewat pemuat Kode sematan.** `susunPelacak` mengubah ID menjadi `KodeTerpasang` jenis Butuh persetujuan, jadi aturan persetujuan, teks banner, Consent Mode, dan penghapusan cookie §23 berlaku tanpa kode baru di peramban.
- **Kode sematan dan verifikasi SEO dipindah ke panel** lewat migrasi data; global dan field lama disembunyikan, tidak dibaca, dan dihapus di rilis berikutnya (perubahan skema lewat dua deploy).
- **Banner sponsor didahulukan dari AdSense** di `pilihSlot`, tanpa syarat persetujuan (tanpa skrip dan cookie pihak ketiga).
- **Event konversi dan hitungan banner dalam satu skrip sebaris** (`skripKonversi`), tanpa berkas JS; form pembaca memanggil `kirimKonversi`. Pemakaian kalkulator dikenali skrip dari kiriman `#kalkulator` yang berhasil: panggilan dari komponen `Kalkulator` membuat JS halaman tools 63 byte di atas 160 KiB (E2E `motion.spec.ts`).
- **Laporan dari koleksi `iklan-harian`** dengan satu pernyataan `INSERT ... ON CONFLICT DO UPDATE` per kiriman.
- **Rilis didorong sesi Claude:** `master` dan tag, dipantau lewat API Vercel. Migrasi tetap dijalankan build Vercel. Rencana awal mendorong cabang `rilis/v1.7.0` dulu sebagai gerbang Preview, tetapi deploy itu ditolak penjaga lingkungan: env Preview berbagi `DATABASE_URL` dan `AI_ADAPTER` (`asli`) dengan Production, jadi Preview akan menunjuk database produksi. Penjaga bekerja sebagaimana mestinya (berhenti sebelum menyentuh database). Gerbang Preview menunggu database pratinjau terpisah (runbook C6).

## Tugas

1. Tipe (`tipe.ts`), pixel (`pelacak.ts`), konversi (`konversi.ts`), banner (`sponsor.ts`), verifikasi (`verifikasi.ts`), dan aturan (`pilihSlot`, `kodeIklan`, `teksBanner`).
2. Global `iklan` bertab, koleksi `iklan-harian`, endpoint beacon, view `/admin/iklan` dan `/admin/iklan/laporan`.
3. Komponen admin: kepala bagian, ringkasan, pratinjau banner, bar simpan, label banner, tombol Laporan, Laporan, dan gaya panel.
4. Situs: layout (kode, teks banner, skrip konversi), `BannerSponsor`, verifikasi di beranda, konversi di form pembaca, dan kiriman kalkulator dikenali skrip.
5. Migrasi `iklan_ads` dengan salinan data lama dan pencabutan hak Data API.
6. Tes unit, integrasi, dan E2E admin; perbarui spec lama (tab AdSense, ringkasan Fitur).
7. Dokumen: spesifikasi §28, CHANGELOG, CLAUDE.md, runbook rilis P, rencana ini, dan log keputusan.

## Pemeriksaan

- Type check, lint, unit, integrasi, cek migrasi, dan E2E penuh.
- Migrasi diuji di database kosong dan database bentukan v1.6.0 berisi Kode sematan dan kode verifikasi, dengan role `anon` dan `authenticated`.
- Situs dicek di server dev dengan Playwright: teks banner menyebut pixel, pixel hanya dimuat setelah Izinkan semua, banner sponsor tampil, dan tag verifikasi Meta di beranda.
- Tangkapan layar panel (terang, gelap, 390 px) dan Laporan.

## Temuan saat eksekusi

- E2E penuh pertama: 177 lulus, 5 gagal. Diperbaiki:
  - JS halaman tools 63 byte di atas anggaran (lihat keputusan konversi di atas);
  - axe di panel: tombol "Tambah" array memakai warna bawaan Payload `elevation-400` (gagal kontras), kini `elevation-650` di panel; tombol menu baris array (`.popup-button`) tanpa nama aksesibel milik Payload, dikecualikan dari cek panel seperti pelanggaran bawaan Payload lain sejak Rencana 8A;
  - Laporan melebar 11 px di 375 px karena tabel pembaca layar grafik; `figure.iklan-grafik` kini `overflow: hidden`;
  - `pantau.spec.ts` gagal karena data contoh klik Google bertanggal tetap (6 Oktober sampai 2 November 2026) sudah keluar dari jendela dashboard; kini relatif terhadap hari tes (`AKHIR_CONTOH`).

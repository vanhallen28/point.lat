# Rencana 15: Pratinjau langsung menu Tampilan (v1.9.0)

Spesifikasi §29. Permintaan pemilik 27 Desember 2026: pratinjau langsung di setiap halaman Tampilan, dan isi pratinjau bisa diubah langsung; suntingan langsung tampil. Dikerjakan langsung di sesi utama setelah v1.7.0 ("ya jalankan"). Semula disiapkan sebagai v1.8.0; saat push, `master` sudah berisi v1.8.0 kalkulator Gaji PNS dari sesi Claude lain (PR #1), jadi commit ini di-rebase dan menjadi v1.9.0.

## Keputusan desain

- **Live Preview bawaan Payload, tanpa paket baru.** Bingkai, ukuran layar, dan pengiriman data form sudah ada di Payload 3.92 (`admin.livePreview`). Protokolnya kecil (bingkai mengirim `ready`, Payload mengirim `payload-live-preview` berisi data form dan `payload-document-event` setelah simpan), jadi tidak memakai `@payloadcms/live-preview-react` (dependensi baru butuh persetujuan pemilik).
- **Render di server, patch teks di browser.** Halaman pratinjau merender komponen situs yang sama dari database tanpa cache; ketikan di form hanya mengganti teks bertanda di DOM. Perubahan struktur tampil setelah simpan (`router.refresh()`). Tidak perlu menyusun ulang tampilan dari data form mentah (relasi belum terisi).
- **Grup rute `(pratinjau)` dengan root layout sendiri.** Layout situs ISR tidak bisa tahu halaman pratinjau (layout tidak membaca path), jadi header dan footer dirender halaman pratinjau sendiri dengan penanda. Tanpa skrip persetujuan, pixel, AdSense, dan statistik kunjungan.
- **Penanda hanya di pratinjau.** Opsi `sunting` di susunan tampilan; komponen merender `data-sunting` hanya bila ada jalur. Label di `TautanAktif` dibungkus `<span>` dari server, karena mengubah komponen klien itu menambah JavaScript semua halaman (halaman tools sudah di batas 160 KiB).
- **Jalur berid baris** (`tataLetak[id].judul`), karena indeks berubah saat diurutkan dan daftar tampil tersaring.
- **Simpan dari form admin, bukan API langsung.** Pesan sunting mengisi field di state form lalu memanggil `submit` Payload, jadi validasi, hook, revalidasi, riwayat versi, dan toast sama dengan menekan Simpan atau Publikasikan. Global berdraf (Beranda) diterbitkan sesuai pilihan pemilik "langsung tampil".
- **Tombol berlabel** menggantikan tombol mata Payload (dua tombol bernama sama membingungkan pembaca layar).
- **Tidak terbuka otomatis** (`openByDefault` tidak dipakai): bingkai mempersempit form, dan panel Iklan & Ads berganti ke tata letak sempit. Payload mengingat pilihan pengguna.

## Langkah

1. `src/modules/pratinjau/jalur.ts` (jalur, path form, nilai dari data, rapikan) dan `config.ts` (bagian, URL dari asal permintaan, ukuran, `pratinjauLangsung`); slug `pratinjau` dicadangkan.
2. Opsi `sunting` di `susunBeranda`, `susunHeader`, `susunFooter`, dan `ambilBeranda` (`draf`), `ambilHeader`, `ambilFooter`; `data-sunting` di komponen beranda, `KotakNewsletter`, `Header`, `Footer`.
3. `src/modules/pratinjau/data.ts` (`ambilPratinjau`), halaman dan layout `(pratinjau)`, `PratinjauPersetujuan`, `PenyuntingPratinjau`, `pratinjau.css`, `metadataPratinjau`.
4. `admin.livePreview` dan `PratinjauLangsung` di lima global; import map.
5. Tes unit `pratinjau.test.ts`, E2E `pratinjau.spec.ts`; dokumentasi (spesifikasi §29, CHANGELOG, CLAUDE.md, runbook Q).

## Temuan saat eksekusi

- Payload menyimpan pilihan pratinjau terbuka per pengguna, jadi tes kedua di database E2E yang sama menemukan tombol "Tutup pratinjau"; tes kini menerima kedua keadaan dan menutup pratinjau di akhir.
- Kotak newsletter punya `role="status"` sendiri; tes mencari status di dalam bar pratinjau.
- Tanpa perubahan skema (cek migrasi kosong). Unit 724, integrasi 208, E2E penuh 185 lulus dengan dua worker.

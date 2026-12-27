# Rencana 16: Artikel hero beranda (v1.10.0)

Spesifikasi §29, subbagian Artikel hero. Permintaan pemilik 27 Desember 2026: "tambahkan di sana untuk artikel yang akan di jadikan hero dan itu bisa di atur dan di ganti". Ditanya letaknya (kartu besar di bawah judul, menggantikan judul, atau di samping judul), pemilik menjawab "tetap sama seperti sebelumnya, namun konten itu bisa di rubah manual di cms admin". Jadi tata letak beranda tidak berubah; yang baru hanya pilihan artikel untuk kartu paling besar, di form dan di Pratinjau langsung.

## Keputusan desain

- **Field sendiri, bukan urutan daftar.** Sebelumnya kartu besar = artikel pertama daftar Artikel mozaik. Field **Artikel hero** (`artikelUtama`) membuat pilihan itu terlihat dan bisa diganti satu klik tanpa mengurutkan ulang daftar. Kosong = perilaku lama, jadi beranda produksi tidak berubah saat rilis.
- **Di blok mozaik, bukan di global atau blok hero.** Kartu besar adalah bagian mozaik (§25); menaruh field di blok itu menjaga satu sumber urutan kartu dan aturan "tidak diulang di Baris rubrik".
- **Ganti dari pratinjau lewat dialog, bukan isian teks.** Relasi tidak bisa diketik, jadi kartu besar membuka dialog pemilih (`<dialog>` bawaan, tanpa pustaka) berisi artikel terbit dari REST Payload. Pesan ke form admin tetap `point-sunting` yang sama dengan suntingan teks; penerima membedakan field relasi lewat daftar tetap `FIELD_RELASI_SUNTING` dan memeriksa nilainya (`nilaiSuntingSah`).
- **Simpan dan terbit seperti suntingan teks** (keputusan pemilik v1.9.0 "langsung tampil"), lewat `submit` form admin, jadi validasi relasi dan revalidasi beranda sama dengan tombol Publikasikan.
- **Paling banyak 5 kartu** (`MAKS_KARTU_MOZAIK`) setelah Artikel hero ditambahkan ke depan, karena tata letak mozaik memuat berita utama, dua samping, dan dua di baris kedua.

## Langkah

1. Field `artikelUtama` di `BlokMozaikPilihan`, `npm run generate:types`, migrasi `artikel_hero`.
2. `kartuMozaik(blok)` di `src/modules/konten/beranda.ts` (urutan, terbit saja, tanpa ganda, maksimal 5) dan penanda `artikelUtama` di bagian mozaik; tautan masuk di `pantau/tautan.ts`.
3. `data-ganti-artikel` di `MozaikPilihan`; `ATRIBUT_GANTI_ARTIKEL`, `FIELD_RELASI_SUNTING`, `nilaiSuntingSah` di `jalur.ts`; penerima di `PratinjauLangsung`.
4. `PemilihArtikel` dan pemakaiannya di `PenyuntingPratinjau`; gaya di `pratinjau.css`.
5. Tes unit (`beranda.test.ts`, `pratinjau.test.ts`), E2E `pratinjau.spec.ts`; dokumentasi (spesifikasi §29, CHANGELOG, CLAUDE.md, runbook R).

## Temuan saat eksekusi

- **Migrasi di database kosong gagal** di migrasi lama `beranda_portal`: langkah datanya memakai Local API, yang membaca global Beranda dengan skema terbaru, sedangkan kolom `artikel_utama_id` baru dibuat migrasi sesudahnya. Database produksi tidak terdampak (migrasi itu sudah berjalan), tetapi CI dan pemasangan baru memigrasi dari nol. Perbaikannya: `beranda_portal` melewati langkah data bila tabel `beranda` dan `artikel` kosong (tidak ada yang perlu dipasang atau diperbaiki). Aturan ini dicatat di CLAUDE.md untuk migrasi data berikutnya.
- **Esc di kotak pencarian berisi** hanya mengosongkan kotaknya (perilaku bawaan `input type="search"`), bukan menutup dialog. Pencarian kini dikosongkan setiap dialog tertutup, jadi dialog selalu dibuka dari daftar terbaru dan Esc pertama menutupnya.
- E2E memilih Artikel hero dengan simpan global Beranda dicegat (dibatalkan): isian form terisi dan bar pratinjau menulis gagal, tanpa mengubah beranda database E2E yang dibaca spec lain. Urutan kartu diuji unit.

## Perbaikan v1.10.1

- **Temuan pemilik** (tangkapan layar, 27 Desember 2026 21.48 WIB): Artikel hero sudah diisi dan Beranda berstatus Diterbitkan, tetapi situs langsung menampilkan "Tulisan terbaru" di bawah judul dan pratinjau tidak punya kartu untuk diklik. Data publik (`/api/globals/beranda?depth=1` dan `/api/artikel`): Artikel hero ID 9 dan kelima artikel daftar (9, 6, 8, 11, 10) adalah draf paket; artikel KPR yang terbit adalah ID 33 dengan judul mirip. Mozaik tanpa artikel terbit memang tidak dirender (sejak v1.4.0), jadi tidak ada umpan balik sama sekali.
- **Perbaikan:** `filterOptions` terbit di field Artikel hero dengan `validate` yang selalu lolos; catatan pilihan yang belum terbit dan kotak Pilih artikel hero di pratinjau; status terbit di pratinjau dari dokumen utama (`idTerbit`), karena relasi di pratinjau termuat dalam versi draf terakhirnya. Tes integrasi memastikan dokumen utama artikel terbit tetap terbit setelah draf baru disimpan.


# point.lat · Design Spec

**Tanggal:** 2026-11-03
**Status:** disetujui dan dibangun (v1.0.0, 7 November 2026). Revisi 9 dan 10 November 2026 (v1.1.0 sampai v1.6.0): lihat Riwayat revisi.
**Pemilik:** pemilik point.lat (penulis tunggal, dibantu asisten AI di CMS)
**Kanvas visual:** "point.lat · Arah Visual" (Arah 3 · Kartu Intinya dipilih)
**Log keputusan:** PROJECT WEB `claude/point-lat-decisions.md`

### Riwayat revisi

| Tanggal | Versi | Perubahan (keputusan pemilik) |
|---|---|---|
| 2026-11-03 | - | Spesifikasi awal: Vercel Pro, pnpm, Postgres lokal lewat Docker |
| 2026-11-07 | v1.0.0 | Vercel Hobby dulu (cron sekali sehari), npm menggantikan pnpm, pembaruan dikirim sebagai zip bernomor versi |
| 2026-11-09 | v1.1.0 | 1. Hosting **Vercel paket gratis (Hobby)**, bukan Pro (§2, §5, §18, §19). 2. **Full Next.js dengan perintah terminal npm** di semua dokumen. 3. **Setiap pembaruan dikirim sebagai zip + perintah terminal** (§21). 4. **Tanpa Docker: hanya Next.js, Vercel, dan Supabase**; data tersambung ke Supabase lewat kredensial bawaan akun Supabase (§5 Koneksi database). Ditambah: logo resmi dari file pemilik (§3, §4), jadwal 10 menit opsional lewat Supabase Cron (§5), peta skill lengkap (§20), saran trafik (§22) |
| 2026-11-09 | v1.2.0 | Admin lebih profesional mengikuti gambar referensi pemilik: tema bermerek, beranda admin baru, Dashboard SEO dengan perbandingan periode. Fitur mirip plugin WordPress lewat halaman Fitur dan Kode sematan (plugin unggahan tidak didukung). Form kontak disimpan di admin, pelanggan newsletter disimpan di Supabase dengan unduhan CSV, dan tombol bagikan (§23) |
| 2026-11-09 | v1.2.1 | Menu admin: grup yang bisa dilipat berupa baris berikon, jadi ikon setiap bagian tetap terlihat saat grup dilipat (§23, permintaan pemilik) |
| 2026-11-10 | v1.3.0 | Paket konten awal supaya situs tidak sepi: 12 artikel draf Uang & Karier dan Belajar dengan kartu sampul bergaya point., penjelasan enam kalkulator diperluas, dan tombol Impor paket konten di beranda admin (§24) |
| 2026-11-10 | v1.3.1 | Pembaruan keamanan: Next.js 16.4.5 dan sharp 0.35.5 (celah Next.js Oktober dan November 2026). Tanpa perubahan perilaku |
| 2026-11-10 | v1.4.0 | Tampilan media: kartu artikel bergambar bertanggal dan berpenulis, beranda bergaya portal (blok Strip kalkulator dan Baris rubrik), header dengan tanggal dan Topik hangat, pilar kosong disembunyikan, footer berkolom, tanggal terbit di artikel, dan draf halaman Redaksi (§25, permintaan pemilik) |
| 2026-11-10 | v1.5.0 | Statistik kunjungan di beranda admin: Hari ini, 7 hari, 30 hari, Total, kalender rentang dan Unduh CSV, grafik, sedang online, negara, kota, sumber (mesin pencari, media sosial, asisten AI, situs lain), halaman dan halaman masuk, perangkat, dan peramban. Dicatat point. sendiri tanpa cookie dan tanpa menyimpan IP, dengan saklar di Fitur (§26, permintaan pemilik) |
| 2026-11-10 | v1.6.0 | Otomasi artikel: AI mengusulkan topik, pemilik menyetujui, AI menulis draf lengkap dengan kartu sampul, pemilik mereview, lalu draf terbit sendiri di slot jadwal pilihan pemilik dan dikabarkan ke mesin pencari. Cron Vercel menjadi enam jadwal terbit dan lima jadwal otomasi sehari (§27, permintaan pemilik) |
| 2026-12-27 | v1.7.0 | Panel Iklan & Ads seperti contoh pemilik: saklar utama, pixel dan tag Google (Analytics, Tag Manager, Ads), Meta, TikTok, dan platform lain cukup dengan ID, Kode khusus (pengganti Kode sematan), event konversi, verifikasi domain, teks banner persetujuan, Google AdSense, banner sponsor, dan halaman Laporan tayangan, klik, dan konversi yang dihitung situs sendiri (§28, permintaan pemilik) |
| 2026-12-27 | v1.8.0 | Kalkulator Gaji PNS (`gaji-pns`) sebagai tools ketujuh, terbit lewat migrasi, dan rumus dimuat per kalkulator di browser (permintaan pemilik). Pratinjau langsung yang semula direncanakan untuk v1.8.0 pindah ke versi berikutnya |
| 2026-12-29 | v1.12.0 | Editor isi artikel bergaya CMS Aliya Syifaa: toolbar satu baris (H2, H3, tebal, miring, daftar, kutipan, catatan, kartu kalkulator, tabel, video, tautan, Tautan internal, Gambar), pilihan Tulis, Pratinjau, Berdampingan dengan pratinjau seperti di situs, dan Panduan menulis; penyimpanan isi tidak berubah, jadi artikel lama dan terbit tidak tersentuh (§31, permintaan pemilik) |
| 2026-12-28 | v1.11.0 | Blok Gambar di isi artikel: tombol Gambar di toolbar editor, keterangan dan teks alternatif per artikel, potong (bebas atau rasio) dan putar per pemakaian lewat URL Cloudinary, ukuran dan posisi kiri/kanan dengan teks mengalir (§30, permintaan pemilik) |
| 2026-12-27 | v1.10.1 | Artikel hero hanya menawarkan artikel terbit (pemilik sempat memilih draf paket yang judulnya mirip artikel terbit, sehingga mozaik tidak tampil); pratinjau Beranda menampilkan catatan pilihan yang belum terbit dan kotak Pilih artikel hero bila mozaik kosong (§29) |
| 2026-12-27 | v1.10.0 | Artikel hero beranda bisa diatur: field Artikel hero di blok Mozaik pilihan redaksi memilih kartu paling besar di bawah judul beranda, dan di Pratinjau langsung Beranda kartu itu bisa diklik untuk memilih artikel terbit lain yang langsung tampil di situs (§29, permintaan pemilik) |
| 2026-12-27 | v1.9.0 | Pratinjau langsung di lima global Tampilan (Beranda, Header, Footer, Newsletter, Iklan & Ads): situs tampil di samping form, ketikan di form langsung terlihat, dan teks di pratinjau bisa diklik lalu diketik; Enter menyimpan dan menerbitkan, jadi perubahan langsung tampil di situs (§29, permintaan pemilik) |

---

## 1. Ringkasan

point.lat adalah media edukasi praktis berbahasa Indonesia untuk pembaca usia 18-35. Isinya menjelaskan uang, karier, teknologi, pendidikan, dan kesehatan mulai dari intinya, lalu memberi alat (kalkulator) untuk langsung menghitung. Situs dibangun dengan Next.js + Payload CMS 3 di Vercel paket gratis (Hobby), database Supabase Postgres, dan media lewat Cloudinary. Infrastruktur hanya Next.js, Vercel, dan Supabase: tanpa Docker, semua perintah terminal memakai npm. Semua konten dan elemen tampilan bisa diedit dari CMS. Setiap kali konten terbit atau berubah besar, Mesin Indexing memberi tahu mesin pencari secara otomatis dan memantau status indeksnya.

### Kriteria sukses (operasional, bukan target trafik)

1. Pemilik bisa mengubah menu, homepage, footer, slot iklan, pengaturan SEO, parameter rumus kalkulator, dan semua isi tanpa menyentuh kode.
2. Setiap publikasi tercatat di log indexing dengan hasil tiap langkah, dan status indeks tampil di daftar artikel dalam 7 hari.
3. Halaman artikel dan tools memenuhi ambang "baik" Core Web Vitals di uji lab: LCP < 2,5 dtk, INP < 200 ms, CLS < 0,1.
4. Setiap artikel di pilar Uang & Karier dan Sehat punya penulis, minimal satu sumber, tanggal diperbarui, dan disclaimer.
5. Skrip design-audit tidak menemukan temuan Critical sebelum rilis.

## 2. Keputusan

| Topik | Keputusan |
|---|---|
| Arah konten | Hybrid: panduan evergreen + tools + explainer topik hangat |
| Pilar | Uang & Karier, Tekno, Belajar, Sehat. 60-90 hari pertama fokus artikel di Uang & Karier dan Belajar |
| Pengelola | Pemilik sendiri + asisten AI (AI tidak bisa menerbitkan) |
| Bahasa & pasar | Bahasa Indonesia (`id-ID`), pembaca Indonesia, sapaan "kamu" |
| Stack | Full Next.js (App Router) + Payload CMS 3 dalam satu aplikasi Next.js. Perintah terminal hanya npm (`npm ci`, `npm run dev`, `npm run migrate`), Node 26 |
| Hosting | Vercel **paket gratis (Hobby)**, fungsi di region `sin1` (Singapura). Pindah ke Pro hanya saat iklan dinyalakan, karena Hobby khusus penggunaan non-komersial (§19) |
| Database | Supabase Postgres (Singapura) lewat pooler, kredensial dari akun Supabase pemilik (§5). Tanpa Docker: pratinjau di komputer memakai proyek Supabase kedua |
| Pembaruan | Zip bernomor versi + perintah terminal npm untuk setiap pembaruan (§21) |
| Media | Cloudinary untuk semua gambar dan video, upload langsung dari browser |
| Monetisasi | Iklan (AdSense dsb.), slot dikelola CMS |
| Visual | Arah 3 · Kartu Intinya, dengan logo resmi POINT. dari file pemilik (§3) |
| URL artikel | `point.lat/{slug}` (datar), rubrik di `/{pilar}` |
| Indexing | Sitemap + Search Console API + IndexNow + URL Inspection. Google Indexing API opsional, mati secara default |
| Mode gelap | Di luar MVP. Token warna disiapkan supaya bisa ditambah |

## 3. Brand & konten

**Positioning:** media edukasi praktis untuk pembaca Indonesia 18-35 yang ingin cepat paham urusan uang, karier, teknologi, pendidikan, dan kesehatan. Setiap halaman dimulai dari intinya, lalu bisa langsung dihitung atau dipraktikkan.

**Nama:** di teks ditulis `point.` (judul tab, nama situs di schema, byline "Redaksi point."). Titik punya dua makna: "intinya" dan titik koordinat (.lat = latitude).

**Logo (dari file pemilik, sejak v1.1.0):** logotype **POINT.** dengan huruf kapital geometris bergaris tipis. Huruf O adalah tanda: cincin tebal, cincin tipis dengan satu titik biru di orbitnya, dan panah biru bergelombang yang naik dari sebuah titik ink (dari titik awal menuju inti). Logotype ditutup titik biru besar.

| File | Pakai untuk |
|---|---|
| `logo-dark.png` | logotype di latar terang |
| `point-logotype-reversed-2000.png` | logotype di latar gelap (strip video, OG gelap) |
| `point-mark-ink.png` | tanda saja di latar terang (avatar, watermark) |
| `point-mark-putih.png` | tanda saja di latar gelap; dasar favicon |

Di situs, logo digambar ulang sebagai SVG inline (`src/components/dasar/Logo.tsx`) supaya tajam tanpa unduhan tambahan: bagian ink mengikuti warna teks, bagian biru memakai `merek-biru`. Favicon: tanda putih dan biru di kotak ink sudut membulat (`src/app/(frontend)/icon.svg`). File asli disimpan pemilik; ekspor turunan (PNG kecil, SVG) dibuat dari file itu, tidak digambar ulang dengan tangan.

Aturan pemakaian:
- Tinggi logotype minimal 24 px di layar (header 32 px, footer 26 px); di bawahnya cincin tipis hilang, jadi pakai tanda saja (minimal 16 px).
- Ruang kosong di setiap sisi minimal setinggi titik biru besar.
- Warna hanya ink atau putih, ditambah `merek-biru`. Tanpa gradien, bayangan, outline, atau warna pilar.
- Jangan mengganti huruf logo dengan Archivo, merenggangkan, memiringkan, atau memisahkan tanda dari huruf di logotype.
- Nama yang dibacakan pembaca layar tetap "point.".

**Tagline:** "Intinya dulu."

**Suara:**

| Sifat | Artinya | Bukan |
|---|---|---|
| Lugas | jawaban ada di kalimat pertama | dingin, ketus |
| Cermat | angka bersumber, ada tanggal update | kaku seperti jurnal |
| Akrab | bahasa sehari-hari, sapaan "kamu" | alay, penuh slang |

Aturan copy situs: tanpa em dash dan en dash, tanpa tanda seru di UI, kalimat aktif, CTA menyebut hasilnya ("Hitung gaji bersih", bukan "Submit").

**Rubrik (menu utama):** Uang & Karier · Tekno · Belajar · Sehat · Tools. Subkategori dikelola di CMS.

**Format konten** (masing-masing tipe artikel dengan aturan SEO sendiri):

| Format | Panjang acuan | Ciri wajib |
|---|---|---|
| Panduan | 1.500-2.500 kata | kotak Intinya, daftar isi, langkah, FAQ, sumber |
| Explainer | 600-900 kata | kotak Intinya, konteks "kenapa sekarang", sumber |
| Daftar & Perbandingan | 1.200-2.000 kata | tabel perbandingan, kriteria penilaian |
| Glosarium | 300-800 kata | definisi di kalimat pertama, link ke panduan terkait |
| Tools | 600-1.200 kata di bawah kalkulator | rumus, contoh hitung, sumber aturan |
| Video explainer | 30-60 detik | transkrip, artikel induk (Fase 2 untuk pipeline produksi) |

Panjang adalah acuan, bukan kuota. Brief menyesuaikan dengan hasil teratas di Google.

**Tools MVP (6):** Gaji Bersih (PPh 21 + BPJS), THR, Cicilan & KPR, Dana Darurat, BMI & Kebutuhan Kalori, IPK. Aturan pajak dan iuran diverifikasi ke sumber resmi (DJP, BPJS Kesehatan, BPJS Ketenagakerjaan, Kemnaker) saat build, dan disimpan sebagai parameter bertanggal di CMS.

**Rambu kredibilitas (YMYL):** halaman profil penulis, Kebijakan Redaksi (termasuk kebijakan penggunaan AI), Pedoman Media Siber, blok sumber di setiap artikel, label "Diperbarui", disclaimer otomatis untuk artikel di pilar Uang & Karier dan Sehat.

## 4. Visual: Kartu Intinya

### Warna (token)

| Token | Hex | Pemakaian |
|---|---|---|
| `ink` | `#111111` | teks utama, garis, tombol utama |
| `paper` | `#FFFFFF` | latar halaman |
| `sand` | `#F4F1EC` | latar chip, kotak newsletter, permukaan sekunder |
| `muted` | `#5C5852` | teks sekunder |
| `pilar-uang` | `#1F7A4D` | Uang & Karier (teks putih di atasnya) |
| `pilar-tekno` | `#C2410C` | Tekno (teks putih) |
| `pilar-belajar` | `#F2C230` | Belajar (teks ink) |
| `pilar-sehat` | `#FF8A80` | Sehat (teks ink) |
| `merek-biru` | `#2F6BFF` | titik dan panah logo, grafik merek. Bukan warna teks dan bukan warna pilar |

**Kontras terukur:** ink/paper 18,88:1 · ink/sand 16,76:1 · muted/paper 7,06:1 · muted/sand 6,27:1 · putih/uang 5,32:1 · putih/tekno 5,18:1 · ink/belajar 11,27:1 · ink/sehat 8,27:1 · uang sebagai teks di sand 4,72:1 · merek-biru/paper 4,50:1 · merek-biru/sand 3,99:1 · merek-biru/ink 4,20:1 (cukup untuk grafik, minimal 3:1). Warna pilar kuning dan koral tidak dipakai sebagai warna teks di latar terang. Warna pilar selalu didampingi label teks, tidak pernah jadi satu-satunya penanda. Dilarang: gradien biru-ungu, teks gradien, efek kaca, glow.

### Tipografi

Archivo (variable, sumbu `wdth` 62-125 dan `wght` 400-900), di-host sendiri dan dipangkas ke karakter Latin.

| Peran | Ukuran | Gaya |
|---|---|---|
| Display hero | clamp(72px, 14vw, 196px) | 900, wdth 68, uppercase, leading 0,86 |
| H1 artikel | clamp(34px, 4.4vw, 58px) | 900, wdth 80, leading 0,98 |
| H2 | 28-34px | 800-900, wdth 80-85 |
| Body | 18px (min 16px di HP) | 400, leading 1,6, lebar baris 60-75 karakter |
| Label/kicker | 13px | 800, uppercase, tracking 0,04em |

### Pola tata letak

- Header: logo POINT. (SVG, tinggi 32 px) + pill rubrik dengan titik warna pilar + tombol Tools hitam.
- Homepage: judul raksasa "INTINYA DULU.", kalimat pembuka, pencarian besar; mozaik kartu ukuran beragam (bukan grid kartu seragam); strip video 9:16 gelap; "Paling dicari pekan ini" (judul diubah pemilik 2026-11-05 dari "Paling dibaca pekan ini" karena datanya klik dari pencarian Google, bukan semua pembaca; artikel dengan klik Google terbanyak 7 hari terakhir dari sinkron Search Analytics harian; selama datanya belum cukup untuk semua tempat, blok ini menampilkan tulisan terbaru dengan judul "Tulisan terbaru", keputusan pemilik 2026-11-05); slot iklan; newsletter; footer.
- Halaman artikel: kicker pilar, H1, deck, byline + diperbarui + waktu baca, kotak Intinya (latar warna pilar versi lembut atau sand, label "Intinya"), daftar isi, isi, blok sumber, FAQ, artikel terkait, profil penulis.
- Halaman tools: kalkulator di atas lipatan, hasil besar, lalu artikel penjelasan rumus.
- Radius 14px (kontrol), 24px (kartu). Target sentuh minimal 44px. Spasi kelipatan 4px.
- Breakpoint: 375 / 768 / 1024 / 1440. Kontainer maksimal 1200px, gutter clamp(16px, 4vw, 40px).

Ikon: satu set stroke (Lucide), tanpa emoji.

## 5. Arsitektur

```
Browser ──► Vercel (Next.js App Router)
              ├─ Halaman publik (statis + revalidasi per tag)
              ├─ /admin (Payload 3)
              ├─ /api/* (Payload REST/GraphQL, webhook, job runner)
              └─ Modul: indexer · seo · hitung · media · iklan · ai
            ├──► Supabase Postgres (data, antrean job, log)
            ├──► Cloudinary (upload, simpan, transformasi, CDN media)
            ├──► Google Search Console API / URL Inspection API
            ├──► IndexNow (api.indexnow.org)
            └──► Claude API (asisten AI, hanya dari server)
Vercel Cron ──► /api/jobs/run sekali sehari (vercel.json, batas paket Hobby)
Supabase Cron (opsional) ──► /api/jobs/run setiap 10 menit (pg_cron + pg_net, rahasia dari Vault)
```

**Rendering:** halaman publik dirender statis dan di-cache dengan tag (`article:{id}`, `pilar:{slug}`, `home`, `sitemap`). Hook Payload `afterChange`/`afterDelete` memanggil `revalidateTag` untuk tag yang terdampak. Komponen server sebanyak mungkin, JavaScript klien hanya untuk kalkulator, pencarian, iklan, dan banner persetujuan.

**Penjadwal:** endpoint job runner `GET /api/jobs/run` (header `Authorization: Bearer CRON_SECRET`) menjalankan pekerjaan berulang: jadwal terbit artikel, retry indexing, cek status, sinkron Search Analytics harian, dan cek link rusak. Saat konten disimpan atau terbit, antrean langsung dijalankan lewat `after()` Next.js, jadi kabar ke Google dan IndexNow tidak menunggu jadwal.

- **Vercel Cron (wajib, paket gratis):** di Hobby cron hanya boleh sekali sehari, jadi `vercel.json` memakai `0 23 * * *` (sekitar 06.00 WIB, bisa meleset sampai 59 menit). Tanpa jadwal lain, artikel terjadwal terbit paling lambat sehari setelah waktunya, kiriman yang gagal diulang saat cron atau simpan berikutnya, dan cek status indeks serta sinkron Search Console berjalan sekali sehari.
- **Supabase Cron (opsional, gratis):** `pg_cron` + `pg_net` di proyek Supabase produksi memanggil endpoint yang sama setiap 10 menit, dengan `CRON_SECRET` disimpan di Supabase Vault. Ini mengembalikan jadwal 10 menit tanpa Vercel Pro, dan sekaligus menjaga proyek Supabase Free tetap aktif. Pemasangan dan cara mematikannya ada di runbook rilis H5. Catatan keamanan Supabase: header permintaan `pg_net` sempat tersimpan di tabel antreannya dan bisa dibaca role database yang boleh login, jadi `CRON_SECRET` hanya memberi izin menjalankan antrean (aman bila terpanggil dua kali) dan diganti bila bocor.

**Koneksi database:** Supabase pooler Supavisor mode transaksi (port 6543, IPv4) untuk fungsi Vercel di `sin1` (dekat Supabase Singapura), pool 5 koneksi per instance, koneksi menganggur ditutup 5 detik, TLS terverifikasi dengan sertifikat CA Supabase (`DATABASE_CA`). Skema produksi dan pratinjau hanya lewat migrasi Payload (`src/migrations`) yang dijalankan build Vercel sebelum `next build` (dan `npm run migrate` dari komputer untuk proyek pratinjau); push skema hanya ke Postgres tes di mesin CI dan sesi pengembangan Claude. Data API Supabase dimatikan dan hak `anon` dan `authenticated` atas skema `public` dicabut migrasi. Deploy produksi dan pratinjau menandai databasenya dan menolak database milik lingkungan lain; pratinjau memakai proyek Supabase sendiri. (Rencana 8C)

**Tanpa Docker (keputusan pemilik 2026-11-09):** proyek hanya memakai Next.js, Vercel, dan Supabase. `docker-compose.yml`, `Dockerfile`, dan folder `docker/` dihapus di v1.1.0.

| Tempat | Database |
|---|---|
| Produksi (`point.lat`) | proyek Supabase produksi, env Vercel Production |
| Pratinjau di komputer pemilik (`npm run dev`) dan deploy Preview Vercel | proyek Supabase kedua `point-lat-pratinjau` (paket Free, Singapura), di `.env` lokal dan env Vercel Preview |
| Tes otomatis | Postgres bawaan runner GitHub Actions (CI) atau Postgres sistem di sesi pengembangan, database sekali pakai; tidak pernah Supabase |

**Sinkron data lewat kredensial akun Supabase:** semua data (konten, pengaturan, log, antrean) tersimpan di Supabase, jadi apa pun yang diubah di CMS langsung ada di Supabase. Aplikasi tersambung dengan nilai yang diambil dari akun Supabase pemilik: `DATABASE_URL` (tombol Connect, Transaction pooler, port 6543) dan `DATABASE_CA` (Database Settings, SSL Configuration). Keduanya disimpan di env Vercel dan di `.env` lokal, tidak pernah di repo. Kunci API Supabase (publishable dan secret) tidak dipakai, karena Payload berbicara langsung dengan Postgres lewat SQL, sedangkan kunci API hanya membuka Data API REST Supabase. Data API itu sengaja dimatikan dan hak `anon` serta `authenticated` dicabut, supaya kunci yang bocor tidak bisa membaca atau mengubah data.

### Modul (antarmuka kecil, implementasi dalam)

| Modul | Antarmuka | Di dalamnya | Adapter |
|---|---|---|---|
| `indexer` | `kabari(payload, kabar[])` dengan jenis `terbit` / `ubah-besar` / `pindah` / `hapus` (dipanggil hook koleksi); `jalankanIndexer(payload)` (cron dan `after()`) | antrean job di Postgres, dedup per URL dan langkah, jendela kirim sitemap dan IndexNow, retry 1/5/30 menit, kuota harian Google, cek status bertahap, klaim atomik, log | `searchConsole`, `indexNow`, `googleIndexing` (opsional), `palsu` untuk tes dan pratinjau (dipilih `INDEXER_ADAPTER`) |
| `pantau` | `jalankanPantau(payload)` (cron: tugas harian dan cek tautan luar); `ambilDashboard(payload)` (dashboard SEO admin) | sinkron Search Analytics harian (total harian, ringkasan 28 dan 7 hari per halaman), retensi log, pindai tautan (internal rusak, alamat lama, halaman yatim), cek tautan luar mingguan, klaim tugas atomik | Search Analytics (akun layanan yang sama dengan `indexer`), pemeriksa tautan HTTP, `palsu` untuk tes (dipilih `INDEXER_ADAPTER`) |
| `seo` | `metadata(doc)`, `jsonLd(doc)`, `analisis(doc) → daftar cek` | aturan judul/meta, canonical, robots, schema per tipe, skor checklist | (tidak ada seam, fungsi murni) |
| `hitung` | `hitung(toolId, input, tanggal) → hasil + rincian` | rumus per tool, pemilihan parameter sesuai tanggal berlaku | (fungsi murni, parameter dari CMS) |
| `media` | `unggah(file) → {publicId, meta}`, `url(publicId, preset)` | tanda tangan upload, preset transformasi, OG image | `cloudinary` (adapter `@payloadcms/plugin-cloud-storage`), `palsu` untuk tes |
| `iklan` | `pilihSlot(pengaturan, posisi, id?)` dan `<SlotIklan slot={...}/>` (pengaturan dari `muatIklan()`); `skripAwal()`, banner persetujuan, dan `PemuatIklan` di layout; `isiAdsTxt` untuk `/ads.txt` | syarat slot tampil, posisi dan ukuran tetap, iklan tengah artikel setelah paragraf ke-N, persetujuan di browser (cookie bertanggal dan berversi, Consent Mode v2), lazy-load setelah persetujuan dan saat slot hampir terlihat, ruang dipesan | penyedia iklan AdSense (`adsense.ts`; tes mencegat domainnya di browser) |
| `ai` | `jalankan(payload, tugas, masukan, opsi)` untuk brief, draf per bagian, dan generator meta (endpoint `/api/artikel/asisten`); `periksaPola(blok)` dan `periksaKlaim(blok, sumber)` di browser | prompt, skema JSON, dan pemeriksa per tugas, batas 6 permintaan per menit per pengguna, cadangan anggaran bulanan atomik (US$, waktu Jakarta), log, pembersih em dash dan en dash | `asli` (Messages API lewat `fetch` dengan `ANTHROPIC_API_KEY`), `palsu` untuk tes, dev, dan pratinjau (dipilih `AI_ADAPTER`) |

### Struktur folder (rencana)

```
point-lat/
  CLAUDE.md                 aturan proyek (context-engineering)
  docs/superpowers/specs/   spesifikasi
  docs/superpowers/plans/   rencana implementasi
  src/app/(situs)/          halaman publik
  src/app/(payload)/        admin & API Payload
  src/collections/          koleksi Payload
  src/globals/              global Payload
  src/blocks/               blok konten & page builder
  src/modules/{indexer,seo,hitung,media,iklan,ai}/
  src/components/           komponen UI publik
  src/styles/tokens.css     token desain
  tests/                    unit, integrasi, e2e
```

## 6. Model konten (Payload)

### Koleksi

| Koleksi | Field utama |
|---|---|
| `artikel` | judul, slug, tipe (Panduan/Explainer/Daftar/Glosarium), pilar, subkategori, penulis, deck, **intinya** (2-4 poin, wajib), isi (Lexical + blok), FAQ, sumber (judul, URL, penerbit, tanggal akses), gambar utama (≥1200px), video terkait, tools terkait, artikel terkait (manual + saran), SEO (keyphrase, keyphrase sekunder, judul SEO, meta, canonical, index/noindex, tipe schema), status, jadwal terbit, `diperbaruiBesar` (tanggal, diisi saat saklar "perubahan besar"), `pakaiDrafAi` (hanya-baca, dinyalakan Asisten AI) dan checklist `reviewAi` (sumber dicek, angka dicek, insight penulis ditambahkan; wajib saat terbit bila `pakaiDrafAi`), `briefAi` (brief terakhir, tersembunyi), riwayat versi |
| `pilar` | nama, slug, warna, deskripsi, intro halaman rubrik, SEO, urutan |
| `subkategori` | nama, slug, pilar induk, deskripsi |
| `tools` | nama, slug, pilar, kalkulator (`toolId` yang dipetakan ke modul `hitung`), label & bantuan input, artikel penjelasan (blok), FAQ, sumber aturan, SEO |
| `parameterTools` | `toolId`, kunci (mis. `ptkp-dasar`, `ter-a`), nilai (satu angka) atau tabel (baris: label, batas, nilai; untuk tarif berlapis dan daftar pilihan), berlaku mulai, berlaku sampai, sumber, catatan. Kunci dan bentuknya divalidasi modul `hitung` |
| `video` | judul, slug, media Cloudinary (9:16), poster, transkrip, takarir WebVTT (opsional, dilayani `/video/{slug}/takarir.vtt`), durasi, artikel induk, pilar, SEO |
| `penulis` | nama, slug, foto, bio, keahlian, tautan (LinkedIn dsb.), artikel |
| `halaman` | judul, slug, page builder (blok: hero, teks, kartu, CTA, FAQ, embed tool), SEO |
| `media` | publicId Cloudinary, jenis, lebar, tinggi, durasi, alt (wajib untuk gambar), caption, kredit |
| `redirect` | dari, ke, kode (301/410), dibuat otomatis/manual, jumlah hit |
| `log404` | path, jumlah, terakhir, referer |
| `antreanIndexing` | langkah, path, jenis, jadwal, percobaan, tahap cek status (satu baris per langkah dan path, dihapus setelah selesai; hanya ditulis modul `indexer`) |
| `logIndexing` | URL, jenis, langkah, adapter, status (Berhasil / Gagal, dicoba lagi / Gagal / Dilewati / Ditunda), status HTTP, pesan, percobaan ke, waktu; hanya admin yang membaca |
| `statusIndeks` | path, status (Terindeks / Ditemukan, belum dirayapi / Dirayapi, belum diindeks / Belum dikenal Google / Dikecualikan Google / Error / Belum dicek), cek berikutnya, cek terakhir, dirayapi Google, tautan laporan Search Console, detail; tampil juga sebagai kolom di daftar artikel |
| `analitikHalaman` | path, klik/impresi/CTR/posisi 28 hari, klik dan impresi 7 hari, tanggal data terakhir (diganti setiap sinkron; dibaca dashboard dan blok "Paling dicari") |
| `analitikSitus` | tanggal (waktu Pasifik), klik, impresi, CTR, posisi seluruh properti per hari (disimpan 16 bulan) |
| `tugasSeo` | jenis tugas harian (`analitik`, `tautan`), status, mulai, selesai, berikutnya, pesan |
| `temuanTautan` | jenis (tautan internal rusak / alamat lama / halaman yatim), tujuan, pesan, dokumen sumber (diganti setiap pindai) |
| `tautanLuar` | URL situs lain di konten terbit, status (belum dicek / bisa dibuka / rusak / perlu dicek manual), kode HTTP, pesan, dicek pada, cek berikutnya, dokumen sumber |
| `logAI` | waktu, pengguna, tugas (brief / draf / meta), artikel, ringkasan (keyword atau subjudul; teks masukan dan keluaran tidak disimpan), model, mode adapter, token masuk dan keluar, biaya perkiraan (US$), durasi, status (berjalan / berhasil / gagal / anggaran habis), pesan; disimpan 13 bulan, hanya admin yang membaca |
| `pemakaianAI` | bulan (waktu Jakarta), terpakai (US$, termasuk cadangan permintaan yang sedang berjalan); hanya ditulis modul `ai`, tampil di global `asistenAI` |
| `pengguna` | email, nama, peran (`admin`, `editor`; MVP hanya admin) |

### Global

| Global | Isi |
|---|---|
| `header` | logo, menu (pilar + tautan bebas), tombol Tools |
| `footer` | tautan, teks hak cipta, tautan sosial, saluran WhatsApp |
| `beranda` | urutan & isi blok homepage (hero, mozaik pilihan redaksi, strip video, paling dibaca, newsletter, slot iklan) |
| `pengaturanSEO` | nama situs, judul default, pola judul, meta default, gambar OG default, organisasi (logo, sameAs), kode verifikasi, robots.txt; grup Mesin Indexing: status pemasangan (mode adapter, akun layanan Google, `CRON_SECRET`, kunci IndexNow; rahasia tidak ditampilkan), IndexNow key, properti Search Console, batas cek status per hari (bawaan 1.000), saklar Indexing API (mati) dengan peringatan, batas Indexing API (bawaan 200). Kredensial Google hanya di env server |
| `iklan` | aktif (bawaan mati), penyedia (AdSense), ID penerbit (`ca-pub-` 16 angka), mode uji (`data-adtest`), slot (ID, posisi yang sekaligus menentukan jenis halaman: artikel tengah setelah paragraf ke-N, artikel akhir, rubrik, tools, beranda; ukuran tetap 300 x 250, 336 x 280, atau 320 x 100; unit `data-ad-slot`; aktif; satu slot aktif per posisi kecuali beranda), baris `ads.txt` tambahan (baris AdSense dibuat otomatis dari ID penerbit) |
| `asistenAI` | status pemasangan (mode adapter, kunci API terpasang atau belum, model per tugas dari env, pemakaian bulan ini), aktif, anggaran bulanan (US$, bawaan 10), harga per model (US$ per juta token), sumber resmi per pilar untuk brief, frasa klise tambahan untuk cek pola |
| `newsletter` | cara (form point. atau tautan ke form penyedia), penyedia, teks form, tampil di akhir artikel, tautan arsip (§23) |
| `fitur` | saklar fitur pembaca: form kontak, newsletter, tombol bagikan, daftar isi, waktu baca (§23) |
| `kode-sematan` | kode pihak ketiga (Analytics, Pixel, chat) per posisi, dengan jenis persetujuan dan cookie-nya; hanya admin (§23) |

Validasi: kotak Intinya wajib sebelum terbit; alt gambar wajib; gambar utama ≥1200px; panjang judul SEO dan meta di luar rentang hanya peringatan, tidak memblokir.

## 7. URL & routing

| Rute | Isi |
|---|---|
| `/` | beranda |
| `/{slug}` | artikel (semua tipe kecuali glosarium) |
| `/{pilar}` dan `/{pilar}/{subkategori}` | halaman rubrik; tulisan lebih lama di `/{pilar}/halaman/{n}` dan `/{pilar}/{subkategori}/halaman/{n}` (24 per halaman, `/halaman/1` dialihkan ke alamat rubrik) |
| `/tools` dan `/tools/{slug}` | indeks tools dan kalkulator |
| `/glosarium` dan `/glosarium/{slug}` | glosarium |
| `/video` dan `/video/{slug}` | video |
| `/penulis/{slug}` | profil penulis; tulisan lebih lama di `/penulis/{slug}/halaman/{n}` |
| `/cari` | pencarian (noindex) |
| `/tentang`, `/kebijakan-redaksi`, `/pedoman-media-siber`, `/pasang-iklan`, `/kontak` | halaman statis |
| `/sitemap.xml`, `/sitemap/{jenis}.xml`, `/news-sitemap.xml`, `/robots.txt`, `/feed.xml`, `/ads.txt`, `/{indexnow-key}.txt` | teknis |

Slug pilar, subkategori, dan halaman tidak boleh bentrok dengan slug artikel (divalidasi di CMS), dan slug `halaman` dicadangkan untuk paginasi. Halaman paginasi punya judul (", halaman N") dan canonical sendiri, tetap diindeks, tetapi tidak masuk sitemap dan tidak dikabarkan Mesin Indexing; setiap artikel sudah ada di sitemap (panduan paginasi Google: jangan jadikan halaman 1 canonical seluruh urutan). Mengganti slug membuat redirect 301 otomatis, termasuk `/{pilar}/{subkategori}` saat slug subkategori berganti, subkategori pindah pilar, atau slug pilar berganti.

## 8. SEO

### Panel SEO per artikel

1. Keyphrase utama dan sekunder.
2. Checklist (hijau/kuning, tidak memblokir): judul SEO 50-60 karakter; meta 150-160 karakter; keyphrase di H1, slug, dan 100 kata pertama; hierarki H2/H3 tanpa loncat; kotak Intinya terisi; 3-5 link internal; 2-3 sumber eksternal; semua gambar punya alt; rata-rata panjang kalimat; gambar utama ≥1200px.
3. Peringatan kanibalisasi: keyphrase yang sama atau sangat mirip sudah dipakai artikel lain (ditampilkan dengan tautan).
4. Saran link internal dari artikel sepilar dan keyphrase terkait.
5. Pratinjau hasil Google (desktop/HP) dan kartu sosial (WhatsApp, Facebook, X).
6. Canonical, index/noindex, tipe schema, saklar "perubahan besar".

### Tingkat situs

- Sitemap index per jenis (artikel, pilar, tools, video, penulis, halaman) dengan `lastmod` yang hanya berubah saat perubahan besar.
- News sitemap: artikel terbit 48 jam terakhir.
- `robots.txt` dari CMS, merujuk sitemap index.
- Meta `max-image-preview:large` di semua halaman konten.
- RSS `/feed.xml`.
- Breadcrumb tampil dan sebagai schema.
- JSON-LD: `Article`/`NewsArticle` (explainer), `BreadcrumbList`, `Organization` (+ logo), `Person` (penulis), `VideoObject`, `WebSite`, `WebApplication` untuk tools. FAQ tetap ditulis sebagai isi; rich result FAQ (dihapus Google Mei 2026) dan HowTo (dihapus 2023) tidak diandalkan.
- Halaman yatim (tanpa link masuk) dilaporkan di dashboard: artikel dan halaman terbit (tidak noindex) tanpa tautan dari isi dokumen terbit lain, relasi pilihan editor (artikel terkait, tools, video), menu header dan footer, atau pilihan beranda. Daftar otomatis (rubrik, tulisan terbaru, artikel terkait otomatis, sitemap) tidak dihitung karena isinya berganti. Dihitung pindai harian di cron.
- Pengecek link rusak: tautan internal dicocokkan dengan database setiap hari (dokumen terbit, halaman indeks, redirect; tautan ke alamat lama yang dialihkan ikut dilaporkan); tautan ke situs lain dicek seminggu sekali (HEAD, GET bila HEAD ditolak, batas 10 detik, paling banyak 10 URL per jalan cron). 404 dan 410 atau domain hilang berarti rusak; kode lain dan batas waktu "perlu dicek manual".
- Log 404 dengan tombol "buat redirect" (form redirect dengan path terisi). Beacon pencatatnya dibatasi tanpa menyimpan IP: isian paling besar 2 KB, hanya dari halaman situs sendiri, paling banyak 200 path baru per 24 jam; batas laju per IP lewat aturan rate limit Vercel Firewall.

### Mesin Indexing

Pemicu: `terbit`, `ubah-besar`, `hapus` (artikel, tools, video, halaman, pilar), ditambah `pindah` untuk path lama saat slug berganti (path itu kini dialihkan, jadi tidak dikabarkan ke Indexing API). Perubahan besar artikel ditandai saklar "perubahan besar"; koleksi lain dikabarkan saat terbit, pindah, dan dihapus. Perubahan parameter kalkulator dikabarkan sebagai perubahan besar halaman tools yang memakainya. Dokumen noindex dianggap tidak publik.

| Langkah | Detail |
|---|---|
| 1. Revalidasi | `revalidateTag` halaman, rubrik, beranda, sitemap |
| 2. Search Console | `sitemaps.submit` untuk sitemap index, maksimal sekali per 30 menit sejak kiriman berhasil terakhir (kabar di antaranya menunggu dan tergabung) |
| 3. IndexNow | POST daftar URL ke `api.indexnow.org` dengan key dari CMS dan file `/{key}.txt`, satu POST untuk semua URL yang antre, maksimal sekali per 5 menit |
| 4. Google Indexing API (opsional) | hanya jika saklar aktif; `URL_UPDATED`/`URL_DELETED`; berhenti saat kuota harian (dari CMS, default 200) tercapai; banner peringatan bahwa penggunaan untuk artikel di luar ketentuan Google |
| 5. Cek status | URL Inspection API pada +6 jam, +24 jam, +3 hari, +7 hari, +14 hari, +30 hari (dua tahap terakhir keputusan pemilik 2026-11-05, karena domain baru sering belum dikenal Google lebih dari seminggu); berhenti saat Terindeks; cek di atas batas harian (CMS, bawaan 1.000 dari kuota Google 2.000 per properti) ditunda ke hari berikutnya. Tombol "Cek sekarang" di daftar Status indeks (hanya admin) memajukan cek satu URL lewat antrean, dibatasi kuota harian yang sama dan jeda 10 menit per URL |
| 6. Log | setiap langkah ke `logIndexing` |

Kegagalan: retry 3 kali dengan jeda 1, 5, 30 menit; setelah itu status Gagal di log (cek status: status indeks Error) dan peringatan di dashboard. Kuota Google habis (429): ditunda ke awal hari kuota berikutnya (tengah malam waktu Pasifik). Penghapusan dan batal terbit: URL keluar dari sitemap, halaman menjawab 404, atau 308 ke tujuan bila ada redirect (keputusan pemilik di Rencana 4A: redirect lewat `permanentRedirect()`, kode 410 di CMS menjawab 404), IndexNow tetap dikabari, dan `URL_DELETED` bila Indexing API aktif.

Antrean ada di Postgres. Vercel Cron memanggil `GET /api/jobs/run` (header `Authorization: Bearer CRON_SECRET`) sesuai jadwal di `vercel.json`; endpoint itu juga menjalankan job Payload yang jatuh tempo (jadwal terbit artikel). Saat konten terbit, antrean langsung dijalankan lewat `after()`. Lokal tanpa Vercel: `npm run indexer`. Adapter dipilih env `INDEXER_ADAPTER` (`asli` di produksi, `palsu` di pratinjau, lokal, dan tes).

Prasyarat: properti domain `point.lat` di Search Console; akun layanan Google Cloud dengan Search Console API aktif (Indexing API hanya bila saklarnya kelak dipakai), ditambahkan sebagai **Owner** properti. Kredensial disimpan di env Vercel (`GOOGLE_SERVICE_ACCOUNT_JSON`), tanpa pustaka Google: token akses dari JWT RS256 akun layanan.

### Dashboard SEO (di admin)

View admin `/admin/seo` dengan tautan di atas menu, hanya untuk admin: klik, impresi, CTR, dan posisi 28 hari (kartu angka dan grafik klik harian dengan tabel angkanya), halaman teratas per URL (Search Analytics API `searchanalytics.query`, data final, disinkron sekali sehari; data Google baru final 2 sampai 3 hari kemudian); ringkasan status indeks; log indexing terbaru dan jumlah langkah gagal 7 hari; tautan rusak; halaman yatim; 404 teratas dengan tombol "buat redirect"; status setiap tugas harian, dengan tombol "Pindai ulang sekarang" untuk pindai tautan (jeda 10 menit sejak pindai terakhir dimulai). Tanpa data (akun layanan belum diatur, adapter palsu, domain baru) dan saat sinkron gagal, setiap bagian menjelaskan sebabnya. Fase 2: daftar "perlu diperbarui" berdasarkan penurunan klik.

## 9. Media: Cloudinary

- Upload dari admin langsung ke Cloudinary (signed upload, tanda tangan dari endpoint server). File tidak melewati server Vercel, sehingga batas upload server sekitar 4,5 MB tidak berlaku.
- Upload preset dengan incoming transformation: gambar dibatasi lebar maksimal 2560px, `q_auto`; video dibatasi resolusi dan bitrate wajar.
- Folder Cloudinary per jenis (`point/artikel`, `point/video`, `point/penulis`, `point/og`).
- Pengiriman gambar: `f_auto,q_auto`, `srcset` responsif lewat image loader Next.js khusus Cloudinary, `width`/`height` selalu diisi untuk mencegah CLS, gambar di bawah lipatan lazy.
- Video: adaptive streaming (HLS) dan poster otomatis dari frame.
- Gambar OG otomatis: transformasi teks Cloudinary (latar warna pilar, judul Archivo, logo), dipakai bila editor tidak mengunggah gambar OG.
- Adapter: modul `media` sendiri di atas `@payloadcms/plugin-cloud-storage` (antarmuka `GeneratedAdapter`). Plugin Cloudinary komunitas dinilai saat build; dipakai hanya jika aktif dirawat dan mendukung signed client upload.
- Kredensial (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`) hanya di env server.
- Cloudinary tetap dipakai walau infrastruktur hanya Next.js, Vercel, dan Supabase (revisi 2026-11-09): Cloudinary adalah layanan fitur (seperti Google, Claude, dan AdSense), bukan server yang dijalankan pemilik, dan paket gratisnya mengubah ukuran, format, dan video. Supabase Storage paket Free hanya 1 GB tanpa transformasi gambar, jadi pindah ke sana butuh rencana tersendiri bila kelak diinginkan.

## 10. Asisten AI

Tugas (sidebar "Asisten AI" di editor artikel):

1. **Brief dari keyword:** search intent, format yang cocok, outline H2/H3, pertanyaan yang sering dicari, saran link internal dari database point, daftar sumber resmi yang wajib dicek. Mengikuti template brief skill seo-content-brief. Claude tidak bisa membuka Google, jadi brief memisahkan perkiraan Claude (intent, format, outline, pertanyaan, sudut pembeda, hal yang perlu dicek) dari data point. (artikel yang sudah memakai keyword itu, saran link internal panel SEO, sumber resmi per pilar dari global `asistenAI`, panjang acuan per format), ditambah langkah cek manual hasil teratas Google. Brief tersimpan bersama draf artikel.
2. **Draf per bagian:** satu H2 per permintaan, berdasarkan brief dan catatan penulis. Angka, tarif, dan tanggal hanya dari catatan penulis; selain itu ditandai `[cek angka]`. Draf disalin (HTML dan teks) ke editor isi, tidak disisipkan otomatis.
3. **Generator meta:** judul SEO, meta description, slug, alt gambar, kotak Intinya, FAQ. Setiap isian diterapkan lewat tombolnya sendiri dan bisa dibatalkan; alt gambar disalin (Claude tidak melihat gambarnya).
4. **Cek pola tulisan AI:** berdasarkan skill humanizer, disesuaikan bahasa Indonesia. Menandai klise ("Di era digital ini", "Tak hanya itu", "Mari kita bahas", "Kesimpulannya", "sangat penting untuk"), em/en dash, pola "bukan hanya X, tetapi Y", pola "serba tiga", kesimpulan generik, kalimat seragam panjangnya, per kalimat atau paragraf dengan alasannya. Daftar frasa bisa ditambah dari global `asistenAI`. Berjalan di browser tanpa API dan tanpa biaya.
5. **Cek klaim:** menandai kalimat berangka (persen, rupiah, jumlah, tanggal) atau beratribusi ("menurut", "penelitian") yang tidak bertaut dan tidak menyebut sumber di blok sumber, termasuk atribusi kabur ("para ahli"). Tanpa API: model tidak bisa membuka sumber, jadi kebenaran angka tetap diperiksa editor.

Model bawaan: brief dan draf `claude-sonnet-5-5`, generator meta `claude-haiku-5-5`; diubah lewat env `AI_MODEL` atau `AI_MODEL_{BRIEF,DRAF,META}`.

Fase 2: naskah video 45 detik + daftar shot (bahan untuk huashu-art-motion / remotion).

Pengaman:
- AI hanya memberi saran ke editor; tidak punya akses menerbitkan.
- Artikel yang memakai draf AI (menyalin draf bagian, menerapkan Intinya atau FAQ) wajib mencentang checklist review manusia (sumber dicek, angka dicek, insight/pengalaman penulis ditambahkan) sebelum tombol Terbitkan aktif. Validasinya juga berlaku untuk terbit massal dan terjadwal, dan tanda "memakai draf AI" yang sudah tersimpan tidak bisa dimatikan lewat form, API, atau update massal.
- Anggaran bulanan (US$, direset awal bulan waktu Jakarta) dihitung dari token setiap panggilan dikali harga per model di global `asistenAI`. Biaya maksimal permintaan dicadangkan sebelum Claude dipanggil, jadi anggaran tidak terlewati walau permintaan berjalan bersamaan. Saat habis, tombol AI nonaktif dengan pesan jelas; cek pola dan cek klaim tetap bisa dipakai.
- Semua pemanggilan dicatat di `logAI`; paling banyak 6 permintaan per menit per pengguna.
- Sidebar menyebut bahwa tombol AI mengirim teks yang dibutuhkan tugasnya ke Claude (Anthropic), dan meminta editor tidak menulis data pribadi di catatan penulis.
- Kunci API dan nama model di env server (`ANTHROPIC_API_KEY`, `AI_ADAPTER`, `AI_MODEL*`).

## 11. Iklan & privasi

- Slot dikelola dari global `iklan`; komponen `SlotIklan` memesan lebar dan tinggi sesuai ukuran tetap slot (CLS 0) dengan label "Advertisements" (keputusan pemilik: kebijakan penempatan AdSense hanya mengizinkan "Advertisements" atau "Sponsored links"; ditandai bahasa Inggris untuk pembaca layar), dan skrip AdSense dimuat setelah halaman interaktif, setelah pengunjung memilih "Izinkan semua", dan saat slot hampir terlihat. Unit yang tidak terisi tetap berukuran sama (tidak diciutkan).
- Posisi: artikel (setelah paragraf ke-N di tingkat atas isi, bila masih ada dua paragraf sesudahnya, dan setelah isi sebelum sumber dan FAQ), rubrik (setelah daftar tulisan), tools (setelah penjelasan, di luar kalkulator), dan beranda (blok Slot iklan).
- Banner persetujuan cookie (UU PDP No. 27/2022) di atas header, di dalam alur halaman (tidak menutupi isi): pilihan "Hanya yang perlu" dan "Izinkan semua", setara dan sejajar, dengan tautan Kebijakan Privasi. "Hanya yang perlu" berarti iklan tidak dimuat sama sekali (iklan non-personalisasi AdSense tetap memakai cookie untuk pembatasan frekuensi). Pilihan disimpan di cookie pihak pertama berversi dan bertanggal selama 12 bulan, dibaca di browser (halaman tetap statis), dan bisa diubah atau ditarik lewat "Pengaturan cookie" di footer; menarik persetujuan menghapus cookie iklan di domain situs dan memuat ulang halaman.
- Google Consent Mode v2: keempat sinyal ditolak sebelum skrip iklan apa pun; "Izinkan semua" membuka sinyal iklan (`ad_storage`, `ad_user_data`, `ad_personalization`), dan `analytics_storage` ikut dibuka hanya bila ada Kode sematan jenis Butuh persetujuan yang aktif (§23).
- Pengunjung EEA, Inggris, dan Swiss: iklan personalisasi di sana mensyaratkan CMP bersertifikat Google (TCF); pemilik memakai pesan European regulations di AdSense, Privacy & messaging.
- Tidak ada iklan di dalam kotak Intinya, di atas H1, atau di dalam kalkulator.
- `ads.txt` dari CMS: baris AdSense dari ID penerbit dan baris tambahan, 404 bila kosong.
- Halaman Kebijakan Privasi (teks hukum ditulis pemilik). Keputusan pemilik: saklar "Tampilkan iklan" ditolak selama halaman itu belum terbit, dan bila halaman itu ditarik dari terbit, banner, slot, dan skrip iklan berhenti tampil, jadi tautan banner tidak pernah mengarah ke halaman kosong.

## 12. Performa

| Anggaran | Nilai |
|---|---|
| LCP | < 2,5 dtk (uji lab HP, 4G lambat) |
| INP | < 200 ms |
| CLS | < 0,1 |
| JS klien setiap jenis halaman | Total < 160 KiB gzip, beranda tidak melebihi artikel, dan JS milik point. di luar kerangka Next/React < 25 KB (tanpa skrip iklan). Diubah pemilik 2026-11-04 dari < 70 KB, karena kerangka Next 16 + React 19 saja sudah 139,5 KB. Dijaga tes E2E `motion.spec.ts`. |
| Font | 1 file variable Archivo subset, `font-display: swap`, preload satu file |
| Gambar hero | prioritas tinggi, ukuran tepat, AVIF/WebP |

Lighthouse CI menolak build bila skor Performance HP < 90 di halaman contoh (beranda, artikel, tools). Dijalankan Rencana 8C di job E2E GitHub Actions (`lighthouserc.json`): beranda, artikel, rubrik, dan tools, median 3 kali, data E2E tanpa gambar Cloudinary dan iklan; skor < 90, CLS > 0,1, atau TBT > 200 ms menggagalkan CI, LCP > 2,5 dtk diperingatkan (LCP halaman pertama kunjungan adalah teks banner persetujuan; lihat §19).

## 13. Motion

- Kurva khas: `cubic-bezier(0.2, 0, 0, 1)` untuk 80% animasi; keluar memakai `cubic-bezier(0.3, 0, 1, 1)`.
- Durasi: 150 ms (hover, tekan), 250 ms (kartu, panel), 400 ms (perpindahan halaman).
- Masuk kartu: naik 12px + opacity, berurutan 40 ms, total < 300 ms, hanya sekali saat pertama terlihat.
- Perpindahan halaman: View Transitions API (CSS), elemen bersama untuk kartu → judul artikel.
- Reveal judul raksasa beranda: animasi CSS per kata (naik 0,3em + opacity, 400 ms, berurutan 80 ms), tanpa JavaScript, judul tampil di paint pertama. Diubah pemilik 2026-11-05 dari GSAP, karena GSAP membuat JS beranda 168,6 KiB (di atas anggaran §12) dan membuat judul menunggu skrip atau berkedip.
- Angka hasil kalkulator: animasi CSS saat hasil baru muncul (naik 0,3em + opacity, 250 ms), tanpa JavaScript animasi; hasil contoh dari server tidak dianimasikan. Diputuskan Rencana 5, karena GSAP (27,5 KB gzip) saja sudah melewati anggaran JS milik point. 25 KB, sedangkan kalkulator dan modul `hitung` sudah sekitar 13 KB.
- Tidak ada animasi berjalan terus (ambient). Hanya `transform` dan `opacity`.
- `prefers-reduced-motion: reduce` mematikan semua animasi dan View Transitions; konten tetap utuh.

## 14. Aksesibilitas

WCAG 2.2 AA: kontras sesuai §4, fokus terlihat (`:focus-visible`, ring 2px ink + offset), skip link, urutan heading berurutan, label terlihat di semua input, pesan error di bawah field dengan `aria-live`, target sentuh ≥44px, ikon tanpa teks memakai `aria-label`, `lang="id"`, tidak ada informasi yang hanya disampaikan warna.

## 15. Error handling

| Situasi | Perilaku |
|---|---|
| Validasi CMS gagal | pesan di field terkait, terbit diblokir hanya untuk aturan wajib |
| Langkah indexing gagal | retry backoff, lalu status Error + peringatan dashboard; publikasi tetap berhasil |
| Kuota Google habis | job ditunda ke hari berikutnya, dicatat |
| Upload Cloudinary gagal | pesan di dialog upload dengan tombol ulangi; dokumen tidak menyimpan media rusak |
| Input kalkulator tidak valid | pesan di bawah field (penyebab + cara memperbaiki), fokus ke field pertama yang salah |
| Parameter tools tidak ada untuk tanggal | kalkulator menampilkan pesan dan memakai parameter terakhir yang valid, dicatat |
| AI gagal / anggaran habis | pesan jelas di sidebar, editor tetap bisa menulis |
| 404 | halaman 404 dengan pencarian dan artikel populer, dicatat di `log404` |
| 500 | halaman error statis; error dikirim ke log Vercel |
| Database | backup harian Supabase (hanya paket Pro, 7 hari; paket Free tanpa backup otomatis, jadi cadangan mingguan menjadi satu-satunya cadangan) + GitHub Actions mingguan: `pg_dump` skema `public` lewat session pooler dengan role baca saja, dienkripsi ke kunci publik GPG pemilik, disimpan sebagai artifact repo 90 hari (terenkripsi, jadi tetap aman bila repo publik); runbook pemulihan `docs/operasional/pemulihan-database.md`. Diubah Rencana 8C dari bucket Supabase Storage: backup di proyek yang sama ikut hilang bila proyek dihapus, dan unggah ke Storage butuh kunci service role |

## 16. Testing & verifikasi

- **Unit:** `hitung` diuji dengan contoh perhitungan dari sumber resmi untuk setiap tool dan tanggal berlaku; `seo` (metadata, JSON-LD, checklist) dengan snapshot; `indexer` dengan adapter palsu (dedup, debounce, retry, kuota, urutan cek status); `media.url` untuk setiap preset.
- **Integrasi:** hook Payload memicu revalidasi dan job; validasi koleksi.
- **E2E (Playwright):** buat artikel → terbitkan → URL ada di sitemap dan news sitemap → log indexing tercatat; ganti slug → redirect 301 bekerja; kalkulator gaji menghasilkan angka contoh resmi; banner persetujuan menahan iklan.
- **Kualitas:** Lighthouse CI (§12), axe untuk aksesibilitas, skrip design-audit (tanpa temuan Critical), uji layar 375 / 768 / 1440 dan reduced motion.
- **CI:** GitHub Actions setiap push ke `master` dan pull request: type check, lint, unit, migrasi sesuai skema, integrasi, migrasi di database kosong lalu build, E2E, dan Lighthouse, tanpa rahasia produksi (Rencana 8C). Database tes dari PostgreSQL bawaan runner ubuntu-24.04 (`scripts/ci-postgres.sh`), tanpa container Docker (v1.1.0). Pemilik tidak perlu menjalankan tes di komputernya: centang hijau di GitHub adalah buktinya.

## 17. Cakupan

**MVP:** semua koleksi & global di §6; beranda, rubrik, artikel (4 tipe), tools (6), glosarium, penulis, pencarian, halaman statis; panel & dashboard SEO; Mesin Indexing; Cloudinary; asisten AI tugas 1-5; iklan + persetujuan; newsletter form (penyedia eksternal); RSS.

**Fase 2:** pipeline video explainer (naskah AI → huashu-art-motion/remotion → Cloudinary); newsletter otomatis dari artikel pilihan; deteksi artikel menurun; dashboard analitik lanjutan; mode gelap; peran editor/penulis tambahan.

**Di luar cakupan:** akun pembaca, komentar, forum, multi-bahasa, aplikasi mobile, paywall.

## 18. Setup dari pemilik

1. Akun Vercel **paket gratis (Hobby)** dan hubungkan domain `point.lat` (DNS). Pro baru saat iklan dinyalakan.
2. Proyek Supabase produksi (region Singapura untuk latensi Indonesia; Free cukup untuk mulai, Pro disarankan saat trafik besar karena backup harian dan tanpa jeda proyek) dan repo GitHub untuk kode, CI, dan backup mingguan.
3. Akun Cloudinary: cloud name, API key, API secret.
4. Google Search Console: properti domain `point.lat` (verifikasi DNS).
5. Google Cloud: proyek, aktifkan Search Console API (dan Indexing API bila nanti dipakai), akun layanan dengan kunci JSON, tambahkan email akun layanan (`client_email`) sebagai Owner di Search Console.
6. Env Vercel untuk Mesin Indexing: `INDEXER_ADAPTER=asli` (Production) dan `palsu` (Preview), `GOOGLE_SERVICE_ACCOUNT_JSON` berisi seluruh file kunci JSON (Production saja), `CRON_SECRET` acak minimal 16 karakter. Kunci IndexNow diisi di Pengaturan SEO; status pemasangan tampil di halaman yang sama.
7. Kunci Claude API: env Vercel `AI_ADAPTER=asli` dan `ANTHROPIC_API_KEY` (Production), `AI_ADAPTER=palsu` (Preview). Anggaran bulanan, harga per model, dan sumber resmi per pilar di Pengaturan, Asisten AI.
8. Akun AdSense (setelah konten cukup): ID penerbit dan unit iklan display berukuran tetap di global Iklan, pesan European regulations di Privacy & messaging, Kebijakan Privasi terbit sebelum iklan dinyalakan. Penyedia newsletter.
9. Database pratinjau: proyek Supabase kedua `point-lat-pratinjau` (Free, Singapura; bila produksi di organisasi Pro, buat di organisasi Free terpisah). Dipakai `.env` lokal untuk `npm run dev` dan env Preview Vercel. Data API Supabase dimatikan di kedua proyek.
10. Backup mingguan: kunci GPG khusus cadangan (kunci rahasia di pengelola password), role baca saja `cadangan_baca`, dan secret GitHub Actions `BACKUP_DATABASE_URL` dan `BACKUP_KUNCI_PUBLIK` (runbook pemulihan).
11. Opsional: Supabase Cron setiap 10 menit (ekstensi `pg_cron` dan `pg_net`, secret `cron_secret` di Vault; runbook rilis H5).
12. Komputer: Node 26 lewat nvm (npm ikut terpasang), git, dan unzip. Tidak perlu Docker. Untuk pemulihan darurat saja: klien `psql` dan `pg_restore` (Postgres.app di Mac, tanpa menjalankan servernya).

## 19. Risiko & mitigasi

| Risiko | Mitigasi |
|---|---|
| Vercel Hobby hanya untuk penggunaan non-komersial (iklan dan AdSense termasuk komersial), dan fitur yang melewati kuota gratisnya bisa diblokir sampai 30 hari | situs live di Hobby tanpa iklan; global Iklan tetap mati sampai pindah ke Pro; pantau Usage di dashboard Vercel |
| Cron Hobby hanya sekali sehari | `after()` saat simpan; Supabase Cron 10 menit opsional (§5) |
| Supabase Free: proyek dijeda setelah 7 hari sepi, tanpa backup otomatis, database 500 MB | cron harian (dan Supabase Cron) menjaga aktivitas; cadangan mingguan terenkripsi; pantau ukuran database; Pro saat mendekati batas atau saat iklan menyala |
| Tanpa Docker, tes tidak dijalankan di komputer pemilik | CI GitHub menjalankan semua tes di setiap push; pratinjau lokal memakai proyek Supabase pratinjau |
| Layanan di luar Next.js, Vercel, Supabase (Cloudinary, Google, Claude, AdSense) | semuanya API fitur dengan kredensial di env Vercel dan adapter palsu untuk tes; Cloudinary bisa diganti lewat rencana terpisah (§9) |
| Payload diakuisisi Figma (Juni 2025), arah jangka panjang belum pasti | lisensi MIT, data di Postgres sendiri, logika bisnis di modul terpisah dari Payload |
| Konten AI dianggap spam oleh Google | AI hanya membantu, checklist review manusia wajib, pengalaman/sumber nyata |
| Aturan pajak/BPJS berubah | parameter bertanggal di CMS, sumber dicatat, tes dengan contoh resmi |
| Empat pilar YMYL sekaligus memperlambat otoritas | fokus 60-90 hari pertama di dua pilar |
| Indexing lambat untuk domain baru | sitemap bersih, link internal kuat, distribusi (WhatsApp, newsletter), konten berkualitas; status dipantau |
| Biaya Cloudinary/Claude API naik | incoming transformation, preset terbatas, anggaran AI bulanan, pantau pemakaian |
| Cold start admin di serverless | halaman publik tetap statis; admin hanya dipakai pemilik |
| LCP lab HP kunjungan pertama di sekitar 2,5 dtk (artikel median 2,6 dtk di probe Rencana 8C): elemen LCP adalah teks banner persetujuan, dan font Archivo 90 KB ikut dimuat sebelum paint pertama | Lighthouse CI memperingatkan LCP > 2,5 dtk; font hanya sumbu `wght` (35 KB) menurunkannya ke 2,45 dtk tetapi menghilangkan judul ramping (`font-stretch`); font yang dipangkas ke rentang `wdth` yang dipakai menunggu keputusan pemilik |
| Database pratinjau di organisasi Free dijeda setelah 7 hari sepi | build pratinjau gagal sampai proyek dilanjutkan dari dashboard (data tetap ada 90 hari) |

## 20. Skill per tahap

Semua skill yang ditautkan pemilik aktif sesuai tahapnya. Di awal setiap tahap Claude memanggil skill itu lewat alat Skill (aturan using-superpowers: periksa skill yang relevan sebelum bertindak) dan mengikuti isinya; skill yang tidak relevan untuk tahap itu tidak dipanggil. Pemilik juga bisa memanggil skill mana pun langsung dengan `/nama-skill`.

| Tahap | Skill | Aktif saat | Hasil |
|---|---|---|---|
| Setiap sesi | using-superpowers | awal setiap permintaan | daftar skill yang dipakai untuk permintaan itu |
| Setiap sesi | context-engineering | awal sesi, ganti tugas, atau kualitas jawaban turun | `CLAUDE.md` dan log keputusan tetap ringkas dan benar |
| Ide & keputusan | brainstorming | fitur atau perubahan baru sebelum ada kode | pertanyaan satu per satu, 2-3 pendekatan, desain disetujui, spesifikasi diperbarui |
| Ide & keputusan | brand | logo, suara, warna merek, materi berlogo | aturan logo (§3), token merek (§4), cek konsistensi |
| Rencana | writing-plans | setelah desain disetujui | rencana per task dengan kode, tes, dan perintah npm |
| Rencana | codebase-design, design-an-interface | modul baru atau antarmuka modul berubah | modul dalam dengan antarmuka kecil; beberapa bentuk antarmuka dibandingkan sebelum dipilih |
| Build | executing-plans | menjalankan rencana | task per task dengan review |
| Build | ponytail | setiap tugas kode | perubahan terkecil yang menyelesaikan tugas, jawaban singkat |
| Desain & UI | design:design-system, ui-ux-pro-max, ui-styling | komponen, token, atau layar baru | komponen sesuai token Kartu Intinya, aturan UX dan aksesibilitas |
| Desain & UI | landing-page-design | beranda, halaman tools sebagai landing, Pasang Iklan | struktur halaman yang mengarah ke satu tindakan |
| Desain & UI | css-native | animasi dan efek | CSS modern (View Transitions, `@starting-style`, scroll-driven) tanpa JavaScript |
| Desain & UI | magic-ui | komponen efek React yang diminta | dipakai hanya bila lolos anggaran JS (§12) dan aturan motion (§13) |
| Desain & UI | theme-factory | dokumen, laporan, atau materi presentasi bertema (media kit iklan, laporan bulanan) | materi luar situs yang serasi dengan merek |
| Desain & UI | design | identitas merek lanjutan, banner sosial, aset kampanye | aset merek (pemilik juga bisa menjalankannya langsung) |
| Motion | motion-design | animasi baru | kurva dan durasi sesuai §13 |
| Motion | gsap, gsap-core, gsap-performance | animasi yang tidak bisa dengan CSS | GSAP hanya bila muat di anggaran JS 25 KB milik point.; gsap-performance mengukur dampaknya. Sekarang semua animasi situs CSS |
| Data | data:build-dashboard | dashboard SEO admin, laporan trafik | dashboard dari data Search Console |
| Konten | seo-content-brief | setiap artikel baru (juga tombol Brief di Asisten AI) | brief: intent, outline, pertanyaan, sumber wajib |
| Konten | technical-blog-writing | panduan dan explainer Tekno | artikel teknis yang akurat dan runtut |
| Konten | copywriting | judul, CTA, halaman Pasang Iklan, newsletter | copy yang menyebut hasil, sapaan "kamu" |
| Konten | design:ux-copy | label, pesan error, teks kosong di situs dan CMS | microcopy lugas tanpa tanda seru |
| Konten | humanizer | sebelum terbit (juga Cek pola di CMS) | pola tulisan AI ditandai dan diperbaiki |
| Konten | writing-skills, skill-creator | membuat atau memperbarui skill khas point. (gaya tulisan, checklist review) | skill baru yang bisa dipanggil `/nama` |
| Review | code-review | setiap task dan sebelum zip dikirim | temuan diperbaiki sebelum rilis |
| Review | design:design-critique | layar baru atau perubahan visual (mis. logo baru) | kritik hierarki, kontras, konsistensi |
| Review | design-audit | sebelum rilis | tanpa temuan Critical (§1 kriteria 5) |
| Video (Fase 2) | huashu-art-motion, remotion-render | pipeline video explainer | video 9:16 dari naskah, diunggah ke Cloudinary |

Dimuat di revisi v1.1.0: using-superpowers, brainstorming, dan brand (aturan logo). Hasil logo diperiksa lewat tangkapan layar 375 px dan 1440 px serta seluruh tes (unit 550, integrasi 164, E2E 153 dengan axe).

Dimuat di revisi v1.2.0: brainstorming (pilihan cakupan admin, pengganti plugin, form kontak, dan newsletter), dataviz (grafik beranda admin dan Dashboard SEO: satu seri biru merek, palet pilar diuji validator dan tidak dipakai untuk grafik berdampingan karena koral dan oranye terlalu mirip, warna status selalu dengan ikon dan label), dan docs (draf Kebijakan Privasi). Hasil diperiksa lewat tangkapan layar admin 1512 px terang dan gelap, situs 390 px, serta seluruh tes.

## 21. Alur pembaruan (zip + perintah terminal)

Setiap pembaruan dikirim ke pemilik sebagai `point-lat-vX.Y.Z.zip` (Z perbaikan, Y fitur, X perubahan besar) bersama blok perintah terminal npm yang siap ditempel. Zip berisi clone bersih `master` dengan riwayat git, tag versi, dan `origin` GitHub, tanpa `.env` dan tanpa `node_modules`. Riwayat untuk pemilik ada di `CHANGELOG.md`.

Perintah standar di Mac pemilik (folder dan nama zip disesuaikan dengan versi):

```bash
cd "$HOME/Documents/Virgiawan/website done"
rm -rf point-lat-lama
mv point-lat point-lat-lama
unzip -q "$(ls -t ~/Downloads/point-lat*.zip | head -1)"
cp point-lat-lama/.env point-lat/.env
cd point-lat
npm ci
git describe --tags
git push origin master
```

`git describe --tags` harus menampilkan versi zip (misalnya `v1.1.0`); `git push origin master` membuat Vercel membangun dan merilis otomatis (migrasi produksi ikut di build). Blok perintah untuk pemilik tidak pernah memuat komentar `#`: zsh, shell bawaan macOS, tidak menganggap `#` sebagai komentar saat perintah ditempel, sehingga `#` dan kata sesudahnya ikut terkirim sebagai argumen (terjadi saat memasang v1.1.0).

Setelah CI di GitHub hijau: `git push origin vX.Y.Z` untuk mengirim tag. Bila pembaruan membawa migrasi dan pemilik memakai pratinjau lokal: `npm run migrate` (ke proyek Supabase pratinjau di `.env`). Langkah sekali jalan (misalnya isi baru di `.env` atau langkah di dashboard) ditulis di kiriman yang membutuhkannya.

## 22. Saran trafik

Arah yang paling cepat menghasilkan trafik untuk media baru berbahasa Indonesia, berurutan dari dampak terbesar:

1. **Tools dulu, artikel di sekitarnya.** Kalkulator (gaji bersih, THR, KPR, dana darurat) dicari setiap bulan dan jarang dikerjakan media lain dengan baik. Setiap tools didampingi 3-5 artikel yang menautkannya (cara hitung, contoh kasus, perubahan aturan).
2. **Kalender musiman.** Terbitkan 3-4 minggu sebelum puncak pencarian: THR (sebelum Lebaran), SPT Tahunan (Januari sampai Maret), kenaikan UMP (November sampai Desember), PPDB dan SNBP/SNBT (awal tahun), kenaikan batas upah JP (Maret).
3. **Klaster per pilar.** Satu panduan induk per topik besar, artikel turunan yang menautkannya, dan glosarium untuk istilah. Fokus 60-90 hari pertama di Uang & Karier dan Belajar (§2).
4. **Explainer topik hangat dalam 24 jam.** Aturan pajak atau BPJS baru, perubahan kurikulum: kotak Intinya menjawab di kalimat pertama, lalu tautan ke tools terkait. Mesin Indexing mengabari Google dan IndexNow saat terbit.
5. **Perbarui, jangan hanya menambah.** Setiap bulan buka Dashboard SEO: halaman dengan impresi tinggi dan CTR rendah diperbaiki judul dan metanya; artikel yang angkanya berubah diperbarui dengan saklar "perubahan besar".
6. **Distribusi di luar Google.** Saluran WhatsApp (sudah ada di footer), newsletter, dan potongan video 9:16 di Instagram, TikTok, dan YouTube Shorts yang menautkan ke artikel induk.
7. **Kredibilitas YMYL.** Profil penulis lengkap, sumber resmi di setiap artikel uang dan kesehatan, tanggal diperbarui, dan disclaimer, karena Google menilai topik ini lebih ketat.

## 23. Ruang redaksi (admin) dan fitur pembaca (v1.2.0)

Keputusan pemilik 9 November 2026:
- Admin dibuat lebih profesional dengan cakupan merek, halaman awal, dan SEO.
- Tampilannya mengikuti gambar referensi dashboard korporat yang dikirim pemilik: menu kiri gelap, bidang terang, kartu putih, kartu angka beraksen warna, grafik, tabel, dan linimasa.
- Fitur mirip plugin WordPress diwujudkan lewat halaman **Fitur** dan **Kode sematan**. Mengunggah plugin tidak didukung, karena Vercel hanya menjalankan kode hasil build dan kode yang diunggah lewat admin adalah celah keamanan besar. Fitur baru datang lewat zip pembaruan (§21).
- Form kontak hanya disimpan di admin, tanpa email.
- Pelanggan newsletter disimpan di database point. (Supabase).

Rencana implementasi: `docs/superpowers/plans/2026-11-09-rencana-9-ruang-redaksi.md`.

### Tema admin

- **Merek.** Logo point. versi terbalik (tulisan putih, titik biru) dipasang di menu kiri, dan logo tinta di halaman masuk (`admin.components.graphics`). Hurufnya Archivo, dari file yang sama dengan situs.
- **Menu kiri** gelap (`#141414`) di tema terang dan gelap.
  - Ikon Lucide per menu dipasang lewat CSS mask (tanpa paket ikon). Penanda menu aktif berupa garis biru merek.
  - Grup menu: Ringkasan, lalu grup yang bisa dilipat Konten, Pembaca, Tools, SEO, Pengaturan, Tampilan (urutan pertama kali grup muncul di config).
  - Sejak v1.2.1 setiap grup yang bisa dilipat berupa baris berikon (Konten `library-big`, Pembaca `book-open-text`, Tools `wrench`, SEO `search`, Pengaturan `settings`, Tampilan `palette`), jadi grup yang dilipat tetap menunjukkan bagiannya. Isi grup menjorok dengan garis pandu dari tengah ikon grup. Grup yang dilipat tetapi berisi halaman yang sedang dibuka ditandai seperti menu aktif, dan grup Pembaca yang dilipat membawa jumlah pesan baru.
  - Di bawah menu ada kartu "Sinkron Google" (sinkron terakhir dan tanggal data terakhir), hanya untuk admin.
- **Bidang dan kartu.** Bidang krem `#f4f1ec`. Kartu putih bersudut 16 px dengan garis tipis.
- **Tombol utama** memakai biru aksi `#265fe8` (teks putih 5,4:1). Biru merek `#2f6bff` hanya 4,50:1 dengan teks putih, jadi dipakai untuk grafik dan penanda, tidak untuk tombol berteks.
- **Warna status** (baik, waspada, kritis) selalu disertai ikon dan label, tidak pernah warna saja.
- **Tema gelap Payload** tetap jalan: token admin punya nilai gelap sendiri.

### Beranda admin (`/admin`)

Beranda admin menggantikan daftar koleksi bawaan (`admin.components.views.dashboard`). Datanya dari `ambilRuangRedaksi()` di `src/modules/redaksi`. Halaman ini hanya membaca database point.; Google tidak dipanggil saat halaman dibuka.

- **Kepala:**
  - Sapaan sesuai jam Jakarta, dan tanggal.
  - Pilihan periode 7 atau 28 hari (tautan `?periode=`).
  - Lencana layanan: "normal" bila tugas harian terakhir berhasil dan tidak ada kabar Google yang gagal dalam 24 jam.
  - Tombol Tulis artikel.
- **Empat kartu angka:**
  - Klik dan impresi Google, dibanding periode sebelumnya. Arah perubahan ditandai tanda +/− dan panah, bukan warna saja, dan ada garis harian.
  - Artikel terbit, ditambah jumlah terbit pekan ini, draf, dan terjadwal.
  - Terindeks Google: x dari y halaman, dengan bar.
- **Kalender konten per pilar:**
  - Kolom: pekan lalu, pekan ini, pekan depan (Senin sampai Minggu, waktu Jakarta), dan Draf.
  - Chip terbit berisi warna pilar, chip terjadwal bergaris, chip draf bergaris putus.
  - Paling banyak 3 chip per sel, sisanya ditulis "+N lagi".
- **Klik per pekan:** 8 pekan, satu seri berwarna biru merek, dengan label angka di batang terakhir dan tertinggi.
- **Status indeks:** donat terindeks, menunggu, dan bermasalah, masing-masing dengan ikon, label, dan angka.
- **Terbit terbaru:** 6 artikel, dengan pilar, klik 7 hari, dan status Google.
- **Kesehatan situs:** persentase halaman terindeks, artikel tanpa tautan rusak, artikel dengan meta deskripsi, dan artikel yang punya tautan masuk (bukan yatim). Ditambah anggaran AI bulan ini.
- **Perlu perhatian:**
  - Isinya: pesan masuk baru, artikel AI yang belum direview, tautan rusak, 404 baru dalam 7 hari, dan kabar Google yang gagal dalam 7 hari.
  - Setiap baris membuka daftar yang sudah tersaring. Urutannya dari yang paling mendesak.
- **Peran editor:** editor melihat bagian konten (kartu artikel, kalender, terbit terbaru tanpa klik, pesan masuk, review AI). Data Search Console, status indeks, kesehatan situs, dan anggaran AI hanya untuk admin, sama dengan hak baca koleksinya.

### Dashboard SEO

- Gaya kartu dan chip sama dengan beranda admin.
- Pilihan periode 7, 28, atau 90 hari untuk ringkasan dan grafik. Setiap angka dibanding periode sebelumnya, dihitung dari total harian `analitik-situs` (disimpan 16 bulan). Bila data periode sebelumnya belum lengkap, tertulis "belum cukup data".
- Daftar halaman teratas tetap memakai angka 7 dan 28 hari dari sinkron harian.

### Fitur (global `fitur`, Pengaturan, hanya admin)

- **Saklar:**
  - Form kontak (mati)
  - Newsletter (mati, menggantikan saklar `aktif` di global `newsletter`; migrasi menyalin nilainya)
  - Tombol bagikan (mati)
  - Daftar isi artikel (nyala)
  - Waktu baca (nyala)
- **Ringkasan fitur yang diatur di tempat lain:** Iklan, Asisten AI, Mesin Indexing, dan Kode sematan, dengan status dan tautan ke pengaturannya.
- Mengubah saklar membuang tag cache `fitur`, yang dipakai halaman artikel, halaman statis, dan beranda.

### Kode sematan (global `kode-sematan`, Pengaturan, hanya admin)

- **Isian per kode:** nama, posisi (`head`, awal `body`, akhir `body`), jenis (Wajib atau Butuh persetujuan), nama cookie yang dipakai, aktif, dan kode HTML.
- **Cara dipasang:** kode aktif dikirim sebagai data JSON di layout situs. Pemuat kecil di browser memasangnya dan membuat ulang elemen `<script>` supaya berjalan. Kode tidak pernah berjalan di admin.
- **Persetujuan:**
  - Kode Butuh persetujuan baru dipasang setelah "Izinkan semua". Saat itu Consent Mode juga membuka `analytics_storage`.
  - Banner persetujuan muncul bila iklan siap atau ada kode Butuh persetujuan yang aktif. Seperti iklan, kode itu hanya jalan bila halaman Kebijakan Privasi terbit.
  - Menarik persetujuan menghapus cookie yang didaftarkan, lalu memuat ulang halaman.
- **Peringatan di admin:**
  - Setiap kode memperlambat halaman dan tidak dihitung dalam anggaran JS point. (§12).
  - Kode dari pihak tidak dikenal bisa mencuri data pembaca.
  - Hanya admin yang bisa mengisi.

### Form kontak

- **Tempat:** blok `formKontak` di halaman statis, misalnya halaman Kontak. Blok hanya tampil bila saklar Form kontak di menu Fitur menyala.
- **Isian:** nama, email, topik (Koreksi, Hak jawab, Kerja sama, Lainnya), pesan (20 sampai 5.000 karakter), dan centang persetujuan.
- **Pengiriman:** `POST /api/pesan-masuk/kirim`.
  - Form biasa tanpa JavaScript dialihkan 303 ke `#pesan-terkirim` atau `#pesan-gagal`, dan pesan hasilnya tampil lewat CSS `:target`.
  - Dengan JavaScript, jawabannya JSON.
- **Anti-spam:**
  - Kolom jebakan tersembunyi.
  - `Sec-Fetch-Site` harus `same-origin` bila header itu ada.
  - Isian paling besar 10 KB.
  - Paling banyak 5 kiriman per jam per sidik pengirim. Sidik adalah HMAC alamat IP dengan `PAYLOAD_SECRET` dan tanggal; IP mentah tidak disimpan, dan sidik dihapus setelah 24 jam.
- **Koleksi `pesan-masuk` (grup Pembaca):**
  - Status: Baru, Dibaca, atau Selesai.
  - Admin dan editor membaca dan mengubah status, hanya admin yang menghapus.
  - Pesan dibuat hanya lewat endpoint, dan tanpa email pemberitahuan.
  - Jumlah pesan Baru tampil di menu dan di beranda admin.
  - Pesan dihapus otomatis setelah 12 bulan oleh cron harian.

### Newsletter

- **Cara:** global `newsletter` mendapat pilihan cara, yaitu Form point. (disimpan di database, bawaan) atau Tautan ke form penyedia (perilaku lama).
- **Tempat form:** form email dengan centang persetujuan ada di blok newsletter beranda, dan opsional di akhir artikel (`newsletter.diArtikel`).
- **Pendaftaran:** `POST /api/pelanggan-newsletter/daftar`.
  - Email disimpan dalam huruf kecil.
  - Email yang sudah terdaftar dijawab sama seperti pendaftar baru, supaya tidak membocorkan siapa yang terdaftar.
  - Anti-spam sama dengan form kontak.
- **Koleksi `pelanggan-newsletter`** (grup Pembaca, hanya admin): tombol Unduh CSV di daftar pelanggan (`GET /api/pelanggan-newsletter/csv`).
- **Berhenti langganan:** di `/newsletter/berhenti`, lewat form email. Datanya dihapus, bukan ditandai. Slug `newsletter` dicadangkan untuk semua koleksi.
- **Belum ada pengiriman email.** Konfirmasi dua langkah dilakukan penyedia saat CSV diimpor.

### Tombol bagikan

- Tampil di halaman artikel setelah isi.
- WhatsApp, Telegram, X, dan Facebook berupa tautan biasa, tanpa skrip pihak ketiga.
- Salin tautan memakai JavaScript kecil.

### Kebijakan Privasi

Draf halaman Kebijakan Privasi diperbarui dengan:
- data form kontak dan newsletter: apa yang disimpan, untuk apa, berapa lama, dan cara meminta penghapusan;
- sidik IP yang disimpan 24 jam untuk anti-spam;
- kode pihak ketiga yang dipasang lewat Kode sematan, beserta cookie-nya.

### Batasan teknis

- Tanpa dependensi baru: form, CSV, ikon, dan grafik SVG ditulis sendiri. Plugin form-builder Payload tidak dipakai.
- Migrasi hanya menambah tabel dan kolom.
- Form kontak dan newsletter berfungsi tanpa JavaScript, dan anggaran JS halaman publik (§12) tetap dijaga `motion.spec.ts`.

## 24. Paket konten awal (v1.3.0)

Keputusan pemilik 10 November 2026 ("agar website terisi penuh tidak sepi seperti sekarang"):
- Cakupan: penjelasan enam kalkulator diperluas dan 12 artikel baru.
- Pilar: Uang & Karier dan Belajar, karena keduanya punya kalkulator dan musim pencarian (THR, SPT, SNBP, UTBK).
- Cara masuk: tombol **Impor paket konten** di beranda admin, bukan perintah terminal.
- Gambar: kartu sampul bergaya point., bukan foto stok.

Rencana implementasi: `docs/superpowers/plans/2026-11-10-rencana-10-paket-konten.md`.

### Isi paket

| Pilar | Subkategori | Artikel (slug) | Tipe |
|---|---|---|---|
| Uang & Karier | Gaji & Pajak | `cara-menghitung-gaji-bersih`, `pph-21-ter`, `ptkp-2026`, `cara-lapor-spt-tahunan-coretax` | panduan, explainer, explainer, panduan |
| Uang & Karier | BPJS | `potongan-bpjs-di-slip-gaji` | panduan |
| Uang & Karier | Hak Pekerja | `cara-menghitung-thr`, `cara-menghitung-upah-lembur` | panduan |
| Uang & Karier | KPR & Kredit | `cara-menghitung-cicilan-kpr` | panduan |
| Belajar | Kuliah | `cara-menghitung-ipk` | panduan |
| Belajar | Masuk PTN | `snbp-2027`, `utbk-snbt-2027` | explainer, panduan |
| Belajar | Beasiswa | `kip-kuliah` | panduan |

Setiap artikel:
- Judul, deck, tiga sampai lima poin Intinya, isi, FAQ, sumber (situs resmi lebih dulu, tanggal akses), isian SEO, kalkulator terkait, dan artikel terkait.
- Panjang isi paling sedikit 600 kata untuk panduan dan 550 untuk explainer, dengan contoh hitung, tabel, dan callout.
- Panel SEO (§7) hijau untuk semua butir:
  - judul SEO 50 sampai 60 karakter dan meta 150 sampai 160;
  - keyphrase di judul, slug, dan 100 kata pertama;
  - tiga sampai lima tautan internal, paling sedikit dua sumber luar;
  - kalimat rata-rata di bawah 20 kata.
- Aturan copy: tanpa em dash, en dash, dan tanda seru.
- Angka aturan sama dengan parameter kalkulator. Fakta yang berubah tiap tahun (jadwal 2027, besaran KIP Kuliah, libur Lebaran 2027) ditulis dengan tahun dan sumbernya.
- Topik yang angkanya belum terbit saat paket dibuat (UMP 2027) tidak dimasukkan.

Penjelasan keenam kalkulator (`src/seed/tools.ts`) diperluas menjadi sekitar 600 kata: cara memakai, contoh, kesalahan umum, dan sumber.

### Format sumber

- Artikel ditulis sebagai data TypeScript di `src/modules/paket/artikel/`, satu file per artikel. Isinya markdown terbatas yang diubah ke Lexical oleh `markdownKeLexical()` (`src/modules/paket/markdown.ts`, fungsi murni):
  - `##` dan `###` (H1 dan H4 ke bawah ditolak);
  - paragraf, daftar `- ` dan `1. `;
  - tabel pipa dengan baris `Tabel: Judul` opsional (blok Tabel perbandingan);
  - `> [!info|tips|peringatan] Judul` (blok Callout);
  - `[[tool:id]]` (blok Sematkan tools);
  - `[[baca:slug]]` (relasi Baca juga);
  - `**tebal**`, `*miring*`, dan tautan `[teks](url)`.
- Tautan `/slug` dan `/tools/id` menjadi tautan internal ke dokumennya. Tujuan yang tidak ada menjadi teks biasa.
- Tautan di dalam callout atau tabel ditolak, karena blok itu hanya menyimpan teks.
- Daftar paket dan urutannya di `paket-awal.ts`, beserta lima artikel untuk blok mozaik beranda.

### Kartu sampul

- PNG 1920 x 1080 per artikel di `src/modules/paket/sampul/`, dibuat sekali oleh `scripts/buat-sampul-paket.ts` (Playwright yang sudah ada dan Archivo). Hasilnya di-commit, bukan dibuat saat impor.
- Desain: latar warna pilar, dua cincin dari tanda logo, label pilar, kata kunci besar yang dipaskan otomatis (paling banyak dua baris), dan logo point.
- Isi penting ada di tengah, jadi tetap utuh saat Cloudinary memotong otomatis ke 16:9, 4:3, dan 1:1.
- Diunggah ke koleksi media saat impor dengan teks alt dan kredit "Kartu sampul point.".
- `outputFileTracingIncludes` di `next.config.ts` membawa file PNG ke fungsi `/api/[...slug]` di Vercel.

### Impor

- **Endpoint.**
  - `POST /api/artikel/paket-awal` (hanya admin, `tolakSelainAdmin`) menjalankan `imporPaket()` lewat `after()` dan menjawab 202. Selama impor lain berjalan, jawabannya 429.
  - `GET` yang sama mengembalikan status: jumlah artikel paket yang ada dan terbit, sedang berjalan atau tidak, dan hasil impor terakhir.
- **Kunci.** Satu impor sekaligus lewat baris `payload_kv` (`paket-awal:berjalan`, klaim atomik, kedaluwarsa 15 menit). Hasil impor terakhir disimpan di `paket-awal:hasil`.
- **Artikel.**
  - Dicari lewat slug, termasuk draf. Yang sudah ada tidak disentuh, jadi impor aman diulang dan sampul tidak diunggah dua kali.
  - Artikel baru dibuat dua tahap. Tahap pertama membuat dokumen dengan semua isian kecuali isi dan artikel terkait. Tahap kedua mengisi keduanya setelah semua id ada, supaya tautan antarartikel menunjuk dokumen.
  - Semuanya draf dengan `pakaiDrafAi` menyala, jadi checklist Review sebelum terbit (§10) wajib dicentang.
  - Draf tidak merevalidasi halaman dan tidak dikabarkan ke mesin pencari.
- **Subkategori.** Dibuat bila slug-nya belum ada. Slug yang sudah dipakai pilar lain dicatat sebagai galat, dan artikelnya masuk tanpa subkategori.
- **Tools.** Penjelasan diganti dengan versi baru hanya bila semua syarat ini terpenuhi:
  - tools masih draf dan belum pernah terbit (riwayat versi);
  - penjelasannya berbeda;
  - belum disunting, yaitu diubah tidak lebih dari semenit setelah dibuat seed.

  Selain itu dilewati dengan alasan.
- **Beranda.** Blok mozaik "Pilihan redaksi" ditambahkan tepat setelah hero, hanya bila beranda terbit, tidak punya perubahan belum terbit, dan belum punya blok mozaik. Kartunya tampil setelah artikel pilihannya terbit.
- **Galat.** Pilar atau penulis `redaksi` yang belum ada dicatat sebagai galat tanpa membuat dokumen setengah jadi.

### Kartu di beranda admin

- Kartu "Paket konten awal" hanya untuk admin, dan hilang setelah semua artikel paket terbit.
- Isinya:
  - jumlah artikel masuk dan terbit;
  - tombol impor ("Impor artikel yang belum masuk" bila sebagian sudah ada);
  - tautan ke daftar artikel paket;
  - tiga langkah sebelum terbit;
  - ringkasan impor terakhir dalam `<details>`.
- Tombol mengikuti pola aksi admin (§23): `aria-disabled`, `role="status"`, menanyakan status tiap 2 detik, lalu `router.refresh()`.

### Batasan teknis

- Tanpa perubahan skema dan tanpa dependensi baru.
- Tes:
  - unit untuk pengubah markdown dan setiap artikel paket (panel SEO, aturan copy, panjang, tujuan tautan internal);
  - unit untuk aturan tools dan mozaik;
  - integrasi untuk impor, impor ulang, terbit tanpa review, galat pilar, kunci, dan endpoint;
  - E2E untuk kartu dan tombol, dengan jawaban server ditiru supaya database E2E tetap.

## 25. Tampilan media (v1.4.0)

Permintaan pemilik 10 November 2026:
- "apa lagi yang kurang agar terlihat benar benar seperti media ?";
- lalu "kerjakan yang belum dikerjakan dan belum berfungsi".

Arah 3 "Kartu Intinya" tetap menjadi dasar: Archivo, ink, paper, sand, warna pilar yang selalu bersama namanya, dan Intinya di setiap kartu. Yang berubah adalah kepadatan dan sinyal media: gambar, tanggal, penulis, dan beranda yang dibuka dengan berita utama.

Rencana implementasi: `docs/superpowers/plans/2026-11-10-rencana-11-tampilan-media.md`.

### Kartu artikel

- **Susunan (`KartuArtikel`):**
  1. gambar utama 16:9 bersudut 16 px;
  2. baris pilar (titik warna dan nama) dan jenis tulisan;
  3. judul (heading);
  4. Intinya, paling banyak tiga baris;
  5. tanggal terbit dan nama penulis.

  Seluruh kartu satu tautan.
- **Tanpa gambar utama:** panel warna pilar dengan dua cincin dari tanda logo dan nama pilar besar (dekoratif, `aria-hidden`), jadi daftar tetap rapi.
- **Ukuran:**
  - biasa: daftar rubrik, penulis, cari, terkait, dan 404;
  - `besar`: berita utama beranda, gambar dimuat lebih dulu untuk LCP;
  - `sedang`: kartu samping berita utama;
  - `baris`: daftar ringkas dengan gambar kecil 4:3 di kiri, tanpa Intinya.
- **Gambar:**
  - lewat `propsGambar`: preset `hero` 16:9, atau `kartu` 4:3 untuk ukuran `baris`;
  - teks alt kosong, karena judul sudah ada di kartu;
  - `sizes` per ukuran.
- **Hover:** gambar membesar 4% (transform), judul bergaris bawah. Semuanya mati saat reduced motion.
- **Data:** `kartuArtikel` membaca `gambarUtama`, `terbitPada`, dan `penulis` bila query memuatnya (`SELECT_KARTU` dan `POPULATE_KARTU` di `data.ts`). Gambar berupa video tidak dipakai.

### Beranda bergaya portal

Urutan bawaan, diatur editor di Tampilan, Beranda:

1. **Kop:** judul "Intinya dulu." lebih kecil (sampai 92 px). Di layar lebar, judul di kiri dan kalimat pembuka serta pencarian di kanan, ditutup garis tebal.
2. **Pilihan redaksi:** label kecil, kartu `besar` (2fr), dan kolom samping berisi dua kartu `sedang`, dipisah garis tipis di layar lebar. Sisanya menjadi baris kedua.
3. **Paling dicari atau Tulisan terbaru:** kartu `baris` bergaris, dua kolom di layar lebar bila tanpa newsletter. Paling dicari berupa `ol` dengan nomor peringkat besar.
4. **Strip kalkulator (blok `stripTools`):**
   - pita sand selebar layar dengan judul besar dan teks dari editor;
   - kartu putih per kalkulator terbit, berisi titik dan nama pilar, nama, ringkasan, dan "Hitung";
   - tautan "Semua kalkulator";
   - tidak tampil bila belum ada kalkulator terbit.
5. **Baris rubrik (blok `barisRubrik`):**
   - satu bagian per pilar dengan garis atas 4 px warna pilar, judul bertitik, dan tautan "Semua tulisan {pilar}";
   - kartu biasa sebanyak `jumlah` (bawaan 4, 2 sampai 8);
   - pilar bisa dipilih editor (urutan editor) atau semua pilar (urutan `urutan`);
   - tulisan yang sudah tampil di Pilihan redaksi tidak diulang, dan pilar tanpa tulisan dilewati (`susunBarisRubrik`);
   - data dari satu query per pilar (`MAKS_RUBRIK_BERANDA` = 13 tulisan), hanya bila tata letak memuat blok ini.
6. **Newsletter.**

Blok lama (strip video, slot iklan) tetap bisa disisipkan di mana saja.

**Pemasangan di situs yang sudah berjalan.** `pasangBerandaPortal` (`src/modules/paket/beranda.ts`, aturan murni `rencanaBeranda`) menambahkan blok yang belum ada:
- mozaik berisi artikel pilihan paket tepat setelah hero, `tampilkanTools` mati karena ada strip kalkulator;
- strip kalkulator setelah Paling dicari;
- baris rubrik setelahnya.

Aturannya:
- Blok lain tidak dipindah.
- Beranda diterbitkan hanya bila tata letak versi terakhir sama dengan versi yang tampil (`adaPerubahanTertunda`), supaya perubahan editor yang belum terbit tidak ikut terbit.
- Dipakai impor paket konten dan migrasi `beranda_portal`.
- Sejak aturan ini, beranda dari data awal (berstatus draf tanpa perubahan tertunda) juga ikut dipasang.

### Header

- **Baris atas:**
  - tanggal hari ini (WIB, disembunyikan di HP). Header ISR, jadi tanggal ditulis di browser oleh skrip sebaris `skripTanggal` ke atribut `data-tanggal` dan ditampilkan CSS. Tanpa berkas JavaScript, karena anggaran JavaScript halaman tools sudah di batas;
  - navigasi **Topik hangat**: subkategori dari 20 tulisan terbit terbaru, tanpa duplikat, paling banyak lima (`susunTopik`), bisa digeser di HP.
- **Menu pilar** hanya menampilkan pilar yang punya tulisan terbit selain glosarium (`susunHeader` dengan `pilarTerisi`). Tautan biasa tetap tampil.
- **Cache:** `muatHeader` ikut bertag `artikel` dan `subkategori`.

### Footer

- Merek (logo, tagline, kalimat ringkas) dan kolom berjudul. Judul kolom berupa paragraf, bukan heading:
  - Jelajahi: menu header yang tampil ditambah Tools;
  - Tentang point.: tautan footer;
  - Ikuti point.: akun sosial dan Saluran WhatsApp.
- Kolom tanpa isi tidak dirender.
- Grid empat kolom di layar lebar.

### Artikel

Byline memuat "Terbit {tanggal}". "Diperbarui {tanggal}" hanya bila tanggalnya berbeda dari tanggal terbit.

### Halaman Redaksi

- Data awal dan migrasi membuat draf halaman `redaksi` (hanya di situs yang sudah punya halaman awal) dengan kerangka kotak redaksi:
  - penanggung jawab;
  - pemimpin redaksi;
  - penulis;
  - alamat;
  - email;
  - badan hukum;
  - koreksi dan hak jawab.
- UU Pers Pasal 12 mewajibkan perusahaan pers mengumumkan nama, alamat, dan penanggung jawab.
- Tautan footer ditambahkan pemilik setelah halaman terbit.

### Perbaikan paket konten

- **Tabel tanpa judul kolom.** Blok Tabel perbandingan mewajibkan label kolom dan teks sel. Tabel PPh 21 artikel THR v1.3.0 punya kolom pertama tanpa judul, jadi drafnya gagal diterbitkan.
  - `markdownKeLexical` kini menolak kolom tanpa judul dan sel kosong.
  - Tes integrasi menerbitkan setiap artikel paket.
  - Migrasi memperbaiki draf yang sudah masuk (`perbaikiDrafPaket`, label kosong menjadi "Komponen").
- **Penjelasan kalkulator.** `alasanLewatiTools` membandingkan teks per blok (`teksIsi`), bukan JSON, karena Payload menambah properti bawaan saat menyimpan.

### Batasan teknis

- Tanpa dependensi baru.
- Migrasi `beranda_portal` hanya menambah tabel dan kolom, lalu langkah data lewat Local API dalam transaksi migrasi. Hak Data API Supabase dicabut dari tabel baru.
- Tanpa komponen klien baru: tanggal header berupa skrip sebaris. Anggaran JavaScript §12 tetap dijaga `motion.spec.ts`.

## 26. Statistik kunjungan (v1.5.0)

Permintaan pemilik 10 November 2026: "di beranda admin tolong tambahkan statistik kunjungan ke website secara real dan detail dari ini 7 hari 30 hari dan total kunjungan tambahkan kalender nya juga agar bisa tarik data, dari negara mana sumber kunjungan dari mana dan mengunjungi halaman mana, jika ada tambahan dari anda untuk lebih melengkapi nya tolong tambahkan".

Statistik dicatat point. sendiri (first-party), tanpa layanan analitik pihak ketiga, tanpa cookie, dan tanpa dependensi baru. Data Google Search Console di beranda admin (§23) tetap terpisah: itu klik dari hasil Google, sedangkan statistik ini semua pembaca dari mana pun.

Rencana implementasi: `docs/superpowers/plans/2026-11-10-rencana-12-statistik-kunjungan.md`.

### Definisi

- **Tayangan:** satu halaman publik yang dibuka, termasuk pindah halaman di dalam point. tanpa muat ulang.
- **Kunjungan:** pembaca berbeda per hari (sidik harian berbeda), dijumlahkan per hari. Pembaca yang sama besok dihitung lagi, karena sidik berganti setiap hari.
- **Halaman masuk:** tayangan pertama sebuah kunjungan, yaitu tayangan yang perujuknya bukan point. Kanal, sumber, dan perujuk dihitung dari halaman masuk saja.
- **Sedang online:** sidik berbeda yang membuka halaman dalam 5 menit terakhir.

### Pencatatan

- **Skrip sebaris** (`skripKunjungan`) di akhir `<body>` layout publik: tanpa berkas JavaScript, jadi anggaran JS §12 tidak berubah. Skrip mengirim `navigator.sendBeacon` berisi `{ p: path, r: perujuk, s: utm_source }` ke `POST /api/kunjungan/catat` saat halaman dimuat dan setelah `pushState`, `replaceState`, atau `popstate` (navigasi klien Next.js), satu kali per path berturut-turut.
- **Skrip diam** bila `navigator.webdriver` (Playwright, Lighthouse, perambah tanpa kepala), Global Privacy Control, atau Do Not Track menyala, dan di halaman 404 (penanda `data-halaman-404` di `TidakDitemukan`).
- **Endpoint** selalu menjawab 204 dan mengabaikan: permintaan dari situs lain (`Sec-Fetch-Site`), isian lebih dari 1 KB atau cacat, bot dan alat otomatis (pola user agent), pengguna admin yang sedang masuk (cookie `payload-token`), dan path admin, API, atau aset.
- **Batas:** paling banyak 30 tayangan per sidik per menit dan 50.000 tayangan per hari untuk seluruh situs. Galat database hanya dicatat di log server; pembaca tidak pernah melihatnya.
- **Satu pernyataan SQL** (CTE): baris `kunjungan` (dengan `baru` bila sidik belum terlihat hari itu dan `masuk` bila perujuk bukan point.) dan tambah satu di `kunjungan-harian` (`INSERT ... ON CONFLICT`).

### Privasi

- **Tanpa cookie** dan tanpa penyimpanan peramban.
- **IP tidak disimpan.** `sidik` = HMAC-SHA256 dari tanggal WIB, IP, dan user agent dengan `PAYLOAD_SECRET`, dipotong 24 karakter. Sidik berganti setiap hari, jadi pembaca tidak bisa dilacak antarhari.
- **Lokasi** hanya negara dan kota dari header geolokasi Vercel (`x-vercel-ip-country`, `x-vercel-ip-city`); tidak ada koordinat.
- **Perujuk** disimpan sebagai domain saja, tanpa path. Aplikasi Android (`android-app://`) disimpan sebagai nama paketnya.
- **Masa simpan:** baris mentah 13 bulan (400 hari, dihapus cron harian `bersihkanKunjungan`); total per hari disimpan selamanya.
- Saklar **Statistik kunjungan** di Pengaturan, Fitur mematikan skrip di semua halaman.
- Kebijakan Privasi perlu satu paragraf statistik kunjungan (teks contoh di runbook rilis, bagian N).

### Sumber kunjungan

Urutan penentuan kanal:
1. `utm_source` mengalahkan perujuk: nama yang dikenal (misalnya `instagram`, `facebook`) masuk Media sosial, selain itu Kampanye.
2. Perujuk aplikasi Android dicocokkan nama paketnya (Google untuk aplikasi Google dan Discover, Gmail, YouTube, WhatsApp, dan lainnya).
3. Tanpa perujuk: Langsung (diketik, markah, aplikasi chat).
4. Perujuk point. sendiri: pindah halaman (bukan halaman masuk).
5. Domain dikenal: Asisten AI (ChatGPT, Perplexity, Gemini, Copilot, Claude; dicek sebelum Google karena Gemini memakai domain google.com), Mesin pencari (Google, Bing, Yahoo, DuckDuckGo, lainnya), Media sosial (Facebook, Instagram, X, TikTok, YouTube, LinkedIn, Threads, WhatsApp, Telegram, Pinterest, Reddit).
6. Selain itu: Situs lain, dengan nama domainnya.

### Beranda admin

Bagian **Statistik kunjungan** setelah kartu angka, hanya untuk admin:
- **Kepala:** jumlah pengunjung yang sedang online (titik hijau berdenyut, diam saat reduced motion).
- **Empat kartu ringkas** (tautan pilihan rentang): Hari ini, 7 hari, 30 hari, dan Total, masing-masing kunjungan, tayangan, dan perubahan dibanding periode sebelumnya. Hari ini dibandingkan dengan kemarin sampai jam yang sama, supaya pagi hari tidak selalu tampak turun. Total sejak data pertama.
- **Kartu rentang:**
  - judul rentang dan tombol **Unduh CSV** (`GET /api/kunjungan/csv?dari=&sampai=`, hanya admin; satu baris per hari dan kombinasi halaman, negara, kota, kanal, sumber, perujuk, perangkat, dan peramban; sel rumus dinetralkan);
  - pilihan Hari ini, 7 hari, 30 hari, Semua, dan **kalender** (`<input type="date">` Dari dan Sampai dalam form GET, tanpa JavaScript). Rentang tertukar dibalik, masa depan dipotong ke hari ini, paling panjang 400 hari. Parameter periode Google (`?periode=`) dipertahankan, begitu pula sebaliknya;
  - angka rentang: kunjungan, tayangan halaman (keduanya dengan perubahan), dan halaman per kunjungan;
  - **grafik** (skill dataviz): batang biru kunjungan dan garis oranye tayangan pada satu sumbu, per jam untuk rentang satu hari, per hari sampai 92 hari, per bulan untuk rentang lebih panjang. Tooltip per kolom dan tabel tersembunyi untuk pembaca layar. Palet lolos validator dataviz di tema terang dan gelap.
- **Sedang dibaca:** halaman yang dibuka pengunjung online, dengan judul.
- **Rincian** (10 baris teratas, kolom kunjungan dan tayangan, meter): Halaman paling banyak dibuka (dengan judul artikel, pilar, halaman, kalkulator, video, penulis, atau subkategori), Sumber kunjungan (kanal dengan persen), Negara (dengan bendera), Kota, Mesin pencari, media sosial, dan AI, Halaman masuk, Situs perujuk, Perangkat, dan Peramban.
- **Cara membaca angka ini:** definisi singkat. Bila rentang lebih panjang dari masa simpan baris mentah, catatan bahwa rincian hanya 13 bulan terakhir.
- Diperbarui setiap kali halaman dibuka; tautan Perbarui di kartu Sedang dibaca.

### Batasan teknis

- Tanpa dependensi baru dan tanpa komponen klien baru.
- Migrasi `kunjungan` hanya menambah tabel `kunjungan` dan `kunjungan_harian` dan kolom saklar Fitur; hak Data API Supabase dicabut dari kedua tabel dan sequence-nya.
- Setiap tayangan memanggil satu fungsi Vercel. Kuota Hobby 1 juta pemanggilan dan 4 jam CPU aktif per bulan, dipakai bersama seluruh situs; bila kuota habis, Vercel menghentikan fitur itu sampai 30 hari. Pemantauan dan saklar di runbook rilis, bagian N.

## 27. Otomasi artikel (v1.6.0)

Permintaan pemilik 10 November 2026: "buatkan ai automation, untuk kebutuhan membuat artikel otomatis index otomatis jadi saya tinggal publish saja, jika bisa publish pun otomatis bisa di atur oleh saya sendiri schedule publish nya, anda buatkan workflow automation nya".

Keputusan pemilik (dari empat pilihan yang ditanyakan):
1. **Review lalu antre:** draf AI dibuat otomatis; pemilik mereview, lalu draf terbit sendiri di slot jadwal yang ia atur. Tidak ada terbit tanpa review manusia (pengaman §10 tetap).
2. **Topik diusulkan AI**, disetujui atau ditolak pemilik sebelum ditulis. Pemilik juga bisa menambah topik sendiri.
3. **Jumlah draf diatur di admin.**
4. **Kartu sampul otomatis** bergaya point.

Rencana implementasi: `docs/superpowers/plans/2026-11-10-rencana-13-otomasi-artikel.md`.

### Alur

1. **Usulan topik.** Claude mengusulkan topik dari pilar dan subkategori, tulisan yang sudah ada, usulan sebelumnya (yang ditolak menandai selera pemilik), halaman paling banyak diklik dari Google, kalkulator, tanggal hari ini (topik musiman), dan arahan pemilik. Usulan yang sama atau sangat mirip dengan tulisan atau usulan lama dibuang (`tingkatMirip`). Usulan masuk koleksi `usulan-topik` berstatus menunggu.
2. **Persetujuan.** Pemilik menekan Setujui atau Tolak di kartu beranda admin, atau mengubah status di koleksi. Topik yang ditambah pemilik langsung disetujui.
3. **Draf.** Satu panggilan Claude per draf (`artikel`) menghasilkan judul, slug, deck, Intinya, isi markdown paket (§24), FAQ, sumber resmi, tiga kandidat judul SEO dan meta (dipilih yang panjangnya paling pas), keyphrase sekunder, kata sampul, dan daftar yang perlu dicek. Pemeriksa menolak isi yang tidak bisa diubah ke Lexical, kurang dari 600 kata atau 3 H2, atau tanpa Intinya dan FAQ. Draf dibuat lewat `imporPaket`: kartu sampul, subkategori baru bila perlu, tautan internal ke tulisan terbit, kalkulator tersemat, penulis dari pengaturan, dan tanda `pakaiDrafAi`. Usulan menyimpan daftar yang perlu dicek, jumlah penanda `[cek angka]`, dan skor panel SEO.
4. **Review.** Angka aturan yang tidak ada di bahan ditandai `[cek angka]`. Pemilik mencocokkan angka dengan sumber, menghapus setiap penanda, menambah pengalaman atau sudut pandangnya, mencentang tiga butir Review sebelum terbit, lalu menyimpan.
5. **Antrean terbit.** Draf otomatis yang checklist review-nya lengkap, tanpa `[cek angka]`, dan bergambar utama masuk slot kosong berikutnya (paling cepat 30 menit lagi) sebagai job `schedulePublish` Payload, jadi ikut tampil di kalender konten dan hitungan Terjadwal. Tombol Keluarkan menghapus job-nya.
6. **Terbit dan indexing.** Job terbit dijalankan cron di jam slot; validasi koleksi berjalan lagi saat terbit, lalu Mesin Indexing (§7) mengabari Google dan IndexNow seperti terbit biasa.

### Jadwal (Vercel Hobby)

Hobby mengizinkan 100 cron per proyek, masing-masing sekali sehari dengan ketepatan per jam:
- `GET /api/jobs/run` enam kali sehari di jam slot terbit: 06.00, 09.00, 12.00, 15.00, 18.00, dan 21.00 WIB (UTC 23, 2, 5, 8, 11, 14). Setiap jalan juga mengantrekan draf yang baru direview. Slot 09.00 terbit antara 09.00 dan 09.59.
- `GET /api/usulan-topik/jalan` lima kali sehari: 02.30, 07.30, 11.30, 16.30, dan 20.30 WIB. Setiap jalan mengantrekan draf, meminta usulan bila perlu (usulan menunggu habis dan topik disetujui kurang dari dua kali draf per hari, paling sering sekali per 20 jam), lalu menulis paling banyak satu draf bila kuota hari itu belum habis dan jalan itu belum lewat 70 detik. Jadi paling banyak lima draf sehari.
- Satu draf bisa makan sampai 200 detik (batas tunggu Claude, tanpa kirim ulang), di bawah batas 300 detik fungsi Hobby. Menunggu Claude tidak dihitung CPU aktif Vercel.
- Kunci `payload_kv` (`otomasi:berjalan`, 6 menit) mencegah cron dan tombol yang bersamaan menulis dua kali; cron yang terpanggil dua kali aman karena status usulan berpindah berurutan.

### Pengaturan (global `otomasi-artikel`, Pengaturan, hanya admin)

- **Nyalakan otomasi** (bawaan mati). Mati berarti tidak ada usulan, draf, atau antrean otomatis; job yang sudah terjadwal tetap terbit. Tombol kartu tetap bisa dipakai.
- **Draf per hari** 0 sampai 5 (bawaan 1) dan **usulan sekali minta** 3 sampai 15 (bawaan 8).
- **Pilar yang diotomasi** (kosong berarti semua), **penulis** (kosong berarti Redaksi point.), dan **arahan untuk AI** (dibaca saat mengusulkan dan menulis).
- **Slot jadwal terbit:** hari (bawaan Senin, Rabu, Jumat) dan jam WIB dari enam jam cron (bawaan 06.00).
- **Antre terbit otomatis setelah review** (bawaan menyala). Mati berarti pemilik menjadwalkan sendiri lewat tombol Jadwalkan Payload atau tombol Antre sekarang.

### Kartu di beranda admin (hanya admin)

Di bawah kartu paket konten, di atas kartu angka:
- **Kepala:** status Nyala atau Mati (tautan ke pengaturan), draf hari ini dibanding kuota, dan sisa anggaran AI bulan ini.
- **Catatan:** otomasi mati, Claude belum tersambung (adapter bukan `asli`), dan galat terakhir (tiga hari).
- **Usulan menunggu:** sampai enam usulan dengan pilar, keyphrase, alasan, dan tombol Setujui atau Tolak; tombol Minta usulan baru dan tautan Tambah topik sendiri serta Semua usulan.
- **Draf menunggu review:** judul (tautan ke editor), skor panel SEO, jumlah `[cek angka]`, dan alasan belum masuk antrean atau "Siap masuk antrean terbit"; tombol Tulis 1 draf sekarang.
- **Antrean terbit:** waktu slot dan judul, dengan tombol Keluarkan; tombol Antre sekarang dan ringkasan slot.

Tombol berjalan di server setelah respons (pola aksi admin §23) dan menanyakan `GET /api/usulan-topik/keadaan` sampai selesai.

### Biaya dan pengaman

- Model bawaan Sonnet untuk usulan dan draf (`AI_MODEL_USULAN`, `AI_MODEL_ARTIKEL`, atau `AI_MODEL`). Biaya dicadangkan dan dicatat dengan anggaran bulanan Asisten AI yang sama (§10); log AI mencatat tugas `usulan` dan `artikel` tanpa pengguna.
- Tugas otomasi tidak bisa diminta lewat endpoint sidebar editor (`TUGAS_EDITOR`).
- Saklar Asisten AI yang mati, kunci yang belum dipasang, harga model yang kosong, atau anggaran yang habis menghentikan penulisan tanpa menghabiskan percobaan topik (pesan tampil di kartu).
- Jawaban Claude yang tidak bisa dipakai atau galat API dicoba lagi di jalan berikutnya, paling banyak tiga kali, lalu usulan berstatus gagal. Pesan galat terakhir tampil di kartu.
- Kartu sampul digambar `next/og` (Satori dan resvg bawaan Next.js) dengan Archivo statis lebar 72% tebal 900 dan lebar 100% tebal 800 di `src/modules/otomasi/font/` (dibuat dari Archivo variable, lisensi OFL).

### Batasan teknis

- Tanpa dependensi baru.
- Migrasi `otomasi_artikel` hanya menambah koleksi, global, dan nilai enum tugas log AI; hak Data API Supabase dicabut dari tabel dan sequence baru.
- Claude tidak membuka web saat menulis, jadi angka aturan bisa usang atau keliru. Karena itu penanda `[cek angka]`, daftar yang perlu dicek, dan checklist review wajib sebelum antrean.

## 28. Panel Iklan & Ads (v1.7.0)

Permintaan pemilik 27 Desember 2026 (dengan tangkapan layar panel "Iklan & Ads" titikkembali.id): "buatkan di dashboard admin panel iklan dan ads, seperti gambar yang saya kirimkan", lalu pratinjau langsung yang bisa disunting di menu Tampilan. Pemilik memilih dikirim bertahap (v1.7.0 panel ini, lalu pratinjau langsung di §29, v1.9.0), Laporan dari data situs sendiri, dan pembaruan langsung di repo GitHub dan Vercel oleh sesi Claude.

Rencana implementasi: `docs/superpowers/plans/2026-12-27-rencana-14-iklan-ads.md`.

### Tata letak (admin, global `iklan` di menu Tampilan)

- Judul **Iklan & Ads**, penjelasan, tombol **Laporan** (kanan atas, sebelum Simpan), dan alamat pendek `/admin/iklan`.
- Tab Payload digambar sebagai **menu kiri berikon** (kartu putih, kotak ikon, tab aktif gelap) di area isi selebar 900 px ke atas (container query), dan strip bergulir di layar sempit. Ikon lewat CSS mask (`_ikon-iklan.scss`, urutan `URUTAN_BAGIAN`).
- Setiap bagian diawali **kartu kepala** (ikon, judul, penjelasan), lalu field sebagai kartu putih.
- **Bar simpan** di bawah: "Tersimpan HH.MM · sudah tampil di situs" (global tanpa draf, revalidasi situs berjalan setelah simpan) atau "Ada perubahan yang belum disimpan", dengan tombol Simpan bawaan Payload.

### Bagian

1. **Status.** Saklar utama **Aktifkan iklan & pelacakan di situs** (bawaan menyala, juga untuk baris lama). Mati berarti tidak ada pixel, Kode khusus, AdSense, banner sponsor, atau event konversi yang dimuat; verifikasi domain tetap. Ringkasan dari isian form (sebelum disimpan): layanan yang terpasang, Kode khusus aktif, peristiwa aktif, AdSense, banner, verifikasi, dan peringatan bila Kebijakan Privasi belum terbit.
2. **Google: Analytics, Tag Manager & Ads.** ID GA4 (`G-`), kontainer GTM (`GTM-`), dan tag Google Ads (`AW-`).
3. **Meta: Facebook & Instagram.** ID Meta Pixel.
4. **TikTok.** ID TikTok Pixel.
5. **Platform lain.** Pinterest Tag, LinkedIn Insight Tag (Partner ID), X Pixel, Snap Pixel, Microsoft Clarity, dan Microsoft Advertising (UET).
6. **Kode khusus.** Daftar kode HTML (nama, aktif, posisi, jenis Butuh persetujuan atau Wajib, cookie) seperti Kode sematan §23, disalin migrasi; global Kode sematan disembunyikan dan tidak dibaca lagi. Field ini tertutup untuk API publik.
7. **Event konversi.** Empat peristiwa situs: daftar newsletter, kirim form kontak, pakai kalkulator (sekali per kunjungan halaman), dan klik banner sponsor. Per peristiwa: saklar, nama event Google, Meta, dan TikTok (kosong memakai nama bawaan: `sign_up`/`Lead`/`SubmitForm`, `generate_lead`/`Contact`/`Contact`, `pakai_kalkulator`/`PakaiKalkulator`/`ClickButton`, `select_promotion`/`KlikSponsor`/`ClickButton`), label konversi Google Ads, ID konversi LinkedIn, dan ID event X.
8. **Verifikasi domain.** Google Search Console, Bing, Meta (`facebook-domain-verification`), Pinterest (`p:domain_verify`), dan Yandex; kode atau seluruh tag `<meta>` (isi `content` diambil). `google-adsense-account` otomatis dari ID penerbit AdSense. Hanya di beranda, tetap terpasang walau saklar utama mati. Kode Google dan Bing lama disalin dari Pengaturan SEO, yang field-nya disembunyikan.
9. **Persetujuan cookie.** Judul dan isi banner pengganti teks otomatis, dengan pratinjau banner dari isian sekarang.
10. **Google AdSense.** Pengaturan §11 (Tampilkan iklan AdSense, ID penerbit, mode uji, slot, ads.txt).
11. **Banner sponsor.** Nama, aktif, gambar (Media), tautan https, posisi slot (beranda lewat ID blok Slot iklan, artikel tengah setelah paragraf ke-N), ukuran tetap slot, tanggal mulai dan selesai.

### Di situs

- **Pixel dan tag dari ID.** `susunPelacak` (`src/modules/iklan/pelacak.ts`) menulis kode dasar resmi tiap layanan dengan ID yang lolos pola, sebagai Kode terpasang jenis Butuh persetujuan di `<head>`. Jadi semuanya lewat pemuat Kode sematan yang sama: baru dipasang setelah Izinkan semua, hanya bila Kebijakan Privasi terbit, ikut disebut di banner persetujuan (versi pilihan 2), membuka `analytics_storage` Consent Mode, dan cookie-nya (`KUKI_PLATFORM`) dihapus saat persetujuan ditarik. GA4 dan Google Ads berbagi satu pemuat gtag.js.
- **Event konversi.** Skrip sebaris `skripKonversi` (tanpa berkas JS) memasang `window.pointKonversi(kunci)`: peristiwa aktif dihitung lewat beacon tanpa cookie, lalu hanya bila Izinkan semua diteruskan ke layanan yang sudah dimuat (gtag event dan konversi Ads, `dataLayer` untuk Tag Manager, `fbq` track atau trackCustom, `ttq.track`, `lintrk`, `twq`, `pintrk`, `snaptr`, `uetq`, `clarity`). Pindah halaman di dalam situs memanggil `ttq.page()`, `pintrk('page')`, `snaptr PAGE_VIEW`, dan `twq PageView` (GA4, Meta, dan UET `enableAutoSpaTracking` mencatatnya sendiri). Form pembaca memanggil `kirimKonversi` (`src/lib/konversi.ts`); pemakaian kalkulator dikenali skrip dari kiriman form `#kalkulator` tanpa isian salah, jadi JavaScript halaman tools tidak bertambah.
- **Banner sponsor** didahulukan dari unit AdSense di posisinya (`pilihSlot`), tanpa menunggu persetujuan dan tanpa butuh Kebijakan Privasi (gambar Cloudinary milik situs, tanpa skrip pihak ketiga). Kotak berukuran tetap lewat `aspect-ratio` (CLS 0), label "Sponsor", tautan `rel="sponsored noopener"` di tab baru, alt menyebut sponsor. Tayangan dihitung sekali per kunjungan halaman saat setengah banner terlihat, klik dihitung dan dikirim sebagai peristiwa `klik-sponsor`.
- **Laporan** (`/admin/iklan/laporan`, hanya admin): koleksi tersembunyi `iklan-harian` (tanggal WIB, jenis tayang/klik/konversi, kunci, nama, jumlah; unik per tanggal, jenis, dan kunci; `INSERT ... ON CONFLICT DO UPDATE`, paling banyak 200.000 per baris per hari). Beacon `POST /api/iklan-harian/catat` selalu 204, mengabaikan situs lain, isian di atas 256 byte, bot, admin yang masuk, dan kunci yang bukan peristiwa aktif atau banner aktif; tanpa IP. Halaman: kartu tayangan, klik, rasio klik, dan konversi dengan perbandingan periode sebelumnya (7, 30, 90 hari), grafik konversi per hari (satu seri, tabel tersembunyi), tabel banner (status, termasuk banner yang sudah dihapus) dan peristiwa, serta tautan dasbor layanan yang terpasang.

### Batasan teknis

- Tanpa dependensi baru. Kode dasar layanan disalin dari dokumentasi resmi masing-masing (lihat Sumber riset) dan diuji bisa diurai.
- Migrasi `iklan_ads` hanya menambah kolom dan tabel, menyalin Kode sematan dan kode verifikasi lama, dan mencabut hak Data API dari tabel dan sequence baru. Tabel dan kolom lama dihapus di rilis berikutnya.
- Cache `muatIklan` berkunci versi baru (`v1.7`), karena bentuk datanya berubah dan cache data Vercel bertahan antardeploy.
- Tim Vercel pemilik terbaca berpaket Pro (27 Desember 2026), jadi iklan komersial tidak lagi terhalang Fair Use Hobby; jadwal cron tidak diubah.

## 29. Pratinjau langsung menu Tampilan (v1.9.0, Artikel hero v1.10.0)

Lanjutan permintaan pemilik 27 Desember 2026: "di bagian tampilan disana lengkap dengan tampilan live preview di masing masing halaman nya dan di live preview bisa di rubah langsung isi content nya". Pilihan pemilik: suntingan di pratinjau **langsung tampil** (disimpan dan diterbitkan, tanpa langkah draf). Pemilik menjawab "ya jalankan" setelah v1.7.0. Nomor versinya v1.9.0 karena v1.8.0 sudah dipakai kalkulator Gaji PNS dari sesi Claude lain yang dirilis bersamaan (PR #1).

Rencana implementasi: `docs/superpowers/plans/2026-12-27-rencana-15-pratinjau-langsung.md`.

### Cakupan

- Lima global Tampilan: **Beranda**, **Header**, **Footer**, **Newsletter**, dan **Iklan & Ads**. Masing-masing memakai Live Preview bawaan Payload (`admin.livePreview`): bingkai pratinjau di samping form dengan pilihan ukuran Responsif, HP (375 x 812), Tablet (768 x 1024), dan Laptop (1440 x 900), plus perbesaran dan buka di jendela baru. Di layar sempit Payload menampilkan pratinjau atau form bergantian.
- Tombol berlabel **Pratinjau langsung** / **Tutup pratinjau** di kanan atas (sebelum Simpan) menggantikan tombol mata bawaan Payload. Payload mengingat pilihan itu per pengguna per global.
- Halaman pratinjau `/pratinjau/{beranda|header|footer|newsletter|iklan}`: grup rute `(pratinjau)` dengan root layout sendiri, dirender saat diminta (`force-dynamic`), hanya untuk admin yang masuk (selain itu 404), `noindex, nofollow`. Isinya header, beranda, dan footer situs dari data database tanpa cache; Beranda memakai versi terakhir (termasuk draf) saat global Beranda yang dibuka. Pratinjau Newsletter menambahkan kotak newsletter di atas beranda (tampil walau saklarnya mati, dengan catatan); pratinjau Iklan & Ads menambahkan banner persetujuan cookie yang selalu terbuka.
- Tanpa skrip persetujuan, pixel, Kode khusus, AdSense, maupun statistik kunjungan di halaman pratinjau: membuka pratinjau tidak menghasilkan tayangan iklan atau kunjungan. Slot iklan memesan ruangnya (`data-persetujuan="semua"`), banner sponsor tampil apa adanya.

### Teks yang bisa disunting

| Global | Teks |
|---|---|
| Beranda | judul dan subjudul hero, judul mozaik, judul strip video, judul "Paling dicari" (bukan cadangan "Tulisan terbaru"), judul dan teks strip kalkulator, judul dan teks blok newsletter yang berdiri sendiri |
| Header | label menu, label tombol Tools |
| Footer | label tautan kolom Tentang, teks hak cipta |
| Newsletter | judul dan deskripsi |
| Iklan & Ads | judul dan isi banner persetujuan cookie |

Isian lain (relasi, urutan blok, URL, gambar, saklar) tetap lewat form; pratinjau menampilkannya setelah disimpan. Pengecualian sejak v1.10.0: Artikel hero beranda bisa diganti dari pratinjau (subbagian Artikel hero di bawah).

### Cara kerja

- **Penanda:** susunan tampilan (`susunBeranda`, `susunHeader`, `susunFooter`) dengan opsi `sunting` menambahkan jalur isian ke teks yang tampil, dan komponen merender `data-sunting` hanya bila jalur itu ada. Halaman publik tidak memakai opsi itu, jadi HTML dan JavaScript situs tidak berubah; label di dalam `TautanAktif` (komponen klien di semua halaman) dibungkus `<span>` dari server, bukan lewat perubahan komponen klien.
- **Jalur:** baris array dan blok ditunjuk lewat id baris, bukan indeks (`tataLetak[66f1c2].judul`, `menu[66f1c3].label`, `tombolTools.label`, `teksHakCipta`, `persetujuan.isi`), karena indeks berubah saat baris diurutkan dan daftar yang tampil sudah tersaring.
- **Ketikan di form:** Payload mengirim data form ke bingkai (`payload-live-preview`); penyunting mengganti teks bertanda yang sama tanpa menunggu simpan. Perubahan struktur tampil setelah simpan.
- **Sunting di pratinjau:** teks bertanda bergaris putus-putus; klik (atau Tab lalu Enter) membuka ketikan dengan seluruh teks terpilih; **Enter** menyimpan, **Esc** batal, pindah fokus juga menyimpan. Isi dirapikan menjadi satu baris (paling panjang 2.000 karakter) dan tidak boleh kosong. Pesan `point-sunting` dikirim ke form admin (satu asal, dari bingkai pratinjau dokumen itu saja).
- **Langsung tampil:** form admin mencari isian lewat id baris, hanya mengubah field teks yang ada di form, lalu menyimpan setelah state form memuat nilai baru. Global berversi draf (Beranda) diterbitkan (`_status: published`), jadi perubahan lain yang belum disimpan di form ikut tersimpan atau terbit. Revalidasi situs berjalan seperti simpan biasa. Hasilnya dikirim balik ("Tersimpan, sudah tampil di situs." atau pesan galat), dan bingkai dirender ulang lewat peristiwa dokumen Payload.
- Tautan dan form tidak dijalankan di pratinjau. Halaman pratinjau yang dibuka langsung (bukan di bingkai admin) hanya menampilkan, tanpa penyunting.
- Slug `pratinjau` dicadangkan. URL pratinjau dibangun dari asal permintaan admin (`x-forwarded-host`, `host`), jadi admin di `point-lat.vercel.app` membuka pratinjau di asal yang sama (cookie login dan pesan antarbingkai satu asal).

### Artikel hero (v1.10.0)

Permintaan pemilik 27 Desember 2026: "tambahkan di sana untuk artikel yang akan di jadikan hero dan itu bisa di atur dan di ganti". Ditanya letaknya, pemilik menjawab "tetap sama seperti sebelumnya, namun konten itu bisa di rubah manual di cms admin": tata letak beranda tidak berubah, hanya artikel di kartu paling besar (berita utama mozaik, tepat di bawah judul "INTINYA DULU.") yang bisa dipilih dan diganti.

- **Form:** blok Mozaik pilihan redaksi mendapat field **Artikel hero** (`artikelUtama`, relasi satu artikel, tidak wajib) di atas daftar Artikel. Kosong berarti seperti sebelumnya: artikel pertama di daftar menjadi kartu besar.
- **Urutan kartu** (`kartuMozaik`): Artikel hero lebih dulu bila terbit, lalu daftar Artikel tanpa artikel yang sama, hanya yang terbit, paling banyak 5 kartu (`MAKS_KARTU_MOZAIK`, tata letak berita utama, dua samping, dua di baris kedua). Artikel hero yang belum terbit atau ditarik dari terbit dilewati, jadi kartu besar kembali ke artikel pertama daftar tanpa celah. Tulisan di mozaik tidak diulang di Baris rubrik, termasuk Artikel hero.
- **Pratinjau langsung Beranda:** kartu besar bergaris putus-putus dengan label "Ganti artikel hero" (`data-ganti-artikel`, hanya bila susunan dipanggil dengan `sunting: true`). Klik atau Enter membuka dialog **Pilih artikel hero** (`PemilihArtikel`, `<dialog>` bawaan browser): 20 artikel terbit terbaru selain glosarium dari REST Payload dengan cookie login admin, bisa dicari lewat judul, Esc atau Batal menutup. Memilih artikel mengirim `point-sunting` dengan jalur `tataLetak[{id blok}].artikelUtama` dan id artikel; form admin mengisi field itu lalu menyimpan dan menerbitkan Beranda seperti suntingan teks, jadi artikel baru langsung tampil di situs.
- **Pemeriksaan:** jalur relasi dikenali `FIELD_RELASI_SUNTING` (hanya `artikelUtama`), nilainya harus bilangan bulat positif (`nilaiSuntingSah`), dan form admin hanya mengubah field yang memang ada di form. Artikel yang tidak ada ditolak validasi relasi Payload saat simpan, dan pesan galatnya tampil di bar pratinjau.
- **Perbaikan v1.10.1** (temuan pemilik: kartu besar tidak tampil setelah Artikel hero diisi; datanya ternyata draf paket ID 9 yang judulnya mirip artikel terbit ID 33, dan kelima artikel daftar juga draf, jadi mozaik tidak dirender):
  - Field Artikel hero memakai `filterOptions` `_status: published` (pemilih relasi admin membaca versi terakhir, jadi artikel terbit yang sedang punya draf baru tidak ditawarkan sampai draf itu diterbitkan). Validasi bawaan Payload yang ikut memeriksa `filterOptions` diganti `validate` yang selalu lolos, supaya Artikel hero yang kemudian ditarik dari terbit tidak menahan simpan Beranda (impor paket, migrasi, dan suntingan pratinjau juga menyimpan Beranda).
  - Daftar Artikel tetap boleh berisi draf (pola paket §24: kartu tampil setelah terbit), dengan keterangan field yang menyebutnya.
  - Halaman pratinjau: global dibaca dalam versi draf, jadi relasi artikel ikut dimuat dalam versi draf terakhirnya. Status terbit diambil dari dokumen utama (`idTerbit`, satu query untuk semua id mozaik, `artikelTerbit` di sumber beranda), karena menyimpan draf di atas artikel terbit tidak mengubah dokumen utama.
  - Dengan `sunting`, bagian mozaik membawa `pratinjau` (`catatanMozaik`: judul Artikel hero dan artikel daftar yang belum terbit) yang dirender di atas kartu, dan mozaik tanpa artikel terbit tetap menjadi bagian berupa kotak **Pilih artikel hero** (`data-ganti-artikel`, membuka dialog yang sama). Tanpa `sunting` (situs) keduanya tidak pernah dibuat, jadi HTML publik tidak berubah.
- **Tautan masuk:** Artikel hero dihitung sebagai pilihan editor beranda untuk halaman yatim (`pantau/tautan.ts`).
- **Migrasi** `20261227_135730_artikel_hero`: kolom `artikel_utama_id` di `beranda_blocks_mozaik_pilihan` dan `_beranda_v_blocks_mozaik_pilihan` (kunci asing ke `artikel`, `ON DELETE SET NULL`, indeks). Aditif, jadi deploy lama tetap melayani selama build. Langkah data migrasi lama `beranda_portal` (Local API dengan skema terbaru) dilewati di database kosong, karena di titik itu kolom baru belum ada; database yang sudah berisi tidak terpengaruh karena migrasi itu sudah berjalan.

### Batasan

- Teks yang kosong di isian (judul cadangan bawaan) tidak bisa diisi dari pratinjau bila tidak tampil; isi lewat form.
- Banner persetujuan, kotak newsletter samping, dan judul cadangan tidak memakai data isian blok, jadi tidak bertanda.
- Tanpa dependensi baru (tidak memakai `@payloadcms/live-preview-react`).

## 30. Gambar di isi artikel (v1.11.0)

Permintaan pemilik 28 Desember 2026: "sekarang di dalam artikel editor tambahkan editor gambar di dalam artikel, jadi jika di sebuah artikel ada kebutuhan penambahan gambar di dalam artikel nya sediakan itu". Sebelumnya gambar hanya bisa disisipkan lewat perintah `/` lalu Unggahan, dengan keterangan dari data media. Jawaban pemilik atas pilihan fitur: tombol Gambar di toolbar, keterangan per artikel, potong dan putar manual, atur lebar, dan gambar di kiri atau kanan teks (galeri dan potong rasio tidak dipilih sebagai fitur terpisah; rasio tetap ada sebagai pilihan di editor potong).

### Editor

- **Tombol Gambar** bertulisan di toolbar editor isi artikel menyisipkan blok `gambar` di posisi kursor (`INSERT_BLOCK_COMMAND`). Di v1.11.0 tombol ini ada di toolbar tetap Payload (`FixedToolbarFeature` + `TombolGambarFeature`); sejak v1.12.0 ada di toolbar editor bergaya Aliya Syifaa (§31), dengan perilaku yang sama. Blok Gambar juga ada di menu `/` dan menu Blok. Node `upload` lama (Unggahan) tetap dikenali editor dan dirender seperti sebelumnya, supaya isi lama tidak rusak.
- **Blok `gambar`** (`BlokGambar`, `src/blocks/artikel.ts`), disimpan di JSON Lexical (tanpa tabel dan migrasi):
  - `gambar` (upload Media, hanya gambar, wajib): pilih dari Media atau unggah baru langsung dari blok.
  - Editor **Potong dan putar** (`EditorGambar`, field `ui`): pratinjau dari Cloudinary, Putar kiri dan Putar kanan (90 derajat), potong Utuh, Bebas, 16:9, 4:3, 1:1, atau 3:4, kotak potong yang bisa digeser dan ditarik di keempat sudutnya, keyboard (panah menggeser, Shift dan panah mengubah ukuran), ringkasan di `role="status"`, dan Atur ulang. Hasilnya field tersembunyi `putar` (0, 90, 180, 270) dan grup `potong` (`x`, `y`, `lebar`, `tinggi`, relatif 0 sampai 1 terhadap gambar yang sudah diputar). Memutar gambar membuat potongan ulang.
  - `ukuran` (Penuh, Sedang, Kecil) dan `posisi` (Tengah, Kiri dengan teks di kanan, Kanan dengan teks di kiri), tidak wajib (bawaan Penuh di tengah, juga untuk blok dari API).
  - `keterangan` dan `alt` khusus artikel ini; kosong berarti keterangan dan teks alternatif dari data media. Kredit media selalu tampil.
- **Validasi** (`src/modules/media/edit.ts`, fungsi murni): putaran hanya 0, 90, 180, 270 (`putaranSah`), potongan lengkap, di dalam gambar, dan tiap sisi minimal 5% (`masalahPotong`).

### Tampil di situs

- **File asli tidak pernah diubah.** Putar dan potong menjadi segmen transformasi URL sebelum segmen pengiriman (`transformasiEdit` lalu `bangunUrl` opsi `awal`): `a_{putar}` lalu `c_crop,g_north_west,x_,y_,w_,h_` dalam piksel (dihitung dari ukuran asli media, bukan nilai relatif Cloudinary), lalu `c_limit,w_..,f_auto,q_auto`. `propsGambar` opsi `edit` memakai ukuran hasil potongan untuk `width`/`height` (tanpa CLS), dan loader `srcset` tetap hanya mengganti segmen pengiriman.
- **`GambarBlok`** (`src/components/isi/GambarBlok.tsx`, server component, tanpa JavaScript): `figure` dengan `data-ukuran` dan `data-posisi`. Di layar 40rem ke atas: tengah Penuh 100%, Sedang 75%, Kecil 50% dari kolom teks; kiri atau kanan mengapung dengan lebar 50% (Kecil 35%) dan teks mengalir di sampingnya. Di HP semua gambar selebar kolom. `sizes` mengikuti lebar itu (`lebarGambar`).
- **Apungan aman**: `.prosa` menjadi `flow-root`, dan semua anak selain paragraf, daftar, kutipan, dan gambar kiri/kanan memulai baris baru di bawah apungan (`clear: both`): subjudul, blok, tabel, slot iklan tengah artikel, dan gambar tengah. Daftar di samping gambar menjadi kotak sendiri supaya butirnya tidak tertimpa.
- **Panel SEO**: cek alt menghitung blok Gambar (alt artikel bila ada, selain itu alt media; media yang masih berupa ID dimuat seperti node upload), lebarnya lebar setelah potong (`gambarIsi`, `idGambarIsi`, `isiDenganMedia` di `seo/lexical.ts`).

### Tes

- Unit `gambar-isi.test.ts` (transformasi, validasi, rasio, geser, ukuran, URL dan `srcset`, render `GambarBlok`, panel SEO), integrasi `gambar-isi.int.spec.ts` (simpan, terbit, data halaman artikel memuat media blok, penolakan putaran dan potongan tidak sah), E2E `gambar-isi.spec.ts` (artikel explainer E2E berisi blok Gambar Kecil di kanan dengan potongan setengah atas: URL, ukuran, alt, keterangan, mengapung di desktop dan penuh di HP, axe; editor admin: tombol Gambar, pilih media, putar, rasio 1:1, geser keyboard, nilai tersimpan di draf otomatis yang lalu dihapus).

## 31. Editor isi artikel bergaya Aliya Syifaa (v1.12.0)

Permintaan pemilik 29 Desember 2026, dengan tangkapan layar editor artikel CMS aliyasyifaa.com: "saya ingin editor sama persis dengan yang di cms aliya syifaa", lalu dipertegas: "jangan sampe ada pengaruh ke artikel yang sudah dibuat atau terbit, hanya tampilan dan preview nya saja lebih dimaksimalkan seperti aliyasyifaa, fungsi didalam artikel bisa masukan gambar tetap dipertahankan". CMS Aliya Syifaa tidak bisa dibaca dari sesi Claude (repo-nya tidak terhubung dan admin-nya butuh login pemilik), jadi rujukannya tangkapan layar itu: kartu editor dengan toolbar satu baris (H2, H3 | B, I | daftar berbutir, daftar bernomor, kutipan, catatan, kartu | tautan, Tautan internal, Gambar), baris kedua dengan pilihan Tulis, Pratinjau, Berdampingan dan tombol bantuan.

### Keputusan

- **Penyimpanan tidak berubah.** Isi artikel tetap JSON Lexical dengan node dan blok yang sama (heading, list, quote, link, blok `callout`, `embedTool`, `tabelPerbandingan`, `embedVideo`, `gambar`, node `upload` lama). Editor Aliya menulis markdown; di point. markdown hanya cara mengetik (pintasan Lexical), bukan format simpanan. Jadi artikel yang sudah dibuat atau terbit tidak tersentuh: tanpa migrasi, tanpa SQL, tanpa dependensi baru.
- **Hanya tampilan editor dan pratinjau yang berubah**, lewat satu fitur Lexical `EditorArtikelFeature` (`src/modules/editor/fitur.ts`, fitur server yang menunjuk `admin/FiturEditorKlien.tsx`) yang memasang dua plugin: toolbar di atas bidang tulis (`aboveContainer`) dan panel pratinjau di bawahnya (`belowContainer`). Toolbar tetap Payload dan tombol Gambar lama (`TombolGambarFeature`) dilepas; toolbar melayang Payload saat teks dipilih tetap ada.
- Warna mengikuti tema ruang redaksi (terang dan gelap), bukan warna Aliya.

### Toolbar (`admin/ToolbarArtikel.tsx`)

- `role="toolbar"` "Format isi artikel", tombol ikon 40 px dengan `aria-label`, `title`, dan `aria-pressed` untuk keadaan aktif (dibaca dari pilihan editor lewat `registerUpdateListener`). Tombol tidak mengambil fokus dari bidang tulis (`onMouseDown` dicegah), jadi pilihan teks tetap.
- Kelompok: **Subjudul H2**, **Subjudul H3** (klik lagi kembali ke paragraf) | **Tebal**, **Miring** | **Daftar berbutir**, **Daftar bernomor**, **Kutipan**, **Catatan (info, tips, peringatan)** (blok `callout`), **Kartu kalkulator** (`embedTool`, padanan ikon kartu Aliya), **Tabel perbandingan**, **Video** | **Tautan** (jendela tautan Payload; tanpa teks terpilih muncul pesan "Pilih teks dulu, lalu tekan Tautan."), **Tautan internal**, **Gambar** (blok `gambar` §30).
- **Tautan internal** (`admin/DialogTautanInternal.tsx`): dialog bawaan dengan pencarian artikel terbit dan kalkulator (REST, jeda 250 ms; kalkulator dicari lewat field `nama`). Memilih tujuan memasang tautan internal Payload (`linkType: 'internal'`, `doc: { relationTo, value }`) pada teks terpilih; tanpa teks terpilih judul tujuan yang disisipkan. Pilihan teks disimpan saat dialog dibuka dan dikembalikan sebelum tautan dipasang. Hasil diumumkan di `role="status"`.
- Baris kedua: grup **Tampilan editor** (Tulis, Pratinjau, Berdampingan, tombol `aria-pressed`) dan tombol **Panduan menulis** (`aria-expanded`) yang membuka daftar pintasan: `##`/`###` lalu spasi, `-`, `1.`, `>`, `**teks**`, `*teks*`, Ctrl atau Cmd dengan B dan I, dan `/` untuk semua blok.
- Pilihan tampilan disimpan per editor (`admin/tampilan.ts`, `useSyncExternalStore`). Berdampingan diingat di browser itu (`localStorage` `point:tampilan-editor`, dibungkus try/catch); Pratinjau tidak diingat, jadi membuka artikel selalu bisa langsung menulis.
- Kartu editor (`admin/editor-artikel.scss`): bingkai membulat, toolbar lengket di bawah kontrol dokumen (`--doc-controls-height`), bidang tulis minimal 28rem, placeholder editor: "Mulai dengan paragraf pembuka yang langsung menjawab pertanyaan pembaca. Ketik ## lalu spasi untuk subjudul."

### Pratinjau (`admin/PanelPratinjau.tsx`)

- Tampil di mode Pratinjau (bidang tulis disembunyikan) dan Berdampingan (dua kolom: tulis di kiri, pratinjau di kanan yang lengket dan bisa digulir sendiri; di bawah 1024 px bertumpuk). Wilayah `aria-label="Pratinjau isi artikel"`, bisa difokus untuk digulir dengan keyboard, dengan catatan "Pratinjau, seperti di situs. Belum tersimpan sampai kamu menyimpan."
- Digambar dengan komponen situs yang sama dengan halaman artikel: judul H1 (dari isian Judul), `KotakIntinya` (poin Intinya), gambar utama dengan keterangan, dan `IsiArtikel` untuk isi, memakai token `tokens.css` dan huruf Archivo. Di kolom Berdampingan judul H1 diperkecil.
- Isi diambil dari state editor (jeda 300 ms setelah ketikan), jadi belum perlu disimpan. Relasi yang masih berupa ID dimuat lewat REST dengan sesi admin: media (gambar utama, blok Gambar, node upload), kalkulator, video, dan tujuan tautan internal (artikel, pilar, halaman, kalkulator, video, penulis) supaya tautan internal punya alamat seperti di situs. Fungsi murni di `src/modules/editor/pratinjau.ts` (`kebutuhanPratinjau`, `isiTerisi` yang menyalin tanpa mengubah state editor, `cloudNameDari`, `poinIntinya`).
- Tautan di pratinjau tidak dijalankan (klik ditahan).

### Tes

- Unit `editor-artikel.test.ts` (kebutuhan relasi termasuk tautan internal, pengisian relasi tanpa mengubah isi asli, cloud name, poin Intinya).
- E2E `editor-artikel.spec.ts` (placeholder, H2, Tebal, Tautan internal ke artikel terbit, Panduan menulis, axe toolbar; Pratinjau: bidang tulis tersembunyi, H1, H2, tebal, tautan, axe; Berdampingan: pratinjau di kanan, axe, mengikuti ketikan; Tulis menyembunyikan pratinjau; draf otomatis dihapus). E2E `gambar-isi.spec.ts` memakai tombol Gambar di toolbar baru.

## Sumber riset

- Google Indexing API: https://developers.google.com/search/apis/indexing-api
- IndexNow & Google: https://www.searchbloom.com/ai-seo/inclusion/indexnow/
- Ping sitemap dihentikan, aturan lastmod: https://searchengineland.com/google-to-deprecate-sitemaps-ping-endpoint-later-this-year-428661
- FAQ rich results dihapus: https://www.searchenginejournal.com/google-drops-faq-rich-results-from-search/574429/
- HowTo rich results dihapus: https://www.searchenginejournal.com/google-completely-removes-how-to-rich-results/496479/
- Payload 2026: https://techsy.io/fi/blog/payload-cms-2026-why-figma-bought-it-and-should-you-adopt-it
- Payload storage adapters: https://payloadcms.com/docs/v3/upload/storage-adapters
- Vercel cron limits: https://vercel.com/docs/cron-jobs/usage-and-pricing
- Vercel Hobby (non-komersial, batas pemakaian, 1 juta pemanggilan fungsi dan 4 jam CPU aktif per bulan): https://vercel.com/docs/plans/hobby
- Cron Vercel (100 per proyek, Hobby sekali sehari per entri, ketepatan per jam, path sama dengan jadwal berbeda): https://vercel.com/docs/cron-jobs/usage-and-pricing dan https://vercel.com/docs/cron-jobs/manage-cron-jobs
- Batas fungsi Vercel (Hobby 300 detik, menunggu I/O tidak dihitung CPU aktif): https://vercel.com/docs/functions/limitations
- Header geolokasi Vercel: https://vercel.com/docs/headers/request-headers
- Supabase pg_net: https://supabase.com/docs/guides/database/extensions/pg_net
- Supabase menjadwalkan panggilan HTTP dengan pg_cron dan Vault: https://supabase.com/docs/guides/functions/schedule-functions
- Header pg_net bisa dibaca role database: https://supabase.com/docs/guides/troubleshooting/database-roles-can-read-request-headers-queued-by-pg_net-ad6357
- Meta Pixel: kode dasar dan daftar 17 event standar (`Lead`, `Contact`, dan lainnya): https://developers.facebook.com/documentation/meta-pixel/get-started dan https://developers.facebook.com/documentation/meta-pixel/reference
- TikTok: event standar (`SubmitForm`, `Contact`, `ClickButton`): https://ads.tiktok.com/help/article/standard-events-parameters
- Microsoft Advertising UET untuk aplikasi satu halaman (`enableAutoSpaTracking`): https://learn.microsoft.com/en-us/advertising/msa-help/hlp_ba_proc_uetv2addtag

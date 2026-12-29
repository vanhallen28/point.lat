# Runbook: Rilis point.lat dan uji langsung

**Pemilik:** pemilik point.lat | **Frekuensi:** sekali saat rilis (bagian A sampai I); bagian J saat AdSense menyetujui situs; cek di bagian I diulang setelah perubahan besar di layanan luar.
**Diperbarui:** 9 November 2026 (v1.1.0: Vercel gratis, tanpa Docker, Supabase Cron opsional) | **Dijalankan terakhir:** belum (lihat Riwayat).

## Tujuan

Membawa point.lat dari repo `vanhallen28/point.lat` sampai live di `https://point.lat`, lalu menguji langsung semua layanan luar yang di tes otomatis hanya memakai tiruan (Supabase, Vercel, Cloudinary, Google, IndexNow, Claude, AdSense). Setiap langkah punya hasil yang diharapkan; lanjut ke langkah berikutnya hanya bila hasilnya sesuai.

| Bagian | Isi |
|---|---|
| A | Prasyarat |
| B | Repo dan CI |
| C | Supabase produksi dan pratinjau (termasuk migrasi dan data awal) |
| D | Proyek Vercel, env, dan deploy produksi pertama |
| E | Domain `point.lat` |
| F | Admin, Cloudinary, dan halaman wajib |
| G | Google Search Console, akun layanan, dan IndexNow |
| H | Asisten AI, Firewall, backup, dan deploy pratinjau |
| I | Rilis dan cek pasca-rilis |
| J | AdSense |

**Aturan rahasia.** Password database, connection string, kunci API, `PAYLOAD_SECRET`, `CRON_SECRET`, dan isi kunci JSON Google hanya diketik di dashboard layanan, di pengelola password, atau di shell pemilik lewat `read -rs` (tidak tampil di layar dan tidak masuk riwayat shell). Jangan menempelnya di file repo, tiket, chat, atau email. Sertifikat CA Supabase dan publishable key Supabase bukan rahasia.

## A. Prasyarat

- [ ] Akses Owner di organisasi Supabase (paket Free cukup untuk mulai; Pro bila butuh backup harian dan proyek yang tidak pernah dijeda), tim Vercel paket gratis (Hobby; Pro baru sebelum iklan dinyalakan), admin repo GitHub `vanhallen28/point.lat`, dan pengelola DNS domain `point.lat`.
- [ ] Akun Cloudinary, akun Google (Search Console dan Google Cloud), Claude Console, dan nanti AdSense.
- [ ] Komputer dengan `git`, Node 26 (26.13.0 atau lebih baru di seri 26; dengan nvm cukup `nvm install` di folder repo karena ada `.nvmrc`; `npm` ikut terpasang bersama Node), `openssl`, `curl`, dan `gpg` (bawaan macOS kecuali `gpg`, lihat runbook pemulihan A1), serta salinan repo dari zip pembaruan terakhir (berisi `.env` lokal; bila belum ada, `cp .env.example .env`).
- [ ] Pengelola password untuk menyimpan setiap rahasia yang dibuat di runbook ini.

**Tanpa Docker (keputusan pemilik 2026-11-09):** runbook ini hanya memakai npm, git, dashboard Vercel, dan dashboard Supabase. Semua pemeriksaan SQL dijalankan di Supabase, **SQL Editor**, bukan `psql`. Docker Desktop tidak dibutuhkan lagi; bila masih terpasang dari versi lama, lihat "Membersihkan Docker" di akhir runbook. Hanya pemulihan darurat (runbook pemulihan bagian B dan C) yang butuh klien `psql` dan `pg_restore`: pasang Postgres.app dari postgresapp.com (mendukung Mac Intel) tanpa menjalankan servernya.

## B. Repo dan CI

### B1. Master hijau

Di GitHub, repo `vanhallen28/point.lat`, tab Actions, workflow **CI**: run terakhir di `master` hijau untuk kedua job, "Type check, lint, unit, migrasi, integrasi, build" dan "E2E (build produksi, Playwright, axe) dan Lighthouse".

**Hasil yang diharapkan:** kedua job hijau di commit yang akan dirilis.
**Bila gagal:** buka log job. E2E yang gagal hanya karena isi 404 Next yang dikenal (cangkang `__next_error__` atau beacon 404 yang tidak terkirim) dijalankan ulang sekali lewat **Re-run failed jobs**; kegagalan lain diperbaiki dulu.

### B2. Salinan lokal sama dengan master

```bash
git switch master
git pull
npm install
```

**Hasil yang diharapkan:** `git log -1 --oneline` sama dengan commit yang hijau di B1, dan `ls src/migrations` menampilkan `20261106_152942_awal.ts` dan `20261106_163351_kunci_data_api.ts`.

### B3. Aturan branch `master` (opsional)

Aturan branch untuk repo privat butuh GitHub Pro, Team, atau Enterprise. Bila tersedia: Settings, Branches (atau Rules, Rulesets), aturan baru untuk `master`, nyalakan **Require status checks to pass** dengan kedua job di B1.

**Hasil yang diharapkan:** pull request ke `master` menampilkan kedua pemeriksaan sebagai wajib. Bila paket tidak mendukung, lewati langkah ini; CI tetap berjalan di setiap push dan pull request.

## C. Supabase produksi dan pratinjau

Fungsi Vercel berjalan di `sin1` (Singapura, `vercel.json`), dekat database. Aplikasi terhubung lewat **Transaction pooler** (Supavisor, port 6543, IPv4); koneksi langsung Supabase hanya IPv6 dan tidak dipakai.

### C1. Proyek produksi

Di organisasi Supabase (Free atau Pro, lihat A): **New project**, nama `point-lat`, region **Southeast Asia (Singapore)** (`ap-southeast-1`). Buat password database dengan tombol generate, simpan di pengelola password sebagai "Supabase produksi, password postgres".

**Hasil yang diharapkan:** proyek aktif; Settings, Infrastructure menampilkan region Singapura dan versi Postgres. Bila versi utamanya bukan 17, ubah `PG_MAJOR` di `.github/workflows/backup.yml` (runbook pemulihan A5).

Biarkan zona waktu database tetap UTC (bawaan Supabase; jangan jalankan `alter database ... set timezone`). Data awal menulis tanggal berlaku parameter kalkulator tanpa jam (misalnya `2026-03-01`), dan Postgres membacanya menurut zona waktu database, jadi zona lain menggeser tanggal itu.

### C2. Wajibkan SSL dan unduh sertifikat CA

Database Settings, bagian SSL Configuration: nyalakan **Enforce SSL on incoming connections** (database restart singkat), lalu **Download certificate**. File unduhan bernama misalnya `prod-supabase.cer` atau `prod-ca-2021.crt` (cek dengan `ls -lt ~/Downloads | head -5`); simpan sebagai `~/point-lat-ca-produksi.crt`, misalnya `mv ~/Downloads/prod-supabase.cer ~/point-lat-ca-produksi.crt`. Bila `head -1` tidak mencetak baris di bawah (berkas biner DER), ubah dengan `openssl x509 -inform der -in ~/point-lat-ca-produksi.crt -out ~/point-lat-ca-produksi.crt`.

**Hasil yang diharapkan:** setelan menyatakan SSL diwajibkan; `head -1 ~/point-lat-ca-produksi.crt` mencetak `-----BEGIN CERTIFICATE-----`.

### C3. Matikan Data API

Aplikasi tidak memakai Data API Supabase (REST dan GraphQL otomatis). Integrations, Data API, Overview: matikan **Enable Data API**. Migrasi `20261106_163351_kunci_data_api` juga mencabut hak `anon` dan `authenticated` atas tabel Payload, jadi dua lapis ini saling menjaga.

**Hasil yang diharapkan:** halaman Data API menyatakan Data API mati. Pemeriksaan dari luar ada di I7.

### C4. Connection string transaction pooler

Tombol **Connect** di dashboard proyek, pilih **Transaction pooler**, salin URI (port 6543), ganti `[YOUR-PASSWORD]` dengan password C1, lalu simpan di pengelola password sebagai "DATABASE_URL produksi". Masukkan ke shell untuk C5:

```bash
read -rs DATABASE_URL && export DATABASE_URL
```

(tempel URI setelah perintah, lalu Enter; tidak ada yang tampil.) Bila tempel di Terminal bermasalah, pakai kotak isian macOS: `export DATABASE_URL="$(osascript -e 'text returned of (display dialog "DATABASE_URL" default answer "" with hidden answer)')"`.

Ini adalah "sinkron lewat kredensial akun Supabase": aplikasi tersambung ke Supabase lewat connection string dari tombol Connect (bersama sertifikat CA dari C2), bukan lewat kunci API Supabase. Kunci API hanya membuka Data API REST, yang dimatikan di C3.

**Hasil yang diharapkan:** tidak ada keluaran. Koneksi, password, dan SSL diuji langsung oleh `npm run migrate` di C5 (tanpa `psql`).
**Bila gagal di C5:** `password authentication failed` berarti password di URI salah. Password yang memuat `#`, `/`, atau `?` membuat URI tidak sah: reset password database di Supabase ke huruf dan angka saja.

### C5. Migrasi dan data awal produksi dari komputer pemilik

Migrasi pertama dan seed dijalankan dari komputer sebelum deploy pertama, supaya build pertama langsung merender halaman dari data awal (halaman yang dibangun dari database kosong baru berganti setelah revalidasi). Setelah ini, migrasi hanya berjalan lewat build Vercel. Di shell yang sama dengan C4 (`DATABASE_URL` masih ter-export), dari root repo:

```bash
export DATABASE_CA="$(cat ~/point-lat-ca-produksi.crt)"
npm run migrate
read -r SEED_ADMIN_EMAIL && export SEED_ADMIN_EMAIL
read -rs SEED_ADMIN_PASSWORD && export SEED_ADMIN_PASSWORD
npm run seed
unset DATABASE_URL DATABASE_CA SEED_ADMIN_EMAIL SEED_ADMIN_PASSWORD
```

Email admin diketik setelah perintah `read -r`, password setelah `read -rs`. Password admin: frasa baru minimal 15 karakter dari pengelola password (misalnya empat kata acak), tanpa kata `point`, `password`, `admin`, atau bagian depan email. Env di shell mengalahkan `.env` lokal, jadi `.env` tidak perlu diubah.

**Hasil yang diharapkan:** keluaran memuat baris berikut (waktu dan durasi berbeda):

```
INFO: Reading migration files from .../src/migrations
INFO: Migrating: 20261106_152942_awal
INFO: Migrated:  20261106_152942_awal (...ms)
INFO: Migrating: 20261106_163351_kunci_data_api
INFO: Migrated:  20261106_163351_kunci_data_api (...ms)
INFO: Done.
INFO: Seed selesai. Admin: dibuat. Pilar: 4. Halaman draf: 6. Tools baru: 6. Parameter baru: 22.
```

**Bila gagal:** `Seed dihentikan. password: ...` berarti password ditolak aturan password produksi; buat frasa lain dan ulangi dua perintah `read` dan `npm run seed`. Bila `npm run migrate` bertanya soal data loss atau migrasi `dev`, hentikan (Ctrl+C) dan pastikan `DATABASE_URL` menunjuk proyek Supabase yang baru dibuat, bukan database lokal.

### C6. Proyek pratinjau (deploy Preview dan `npm run dev` di komputer)

Deploy pratinjau Vercel dan pratinjau di komputer pemilik (`npm run dev`) memakai database sendiri, tidak pernah database produksi. Proyek ini menggantikan Postgres lokal lewat Docker. Bila proyek produksi ada di organisasi Pro, buat organisasi Supabase baru berpaket **Free** (paket organisasi Pro tidak bisa berisi proyek Free); bila produksi sudah di organisasi Free, cukup proyek kedua di organisasi itu (Free boleh dua proyek aktif). Nama proyek `point-lat-pratinjau`, region **Southeast Asia (Singapore)**. Ulangi C2 (simpan sertifikat sebagai `~/point-lat-ca-pratinjau.crt`), C3, dan C4 (simpan sebagai "DATABASE_URL pratinjau"), lalu C5 dengan `~/point-lat-ca-pratinjau.crt` dan password admin pratinjau yang berbeda dari produksi.

**Hasil yang diharapkan:** keluaran sama dengan C5 di proyek pratinjau.

Lalu arahkan `.env` di komputer ke proyek pratinjau (sekali saja; zip pembaruan berikutnya menyalin `.env` ini). Buka dengan `open -e .env` dan ubah tiga isian:

```
DATABASE_URL=<URI transaction pooler proyek pratinjau>
DATABASE_CA="<seluruh isi ~/point-lat-ca-pratinjau.crt, termasuk baris BEGIN dan END>"
SEED_ADMIN_PASSWORD=<password admin pratinjau>
```

Simpan, lalu dari folder repo:

```bash
npm run dev
```

**Hasil yang diharapkan:** `http://localhost:3000` menampilkan situs dengan data awal, dan `http://localhost:3000/admin` menerima akun admin pratinjau. Setiap zip pembaruan yang membawa migrasi baru: jalankan `npm run migrate` sekali sebelum `npm run dev`.
Proyek Free dijeda bila aktivitas database selama 7 hari terlalu sedikit (Supabase mengirim email peringatan sekitar seminggu sebelumnya); build pratinjau gagal sampai proyek dilanjutkan lewat **Resume project** di dashboard (bisa sampai 90 hari setelah dijeda, data dan setelan kembali utuh).

## D. Proyek Vercel, env, dan deploy produksi pertama

### D1. Impor repo

Di tim Vercel: **Add New**, **Project**, **Import Git Repository**. Bila diminta, pasang Vercel GitHub App hanya untuk repo `vanhallen28/point.lat`. Framework terdeteksi Next.js; perintah build diambil dari `vercel.json` (`npm run build:vercel`), versi Node dari `engines` di `package.json` (`26.x`, mengalahkan pilihan Node.js Version di Settings). Jangan isi env di layar impor. Pilih **Deploy**.

**Hasil yang diharapkan:** deploy pertama **gagal** di langkah `npm run periksa:rilis` dengan `Env deploy belum benar:` dan daftar yang diawali `DATABASE_URL belum diisi.` Ini bukti penjaga lingkungan aktif dan `VERCEL_ENV` terbaca; database belum tersentuh.
**Bila gagal dengan galat lain:** `missing secret key. A secret key is needed to secure Payload.` berarti `VERCEL_ENV` tidak terbaca (penjaga mati); lanjutkan ke D2 dulu.

### D2. System Environment Variables

Settings, Environment Variables: pastikan **Automatically expose System Environment Variables** dicentang. `VERCEL_ENV` (`production` atau `preview`) menyalakan semua pemeriksaan di `src/modules/lingkungan`.

**Hasil yang diharapkan:** kotak tercentang.

### D3. Env per lingkungan

Settings, Environment Variables, **Add New**, satu per baris, dengan centang lingkungan sesuai kolom. Tandai **Sensitive** untuk `DATABASE_URL`, `PAYLOAD_SECRET`, `CLOUDINARY_API_SECRET`, `CRON_SECRET`, `GOOGLE_SERVICE_ACCOUNT_JSON`, dan `ANTHROPIC_API_KEY`. Nilai acak dibuat dengan `openssl rand -hex 32` (satu nilai baru untuk setiap baris yang memintanya; jangan dipakai ulang antarlingkungan).

| Nama | Production | Preview | Development |
|---|---|---|---|
| `DATABASE_URL` | "DATABASE_URL produksi" (C4) | "DATABASE_URL pratinjau" (C6) | tidak diisi |
| `DATABASE_CA` | seluruh isi `~/point-lat-ca-produksi.crt` | seluruh isi `~/point-lat-ca-pratinjau.crt` | tidak diisi |
| `PAYLOAD_SECRET` | hasil `openssl rand -hex 32` | hasil `openssl rand -hex 32` yang lain | tidak diisi |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | dari Cloudinary, Settings, API Keys | sama dengan Production | tidak diisi |
| `INDEXER_ADAPTER` | `palsu` dulu, diganti `asli` di G4 | `palsu` | tidak diisi |
| `AI_ADAPTER` | `palsu` dulu, diganti `asli` di H1 | `palsu` | tidak diisi |
| `CRON_SECRET` | hasil `openssl rand -hex 32` | tidak diisi | tidak diisi |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | ditambahkan di G4 | **tidak pernah** | tidak diisi |
| `ANTHROPIC_API_KEY` | ditambahkan di H1 | **tidak pernah** | tidak diisi |

Development tidak dipakai: pengembangan lokal memakai `.env` dan database lokal. `NEXT_PUBLIC_SITE_URL`, `SEED_ADMIN_EMAIL`, dan `SEED_ADMIN_PASSWORD` tidak diisi di Vercel (URL situs dibaca dari Pengaturan SEO; akun admin dibuat di C5). Iklan di pratinjau mati karena database pratinjau punya global Iklan sendiri dengan "Tampilkan iklan" mati.

**Hasil yang diharapkan:** daftar env menampilkan setiap nama dengan lingkungan sesuai tabel. Penjaga menolak deploy pratinjau yang memegang `GOOGLE_SERVICE_ACCOUNT_JSON`, `ANTHROPIC_API_KEY`, atau adapter `asli`.

### D4. Deploy produksi

Deployments, deploy yang gagal di D1, menu titik tiga, **Redeploy**.

**Hasil yang diharapkan:** log build memuat urutan ini, lalu build Next selesai dan deploy berstatus **Ready** sebagai Production:

```
INFO: Lingkungan produksi siap: env dan database cocok.
INFO: Reading migration files from .../src/migrations
INFO: Done.
INFO: Lingkungan produksi siap: env dan database cocok.
```

(`Done.` tanpa baris `Migrating`, karena kedua migrasi sudah dijalankan di C5.) Di Supabase produksi, SQL Editor:

```sql
select name, batch from payload_migrations order by name;
select data->>'lingkungan' as lingkungan from payload_kv where key = 'lingkungan-database';
select has_table_privilege('anon', 'public.artikel', 'select') as anon_bisa_baca;
```

hasilnya dua migrasi dengan batch 1, `produksi`, dan `false`.
**Bila gagal:** lihat Pemecahan masalah. `Lingkungan lokal siap` di log berarti `VERCEL_ENV` tidak terbaca (D2).

### D5. Cron, region, dan perlindungan pratinjau

- Settings, Cron Jobs: `/api/jobs/run` dengan jadwal `0 23 * * *` (sekali sehari, sekitar 06.00 WIB; di Hobby bisa meleset sampai 59 menit). Cron hanya berjalan untuk deploy Production. Di Pro, jadwal bisa dikembalikan ke `*/10 * * * *` lewat `vercel.json`. Sejak v1.6.0 ada 11 baris: `/api/jobs/run` enam kali sehari (06.00, 09.00, 12.00, 15.00, 18.00, 21.00 WIB) dan `/api/usulan-topik/jalan` lima kali sehari (bagian O).
- Settings, Functions: region fungsi Singapura (`sin1`).
- Settings, Deployment Protection: **Vercel Authentication** aktif untuk deploy pratinjau, jadi URL pratinjau hanya bisa dibuka anggota tim.

**Hasil yang diharapkan:** ketiganya sesuai. Setelah jadwal cron berikutnya, Logs dengan filter path `/api/jobs/run` menampilkan permintaan berstatus 200.

Selama di Hobby (setiap jadwal cron sekali sehari; sejak v1.6.0 enam jadwal `/api/jobs/run` sehari): artikel terjadwal terbit pada jalan cron berikutnya (siang hari paling lambat tiga jam, malam paling lambat sembilan jam; sebelum v1.6.0 paling lambat sehari); kabar ke Google dan IndexNow tetap langsung terkirim saat konten disimpan atau terbit, tetapi kiriman yang tertunda (jendela IndexNow 5 menit dan sitemap 30 menit, kiriman ulang setelah gagal) baru terkirim pada simpan berikutnya atau cron keesokan harinya; cek status indeks dan sinkron Search Console berjalan sekali sehari; tautan ke situs lain dicek paling banyak 10 per hari. Hobby juga hanya untuk penggunaan non-komersial: pindah ke Pro sebelum bagian J (iklan).

## E. Domain point.lat

### E1. Tambah domain

Settings, Domains: tambahkan `point.lat`, lalu `www.point.lat` dengan pilihan redirect ke `point.lat`. Isi record DNS di pengelola domain persis seperti yang ditampilkan Vercel untuk masing-masing domain.

**Hasil yang diharapkan:** kedua domain berstatus **Valid Configuration** dan sertifikat terbit (bisa beberapa menit sampai beberapa jam setelah DNS menyebar).

### E2. Periksa HTTPS dan header keamanan

```bash
curl -sI https://point.lat/ | grep -iE '^(HTTP|strict-transport-security|x-content-type-options|referrer-policy|x-frame-options|permissions-policy|content-security-policy)'
curl -sI http://point.lat/ | grep -iE '^(HTTP|location)'
curl -sI https://www.point.lat/ | grep -iE '^(HTTP|location)'
```

**Hasil yang diharapkan:** perintah pertama `HTTP/2 200` dengan `strict-transport-security: max-age=63072000` (dipasang Vercel untuk domain kustom), `x-content-type-options: nosniff`, `referrer-policy: strict-origin-when-cross-origin`, `x-frame-options: SAMEORIGIN`, `permissions-policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`, dan `content-security-policy: base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'`. Perintah kedua dan ketiga mengalihkan (status 3xx) ke `https://point.lat/`.

## F. Admin, Cloudinary, dan halaman wajib

### F1. Masuk admin

Buka `https://point.lat/admin`, masuk dengan akun C5.

**Hasil yang diharapkan:** dashboard admin berbahasa Indonesia. Global Pengaturan SEO berisi URL situs `https://point.lat` (bawaan; tidak perlu diubah).

### F2. Aset sistem Cloudinary (sekali per akun)

Dari root repo di komputer:

```bash
read -r CLOUDINARY_CLOUD_NAME && export CLOUDINARY_CLOUD_NAME
read -rs CLOUDINARY_API_KEY && export CLOUDINARY_API_KEY
read -rs CLOUDINARY_API_SECRET && export CLOUDINARY_API_SECRET
npm run media:siapkan
npm run media:siapkan
unset CLOUDINARY_CLOUD_NAME CLOUDINARY_API_KEY CLOUDINARY_API_SECRET
```

**Hasil yang diharapkan:** `Cloudinary siap. Kanvas OG: dibuat.` lalu `Cloudinary siap. Kanvas OG: sudah-ada.`

### F3. Uji langsung Cloudinary

Ikuti Rencana 2 Task 8 langkah 2 sampai 6 (`docs/superpowers/plans/2026-11-04-rencana-2-media-cloudinary.md`) dengan `https://point.lat/admin` sebagai alamat admin: unggah gambar di atas 4,5 MB, periksa URL dan `f_auto`, unggah video kecil dan periksa poster serta HLS, periksa gambar OG, lalu hapus kedua dokumen uji.

**Hasil yang diharapkan:** sesuai hasil yang diharapkan di setiap langkah Task 8; catat hasilnya di log keputusan.

### F4. Halaman wajib dan footer

Seed membuat halaman statis sebagai draf (antara lain `/kontak`, `/pasang-iklan`, `/pedoman-media-siber`, dan `/kebijakan-privasi`). Tulis isinya lalu terbitkan. Kebijakan Privasi wajib terbit sebelum iklan dinyalakan; cakupan isinya ada di Setup dari pemilik Rencana 8A. Tambahkan juga kebijakan penggunaan AI ke Kebijakan Redaksi (Setup dari pemilik Rencana 7).

**Hasil yang diharapkan:** setiap tautan di footer menjawab 200 di `https://point.lat`.

## G. Google Search Console, akun layanan, dan IndexNow

Urutan rinci dan alasannya ada di Setup dari pemilik Rencana 6A dan 6B.

### G1. Properti Search Console

Tambahkan properti **domain** `point.lat` dan verifikasi lewat record TXT di pengelola domain.

**Hasil yang diharapkan:** properti `point.lat` terverifikasi. Pengaturan SEO tetap memakai properti `sc-domain:point.lat`.

### G2. Akun layanan

Di Google Cloud: buat proyek, aktifkan **Google Search Console API**, buat akun layanan, lalu buat dan unduh **kunci JSON** (Google hanya memberikannya sekali; simpan di pengelola password, hapus file unduhannya). Biarkan Web Search Indexing API mati.

**Hasil yang diharapkan:** kunci JSON tersimpan; field `client_email` berakhiran `iam.gserviceaccount.com`.

### G3. Akun layanan sebagai Owner

Search Console, properti `point.lat`, Setelan, Pengguna dan izin: tambahkan `client_email` akun layanan sebagai **Pemilik** (Owner).

**Hasil yang diharapkan:** akun layanan tercantum sebagai Pemilik.

### G4. Env Google dan adapter asli

Vercel, Environment Variables, Production saja: tambahkan `GOOGLE_SERVICE_ACCOUNT_JSON` berisi seluruh isi kunci JSON (Sensitive), dan ubah `INDEXER_ADAPTER` Production menjadi `asli`. Lalu Redeploy produksi.

**Hasil yang diharapkan:** log build `Lingkungan produksi siap`; Admin, Pengaturan SEO, Mesin Indexing, Status pemasangan menandai butir Google sebagai "Siap".

### G5. Kunci IndexNow

```bash
openssl rand -hex 16
```

Isi hasilnya di Admin, Pengaturan SEO, Mesin Indexing, **Kunci IndexNow**, lalu Simpan. Jangan mengganti kunci setelah dipakai.

**Hasil yang diharapkan:** `https://point.lat/<kunci>.txt` berisi kunci itu, dan keempat butir Status pemasangan berstatus "Siap". Biarkan saklar "Kabari Google lewat Indexing API" mati.

## H. Asisten AI, Firewall, backup, dan deploy pratinjau

### H1. Kunci Claude dengan batas belanja

Di Claude Console: buat workspace untuk point.lat, pasang batas belanja bulanan workspace sedikit di atas anggaran Asisten AI, lalu buat kunci API di workspace itu. Di Vercel, Production saja: tambahkan `ANTHROPIC_API_KEY` (Sensitive) dan ubah `AI_ADAPTER` menjadi `asli`, lalu Redeploy produksi.

**Hasil yang diharapkan:** Admin, Pengaturan, Asisten AI: Status pemasangan "Siap" untuk Mode (Asli), Kunci API Claude, dan ketiga tugas. Cocokkan tabel harga dengan halaman harga Claude saat itu dan atur anggaran bulanan (Setup dari pemilik Rencana 7).

### H2. Aturan Firewall

Vercel, proyek point.lat, **Firewall**, **Configure**, **+ New Rule**, dua aturan. Di Hobby hanya satu aturan rate limit yang tersedia: pasang **Batas pencarian** dulu (`/cari` satu-satunya halaman yang dirender per permintaan, jadi paling berisiko menghabiskan kuota Hobby); beacon log 404 sudah dibatasi di aplikasi (2 KB, 200 path baru per 24 jam), dan aturannya ditambahkan setelah pindah ke Pro.

| Nama | Kondisi **If** (semua benar) | **Then** |
|---|---|---|
| Batas beacon log 404 | path sama dengan `/api/log-404/catat`, metode `POST` | Rate Limit, Fixed Window, 60 detik, 10 permintaan, kunci IP |
| Batas pencarian | path sama dengan `/cari`, metode `GET` | Rate Limit, Fixed Window, 60 detik, 30 permintaan, kunci IP |

Mulai dengan aksi **Log** selama beberapa hari, lalu ganti ke **Default (429)**. Setiap perubahan: **Save Rule**, **Review Changes**, **Publish** (berlaku tanpa deploy ulang). `/cari` satu-satunya halaman yang dirender per permintaan; 30 pencarian per menit per IP longgar untuk pembaca biasa.

**Hasil yang diharapkan:** kedua aturan tampil aktif; setelah beberapa hari, Firewall menampilkan lalu lintas yang cocok dengan setiap aturan.

### H3. Backup mingguan

Jalankan bagian A runbook `docs/operasional/pemulihan-database.md` (kunci GPG, role baca saja, secret GitHub Actions, run pertama), lalu bagian B (uji pulih) dalam minggu pertama.

**Hasil yang diharapkan:** run **Backup mingguan** hijau dengan artifact `cadangan-database-<nomor>`, dan uji pulih tercatat di Riwayat runbook itu.

### H4. Deploy pratinjau pertama

```bash
git switch -c uji-pratinjau
git commit --allow-empty -m "chore: uji deploy pratinjau"
git push -u origin uji-pratinjau
```

**Hasil yang diharapkan:** Vercel membuat deploy **Preview**; log build memuat `Lingkungan pratinjau siap: env dan database cocok.` dua kali. URL pratinjau meminta login Vercel; setelah login, `/admin` menerima akun admin pratinjau (C6), bukan akun produksi. Di Supabase pratinjau, `select data->>'lingkungan' from payload_kv where key = 'lingkungan-database';` menghasilkan `pratinjau`.

Lalu hapus branch uji:

```bash
git switch master
git push origin --delete uji-pratinjau
git branch -D uji-pratinjau
```

### H5. Jadwal 10 menit lewat Supabase Cron (opsional, gratis)

Vercel Hobby hanya menjalankan cron sekali sehari (D5). Supabase Cron (`pg_cron`) bisa memanggil endpoint yang sama setiap 10 menit lewat `pg_net`, tanpa Vercel Pro. Hasilnya artikel terjadwal terbit paling lambat 10 menit setelah waktunya, kiriman ulang ke Google dan IndexNow tidak menunggu esok hari, dan proyek Supabase Free tidak dijeda karena sepi. Jalankan di proyek Supabase **produksi** setelah D4 (deploy produksi berhasil) dan E1 (domain aktif).

1. Database, Extensions: nyalakan **pg_cron** dan **pg_net**.
2. Integrations, Vault, **Add new secret**: nama `cron_secret`, nilai sama persis dengan env `CRON_SECRET` Production di Vercel (salin dari pengelola password). Rahasia tidak diketik di SQL Editor, supaya tidak tersimpan di riwayat kueri.
3. SQL Editor, jalankan:

```sql
select cron.schedule(
  'point-jalankan-antrean',
  '*/10 * * * *',
  $$
  select net.http_get(
    url := 'https://point.lat/api/jobs/run',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
    ),
    timeout_milliseconds := 120000
  );
  $$
);
```

**Hasil yang diharapkan:** satu baris berisi nomor job. Setelah 10 sampai 20 menit:

```sql
select status, return_message, start_time from cron.job_run_details order by start_time desc limit 3;
select status_code, timed_out, error_msg, created from net._http_response order by created desc limit 3;
```

menampilkan `succeeded` dan `status_code` 200. Di Vercel, Logs dengan filter path `/api/jobs/run` menampilkan enam permintaan per jam. Cron harian Vercel tetap ada sebagai cadangan; jalan ganda aman karena antrean diklaim atomik.

**Bila gagal:** `status_code` 401 berarti isi `cron_secret` tidak sama dengan `CRON_SECRET` Production (ubah secret di Vault, tidak perlu menjadwal ulang). `timed_out` true pada jalan yang panjang tidak menghentikan pekerjaan di Vercel, tetapi catat durasinya di I5. Mematikan: `select cron.unschedule('point-jalankan-antrean');`.

**Keamanan:** Supabase mencatat bahwa header permintaan `pg_net` tersimpan sementara di tabel antreannya dan bisa dibaca role database yang boleh login (termasuk `cadangan_baca`). `CRON_SECRET` hanya memberi izin menjalankan antrean, yang aman bila terpanggil berlebih. Bila bocor, buat nilai baru di Vercel dan Vault, lalu Redeploy produksi.

## I. Rilis dan cek pasca-rilis

### I1. Terbitkan tulisan pertama

Terbitkan satu artikel, lalu buka Admin, Log indexing.

**Hasil yang diharapkan:** baris "Revalidasi cache", "Kirim sitemap ke Search Console" (adapter `searchConsole`), dan "IndexNow" (adapter `indexNow`) berstatus Berhasil. Artikel tampil di beranda dan rubriknya.
**Bila gagal:** Google 403 berarti akun layanan belum Owner (G3); IndexNow 403 berarti file kunci tidak cocok (G5).

### I2. robots.txt dan sitemap

```bash
curl -s https://point.lat/robots.txt
curl -s https://point.lat/sitemap.xml | head -20
curl -s -o /dev/null -w "%{http_code} %{content_type}\n" https://point.lat/news-sitemap.xml
```

**Hasil yang diharapkan:** robots memuat `User-agent: *`, `Allow: /`, `Allow: /api/media/file/`, `Disallow: /admin`, `Disallow: /api/`, `Disallow: /cari`, lalu `Sitemap: https://point.lat/sitemap.xml` dan `Sitemap: https://point.lat/news-sitemap.xml`. Sitemap index berisi `https://point.lat/sitemap/...xml`; news sitemap menjawab `200` dengan tipe XML. Di Search Console, Sitemaps, status sitemap "Berhasil".

### I3. Rich Results Test

Uji URL artikel I1 di Rich Results Test Google.

**Hasil yang diharapkan:** item Artikel (Article atau NewsArticle untuk explainer) dan Breadcrumb valid tanpa galat.

### I4. Performa di produksi

PageSpeed Insights, mode seluler, untuk beranda, artikel I1, satu rubrik, dan `https://point.lat/tools/gaji-bersih`.

**Hasil yang diharapkan:** Performance minimal 90 dan CLS paling banyak 0,1 (anggaran spesifikasi §12, sama dengan Lighthouse CI). LCP sekitar 2,5 detik wajar untuk kunjungan pertama (teks banner persetujuan; spesifikasi §19). Data lapangan baru muncul setelah situs cukup ramai.

### I5. Cron dan durasi fungsi

Vercel, Logs, filter path `/api/jobs/run`, satu jam terakhir. Admin, Dashboard SEO.

**Hasil yang diharapkan:** satu permintaan per hari dari Vercel Cron selama di Hobby, ditambah enam per jam bila Supabase Cron (H5) dipasang, semuanya berstatus 200, jauh di bawah batas 300 detik fungsi Vercel (Hobby dan Pro). Dalam satu jalan cron, baris "Sinkron Search Console" dan "Pindai tautan" di Dashboard SEO berhasil (data Google untuk domain baru muncul beberapa hari kemudian). Bila durasi mendekati 300 detik, catat untuk Fase 2 (`maxDuration` di `vercel.json`).

### I6. Log 404

Buka `https://point.lat/halaman-uji-404-rilis` di browser.

**Hasil yang diharapkan:** halaman 404 point. dengan form cari; dalam satu menit path itu muncul di Admin, Log 404.

### I7. Data API Supabase tertutup

Project URL dan publishable key ada di dashboard Supabase produksi (tombol Connect, atau Settings, API Keys). Keduanya bukan rahasia.

```bash
read -r SUPABASE_URL
read -r KUNCI_PUBLIK
curl -s -o /dev/null -w "%{http_code}\n" "$SUPABASE_URL/rest/v1/artikel?select=id&limit=1" -H "apikey: $KUNCI_PUBLIK"
```

**Hasil yang diharapkan:** kode selain `200`. Bila `200`, ulangi C3 dan periksa kueri D4 (`anon_bisa_baca` harus `false`).

### I8. Asisten AI dengan kunci asli

Di artikel draf: buat brief, satu draf bagian, dan saran meta.

**Hasil yang diharapkan:** ketiganya menjawab; Admin, log AI mencatat token, biaya, dan durasi; pemakaian bulan ini di global Asisten AI bertambah sesuai biaya.

### I9. Backup dan CI setelah rilis

**Hasil yang diharapkan:** run Backup mingguan berikutnya (Minggu 02.23 WIB) hijau; CI tetap hijau di commit `master` berikutnya.

## J. AdSense

Ikuti Setup dari pemilik Rencana 8A setelah Kebijakan Privasi terbit (F4) dan konten cukup.

### J1. Daftarkan situs dan ID penerbit

Daftarkan `point.lat` di AdSense, Sites. Isi ID penerbit di Admin, global Iklan, dengan "Tampilkan iklan" tetap mati.

**Hasil yang diharapkan:** `https://point.lat/ads.txt` memuat baris AdSense; status ads.txt di AdSense, Sites menjadi "Authorized".

### J2. Unit iklan dan menyalakan

Buat unit display berukuran tetap (300 x 250, 336 x 280, atau 320 x 100) sesuai slot, isi ID unitnya di global Iklan, biarkan Auto ads mati. Setelah AdSense menyetujui situs, nyalakan "Tampilkan iklan" dengan "Mode uji" mati.

**Hasil yang diharapkan:** di jendela privat, banner persetujuan tampil; setelah "Izinkan semua", kotak berlabel "Advertisements" muncul dan terisi.

### J3. Lighthouse dengan iklan nyata

Di Chrome biasa (bukan privat), buka satu artikel, pilih "Izinkan semua", lalu DevTools, Lighthouse, mode Mobile, kategori Performance, dengan **Clear storage** dimatikan di setelan Lighthouse supaya pilihan persetujuan tetap ada. Jalankan **Analyze page load**.

**Hasil yang diharapkan:** iklan termuat selama pengukuran dan CLS paling banyak 0,1 (slot memesan tinggi). Catat skor Performance; skor di bawah 90 karena skrip iklan dicatat di log keputusan untuk dibahas, bukan alasan mematikan iklan.

## K. Fitur pembaca dan ruang redaksi (v1.2.0)

Setelah zip v1.2.0 di-push dan deploy Vercel berhasil (migrasi `ruang_redaksi` ikut di build), semua fitur baru masih mati kecuali daftar isi dan waktu baca. Nyalakan satu per satu.

### K1. Beranda admin dan Dashboard SEO

Buka `https://point.lat/admin`. Beranda admin menampilkan sapaan, empat kartu angka, kalender konten, klik per pekan, status indeks, terbit terbaru, kesehatan situs, dan Perlu perhatian. Di Dashboard SEO, coba pilihan 7, 28, dan 90 hari. Selama data Search Console belum dua kali panjang periodenya, kartu menulis "belum cukup data"; itu wajar untuk situs baru.

### K2. Kebijakan Privasi lebih dulu

Salin ulang bagian Kebijakan Privasi dari dokumen "point.lat · Draf halaman wajib" (sudah menyebut form kontak, newsletter, pencegahan spam, dan kode pihak ketiga), isi bagian dalam [kurung siku], lalu terbitkan. Form newsletter dan Kode sematan jenis "Butuh persetujuan" bergantung pada halaman ini.

### K3. Form kontak

1. Admin, Halaman, Kontak: tambahkan blok **Form kontak** di bawah blok Teks, lalu Terbitkan.
2. Pengaturan, **Fitur**: centang Form kontak, Simpan.
3. Buka `https://point.lat/kontak`, kirim satu pesan uji.

**Hasil yang diharapkan:** "Pesanmu sudah kami terima. Terima kasih." tampil, pesan muncul di Pembaca, Pesan masuk dengan status Baru, dan angka merah di menu Pesan masuk. Ubah statusnya ke Selesai atau hapus pesan uji.

### K4. Newsletter

1. Tampilan, Newsletter: Cara **Form point.**; centang "Tampilkan juga di akhir artikel" bila mau.
2. Pengaturan, Fitur: centang Newsletter, Simpan.
3. Daftar dengan email sendiri dari beranda, lalu buka Pembaca, Pelanggan newsletter dan klik **Unduh CSV**.
4. Coba `https://point.lat/newsletter/berhenti` dengan email yang sama: barisnya hilang dari daftar.

Pengiriman email belum ada: saat memilih penyedia (Kit, Mailchimp, atau Brevo), impor CSV ke sana dan nyalakan konfirmasi dua langkah di penyedia.

### K5. Tombol bagikan dan Kode sematan (opsional)

Tombol bagikan: centang di Pengaturan, Fitur. Kode sematan (sejak v1.7.0: Iklan & Ads, Kode khusus; untuk Google Analytics cukup isi ID di bagian Google, lihat P2): tambah kode (misalnya Google Analytics, posisi "Di dalam <head>", jenis Butuh persetujuan, cookie `_ga, _ga_*`). Buka situs di jendela privat: banner cookie menyebut layanan itu, dan kodenya baru jalan setelah "Izinkan semua". Setiap kode menambah waktu muat; periksa Lighthouse (I4) setelah memasangnya.

## L. Paket konten awal (v1.3.0)

Setelah zip v1.3.0 di-push dan deploy Vercel berhasil (tanpa migrasi), situs bisa diisi 12 artikel dan penjelasan kalkulator yang lebih lengkap. Semua langkah di admin produksi, dengan akun admin.

### L1. Impor

Buka `https://point.lat/admin`. Di atas kartu angka ada kartu **Paket konten awal**. Klik **Impor paket konten** dan biarkan halaman terbuka sampai pesan "Impor selesai" tampil (biasanya di bawah satu menit).

**Hasil yang diharapkan:** kartu menulis `12/12 masuk` dan `0 terbit`. Buka "Hasil impor terakhir": 12 artikel baru, tujuh subkategori baru (bila belum ada), daftar kalkulator yang diperbarui, dan keadaan blok Pilihan redaksi di beranda. Situs publik belum berubah karena semuanya draf.

Bila ada baris galat "Pilar uang-karier belum ada" atau "Penulis Redaksi point. (slug redaksi) belum ada", data awal C5 belum lengkap. Buat pilar atau penulis itu lewat admin dengan slug yang sama (`uang-karier`, `belajar`, `redaksi`), lalu klik tombolnya lagi. Artikel yang sudah masuk tidak digandakan.

### L2. Review dan terbitkan bertahap

Klik **Buka artikel paket**. Untuk setiap draf:

1. Cocokkan angka dengan sumbernya di bagian Sumber, terutama yang bertahun (jadwal 2027, besaran KIP Kuliah, libur Lebaran 2027).
2. Tambahkan pengalaman atau sudut pandangmu di satu atau dua tempat. Ini yang membedakan artikel kamu dari halaman lain di Google.
3. Periksa panel SEO di sidebar (seharusnya hijau semua) dan kartu sampul di Gambar utama.
4. Centang ketiga butir **Review sebelum terbit**, lalu **Publikasikan perubahan**.

Terbitkan tiga sampai empat artikel per pekan, mulai dari yang musimnya paling dekat: SNBP 2027 dan UTBK-SNBT 2027 (pendaftaran awal tahun), lalu SPT Tahunan (batas 31 Maret 2027) dan THR (Lebaran sekitar 10 Maret 2027). Setiap artikel yang terbit dikabarkan otomatis ke Google dan IndexNow (log di SEO, Log indexing).

### L3. Kalkulator

Buka menu **Tools**. Untuk setiap kalkulator yang masih draf, baca penjelasan barunya, sesuaikan bila perlu, lalu Terbitkan. Kalkulator yang sudah terbit atau sudah kamu ubah sebelum impor tidak diganti; penjelasan barunya bisa disalin manual dari file `src/seed/tools.ts` bila mau.

### L4. Beranda

Bila beranda belum punya blok Pilihan redaksi, impor menambahkannya setelah hero dengan lima artikel paket. Kartunya tampil satu per satu begitu artikelnya terbit. Urutan dan pilihannya bisa diubah di Tampilan, Beranda.

**Hasil yang diharapkan setelah semua terbit:** kartu Paket konten awal hilang dari beranda admin, rubrik Uang & Karier dan Belajar berisi subkategori baru, dan artikel saling menautkan.

## M. Tampilan media (v1.4.0)

Build Vercel menjalankan migrasi `beranda_portal`. Log build memuat baris "Migrasi beranda_portal: ...":
- "tata letak beranda ditambah": blok Pilihan redaksi, Strip kalkulator, dan Baris rubrik dipasang;
- "tata letak beranda dilewati": beranda punya perubahan yang belum diterbitkan, jadi tidak diubah;
- "draf halaman Redaksi dibuat";
- "tabel draf cara-menghitung-thr diperbaiki".

### M1. Beranda

Buka `https://point.lat` dan periksa susunannya:
1. kop "Intinya dulu.";
2. Pilihan redaksi dengan berita utama bergambar;
3. Paling dicari atau Tulisan terbaru bergambar kecil;
4. pita Hitung sendiri;
5. satu baris per pilar.

Pilihan redaksi dan baris rubrik hanya menampilkan tulisan yang sudah terbit, dan pita Hitung sendiri hanya kalkulator yang sudah terbit (bagian L3).

Bila log menulis "dilewati", buka Tampilan, Beranda. Terbitkan atau buang perubahan yang tertunda, lalu tambahkan blok **Strip kalkulator** dan **Baris rubrik** (dan **Mozaik pilihan redaksi** bila belum ada) lewat tombol tambah blok, dan Publikasikan perubahan.

### M2. Header dan menu

- Baris atas menampilkan tanggal hari ini dan Topik hangat (subkategori tulisan terbaru).
- Menu hanya menampilkan pilar yang punya tulisan terbit. Tekno dan Sehat muncul sendiri setelah tulisan pertamanya terbit.

### M3. Halaman Redaksi

1. Halaman, **Redaksi** (draf): ganti setiap bagian dalam [kurung siku], hapus baris yang tidak berlaku (misalnya badan hukum bila belum ada), lalu Terbitkan.
2. Tampilan, Footer, Tautan: tambah label `Redaksi` dengan URL `/redaksi`, lalu Simpan.

### M4. Akun sosial

Tampilan, Footer, **Akun sosial** (dan Saluran WhatsApp bila ada): isi URL profil point. Kolom "Ikuti point." di footer muncul setelah ada isinya.

### M5. Artikel THR

Draf "Cara menghitung THR 2027" sudah diperbaiki migrasi (kolom pertama tabel PPh 21 kini berjudul "Komponen") dan bisa diterbitkan seperti artikel paket lain (bagian L2).

## N. Statistik kunjungan (v1.5.0)

Build Vercel menjalankan migrasi `kunjungan`: tabel `kunjungan` dan `kunjungan_harian` dibuat, hak Data API Supabase atas keduanya dicabut, dan saklar Statistik kunjungan ditambah ke Fitur dalam keadaan menyala. Pencatatan mulai sejak deploy ini; kunjungan sebelumnya tidak ada datanya.

### N1. Cek pencatatan

Kunjungan dari peramban yang sedang masuk admin sengaja tidak dihitung, jadi cek dari peramban lain:
1. Buka `https://point.lat` di HP, atau di jendela penyamaran yang tidak masuk admin, lalu buka satu artikel.
2. Di komputer, buka beranda admin. Bagian **Statistik kunjungan** menulis "1 sedang online", dan kartu **Sedang dibaca** memuat judul artikel tadi.
3. Kartu Hari ini bertambah. Negara dan kota terisi dari lokasi jaringan HP (perkiraan Vercel, bisa berbeda kota).

Bila tetap kosong, lihat Pemecahan masalah (baris "Statistik kunjungan kosong").

### N2. Kebijakan Privasi

Tambahkan paragraf ini ke halaman Kebijakan Privasi (Halaman, Kebijakan Privasi), lalu Terbitkan:

> **Statistik kunjungan.** Untuk mengetahui halaman mana yang dibaca dan dari mana pembaca datang, point. mencatat setiap halaman yang dibuka: alamat halaman, domain situs perujuk, negara dan kota perkiraan dari jaringan, jenis perangkat, dan nama peramban. Pencatatan ini tidak memakai cookie dan tidak menyimpan alamat IP. Untuk menghitung pembaca berbeda dalam satu hari, kami menyimpan kode acak yang dibuat dari alamat IP dan jenis peramban, dan kode itu berganti setiap hari, jadi kunjungan di hari berbeda tidak bisa dihubungkan. Data rinci disimpan 13 bulan, setelah itu hanya jumlah per hari yang tersisa. Peramban yang mengaktifkan Global Privacy Control atau Do Not Track tidak dicatat sama sekali.

### N3. Kuota Vercel

Setiap halaman yang dibuka pembaca memanggil satu fungsi Vercel untuk mencatatnya. Paket Hobby memberi 1 juta pemanggilan fungsi dan 4 jam CPU aktif per bulan untuk seluruh situs. Bila salah satunya habis, Vercel menghentikan fitur itu sampai 30 hari berlalu.

1. Sebulan sekali, buka Vercel, proyek point.lat, **Usage**. Lihat **Function Invocations** dan **Fluid Active CPU** (atau Active CPU).
2. Bila salah satunya sudah lewat 70% sebelum akhir bulan, buka admin, Pengaturan, **Fitur**, matikan **Statistik kunjungan**, lalu Simpan. Skrip hilang dari semua halaman setelah halamannya dibuat ulang (beberapa menit). Statistik lama tetap bisa dilihat.
3. Nyalakan lagi di awal periode berikutnya, atau pertimbangkan paket Pro bila trafik memang sudah sebesar itu.

Sebagai pengaman, point. berhenti menyimpan kunjungan setelah 50.000 tayangan dalam sehari (pemanggilan fungsinya tetap terjadi).

### N4. Menarik data

Di kartu rentang, pilih Hari ini, 7 hari, 30 hari, Semua, atau isi kalender **Dari** dan **Sampai** lalu **Tampilkan**. **Unduh CSV** mengunduh rentang yang sedang dilihat: satu baris per hari dan kombinasi halaman, negara, kota, sumber, perangkat, dan peramban, dengan kolom tayangan dan kunjungan. Berkasnya terbuka di Excel atau Google Sheets.

## O. Otomasi artikel (v1.6.0)

Build Vercel menjalankan migrasi `otomasi_artikel` (koleksi Usulan topik, global Otomasi artikel). Otomasi mati sampai kamu nyalakan. Vercel memasang 11 jadwal otomatis (Settings, Cron Jobs): `/api/jobs/run` enam kali sehari dan `/api/usulan-topik/jalan` lima kali sehari.

### O1. Syarat Claude

Otomasi memakai Asisten AI yang sama:
1. Vercel, Settings, Environment Variables (Production): `AI_ADAPTER` = `asli` dan `ANTHROPIC_API_KEY` terisi (bagian H1). Tanpa itu kartu menulis "Claude belum tersambung" dan draf berisi contoh adapter palsu.
2. Admin, Pengaturan, **Asisten AI**: menyala, anggaran bulanan cukup (satu draf kira-kira US$0,05 sampai 0,15), dan harga `claude-sonnet-5-5` terisi.
3. Admin, Pengaturan, **Asisten AI**, Sumber resmi: isi URL sumber resmi per pilar (DJP, BPJS, Kemnaker, Kemdiktisaintek, dan lainnya). AI memakai daftar ini untuk blok Sumber.

### O2. Menyalakan

Admin, Pengaturan, **Otomasi artikel**:
1. Centang **Nyalakan otomasi**.
2. **Draf per hari**: mulai dari 1. Setiap draf tetap kamu review, jadi sesuaikan dengan waktumu.
3. **Pilar yang diotomasi**: misalnya Uang & Karier dan Belajar dulu.
4. **Arahan untuk AI** (opsional): pembaca sasaran, topik yang dihindari, gaya contoh hitung.
5. **Slot jadwal terbit**: hari dan jam. Jam 06.00 paling ramai pembaca pagi.
6. Simpan.

Di beranda admin, kartu **Otomasi artikel** menulis "Nyala". Tekan **Minta usulan baru** untuk usulan pertama (sekitar satu menit), atau tunggu jalan otomatis berikutnya.

### O3. Rutinitas harian

1. **Usulan menunggu**: tekan **Setujui** untuk topik yang ingin ditulis, **Tolak** untuk yang tidak. Topik yang ditolak membuat AI tidak mengusulkan yang serupa.
2. **Draf menunggu review**: buka draf, lalu:
   - baca "Yang perlu dicek" di usulan topiknya (Konten, Usulan topik);
   - cocokkan setiap angka bertanda **[cek angka]** dengan sumber resmi, perbaiki bila perlu, lalu hapus penandanya;
   - periksa URL di blok Sumber dan isi tanggal Diakses pada;
   - tambahkan pengalaman atau sudut pandangmu sendiri;
   - centang tiga butir **Review sebelum terbit**, lalu Simpan (jangan Terbitkan).
3. Dalam tiga jam (atau tekan **Antre sekarang**), draf pindah ke **Antrean terbit** dengan waktu slotnya. Draf terbit sendiri di jam itu dan dikabarkan ke Google.
4. Ingin terbit sekarang juga: tekan **Terbitkan** di editor seperti biasa. Usulannya ditandai terbit pada jalan berikutnya.

### O4. Bila ada yang salah

- **Keluarkan** di Antrean terbit membatalkan jadwal; draf kembali ke daftar review.
- Kartu menulis "Terakhir gagal: ..." selama tiga hari. Usulan yang gagal ditulis tiga kali berstatus Gagal ditulis; ubah statusnya ke Disetujui untuk mencoba lagi.
- Draf yang tidak kamu inginkan: hapus artikelnya. Usulannya kembali ke Disetujui dan ditulis ulang pada jalan berikutnya; tolak usulannya bila topiknya juga tidak diinginkan.
- Mematikan semua: matikan **Nyalakan otomasi**. Draf yang sudah terjadwal tetap terbit; keluarkan dulu bila tidak diinginkan.

## P. Panel Iklan & Ads (v1.7.0)

Build Vercel menjalankan migrasi `iklan_ads`: kolom baru di global Iklan, tabel Kode khusus dan Banner sponsor, dan koleksi hitungan `iklan-harian`. Kode sematan lama dipindah ke Kode khusus dan kode verifikasi Google dan Bing dari Pengaturan SEO dipindah ke Verifikasi domain. Tidak ada SQL yang perlu dijalankan manual; menjalankan SQL migrasi sendiri di SQL Editor membuat build gagal karena tabelnya sudah ada.

### P1. Cek setelah deploy

1. Buka `https://point.lat/admin/iklan` (atau menu Tampilan, Iklan & Ads). Halaman berisi menu bagian di kiri, saklar **Aktifkan iklan & pelacakan di situs** menyala, dan ringkasan.
2. Bila dulu ada Kode sematan: bagian **Kode khusus** berisi kode yang sama. Bila dulu ada kode verifikasi di Pengaturan SEO: bagian **Verifikasi domain** berisi kode yang sama.
3. Buka situs di jendela privat: tampilan sama dengan sebelum pembaruan.

### P2. Memasang pixel

1. Bagian Google, Meta, TikTok, atau Platform lain: tempel ID saja (contoh format tampil abu-abu di kolom). Simpan.
2. Halaman Kebijakan Privasi harus terbit; tambahkan paragraf yang menyebut layanan yang dipasang (misalnya Google Analytics dan Meta Pixel), tujuan (mengukur kunjungan dan iklan), dan cara menarik persetujuan (Pengaturan cookie di bawah halaman).
3. Buka situs di jendela privat: banner cookie menyebut layanan itu. Pilih **Izinkan semua**, lalu cek di alat tiap layanan (Google Tag Assistant, Meta Pixel Helper, TikTok Pixel Helper) bahwa tag terpasang. Dengan **Hanya yang perlu**, tag tidak dimuat.

### P3. Event konversi

1. Bagian **Event konversi**: centang peristiwa yang ingin dikirim. Nama yang dikosongkan memakai nama bawaan (abu-abu). Label Google Ads, ID konversi LinkedIn, dan ID event X dibuat dulu di dasbor layanan itu.
2. Kirim form kontak atau daftar newsletter di situs (setelah Izinkan semua), lalu cek di DebugView GA4 atau Test events Meta dan TikTok. Hitungannya juga masuk **Laporan** (tanpa perlu Izinkan semua).

### P4. Banner sponsor

1. Unggah gambar banner ke Media dengan ukuran sama atau dua kali ukuran slot (300 x 250, 336 x 280, atau 320 x 100; disarankan 600 x 500, 672 x 560, atau 640 x 200).
2. Bagian **Banner sponsor**, Tambah Banner: nama, gambar, tautan https, posisi, ukuran, dan tanggal mulai dan selesai. Posisi beranda butuh ID blok Slot iklan di global Beranda.
3. Banner menggantikan AdSense di posisi itu selama tayang dan tampil walau pembaca belum memilih di banner cookie. Perubahan tampil setelah simpan; banner terjadwal mulai tampil paling lambat satu jam setelah tanggal mulai.
4. **Laporan** menampilkan tayangan, klik, dan rasio klik per banner untuk dilaporkan ke sponsor.

### P5. Bila ada yang salah

- Matikan saklar **Aktifkan iklan & pelacakan di situs**: semua pixel, Kode khusus, AdSense, banner, dan event konversi berhenti setelah simpan, tanpa deploy dan tanpa menghapus pengaturan.
- ID ditolak saat simpan: pesan menyebut contoh format yang benar.

## Q. Pratinjau langsung menu Tampilan (v1.9.0)

Tanpa migrasi dan tanpa SQL. Setelah deploy Ready:

### Q1. Membuka pratinjau

1. Buka admin, menu Tampilan, lalu salah satu: Beranda, Header, Footer, Newsletter, atau Iklan & Ads.
2. Tekan **Pratinjau langsung** di kanan atas. Situs tampil di sebelah form; ukuran layar dipilih di bar atas pratinjau (Responsif, HP, Tablet, Laptop). Tombol berganti menjadi **Tutup pratinjau**, dan pilihan ini diingat untuk halaman itu.
3. Di HP, pratinjau dan form tampil bergantian.

### Q2. Mengubah teks

1. Ketik di form: teks yang sama di pratinjau langsung berubah, belum tersimpan.
2. Atau klik teks bergaris putus-putus di pratinjau, ketik, lalu **Enter**. Bar hitam di atas pratinjau menulis "Tersimpan, sudah tampil di situs." **Esc** membatalkan.
3. Di Beranda, Enter di pratinjau langsung **menerbitkan** beranda, termasuk perubahan lain di form yang belum disimpan. Untuk menyiapkan perubahan tanpa terbit, ubah lewat form lalu tekan **Simpan Draf**.
4. Yang tidak bergaris (gambar, urutan blok, tautan, saklar, teks cadangan bawaan) diubah lewat form, lalu Simpan.

### Q3. Bila ada yang salah

- Pesan "Isian ini tidak ditemukan di form": baris itu baru ditambah atau dihapus di form; simpan dulu, lalu coba lagi.
- Pesan galat lain: periksa isian bertanda merah di form (misalnya judul banner lebih dari 60 karakter).
- Pratinjau kosong atau 404: masuk ulang ke admin di alamat yang sama dengan situs (pratinjau memakai login admin).

## R. Artikel hero beranda (v1.10.0)

Ada satu migrasi (`artikel_hero`: kolom Artikel hero di blok Mozaik pilihan redaksi), dipasang otomatis oleh build Vercel. Jangan jalankan SQL-nya sendiri: build akan gagal karena kolomnya sudah ada. Setelah deploy Ready:

1. Buka admin, Tampilan, Beranda. Di blok **Mozaik pilihan redaksi** ada isian **Artikel hero** di atas daftar Artikel. Masih kosong, jadi beranda tampil sama seperti sebelumnya.
2. **Lewat form:** pilih artikel terbit di Artikel hero, lalu **Publikasikan perubahan**. Kartu paling besar di bawah judul beranda berganti ke artikel itu.
3. **Lewat Pratinjau langsung:** tekan Pratinjau langsung, klik kartu besar berlabel **Ganti artikel hero**, cari judulnya, lalu pilih. Bar hitam menulis "Tersimpan, sudah tampil di situs." **Esc** atau **Batal** menutup tanpa perubahan.
4. Mengosongkan Artikel hero (tanda silang di isiannya) lalu menerbitkan mengembalikan kartu besar ke artikel pertama daftar.
5. Bila artikel hero ditarik dari terbit, kartu besar otomatis kembali ke artikel pertama daftar; isian Artikel hero tetap berisi artikel itu sampai diganti.
6. Sejak v1.10.1 isian Artikel hero hanya menawarkan artikel terbit. Di pratinjau, catatan di atas mozaik menyebut artikel pilihan yang masih draf, dan bila tidak ada satu pun yang terbit tampil kotak **Pilih artikel hero** untuk memilih artikel terbit.

Bila ada yang salah:

- Dialog menulis "Daftar artikel tidak bisa dimuat": sesi admin habis; masuk ulang lalu buka pratinjau lagi.
- Kartu besar tidak tampil sama sekali dan di bawah judul langsung "Tulisan terbaru": semua artikel di blok mozaik masih draf (terjadi 27 Desember 2026: Artikel hero dan kelima artikel daftar adalah draf paket). Pilih artikel terbit di Artikel hero, atau terbitkan drafnya.
- Kartu besar tidak berubah setelah dipilih: lihat pesan di bar pratinjau dan isian bertanda merah di form (misalnya daftar Artikel kosong, padahal wajib minimal satu).
- Build gagal di migrasi `artikel_hero`: lihat log build di Vercel, Deployments. Deploy lama tetap melayani; migrasi diulang otomatis di deploy berikutnya.

## S. Gambar di isi artikel (v1.11.0)

Tanpa migrasi dan tanpa SQL. Setelah deploy Ready:

1. Buka artikel di admin (atau buat baru). Di atas kotak Isi ada toolbar dengan tombol **Gambar**.
2. Klik di paragraf tempat gambar mau dipasang, tekan **Gambar**. Blok Gambar muncul di bawah kursor.
3. Tekan **Pilih dari yang sudah ada** untuk memilih dari Media, atau **Buat Baru** untuk mengunggah (isi teks alternatif di form unggah).
4. Di kotak **Potong dan putar**: putar 90 derajat, pilih rasio atau Bebas, lalu geser dan tarik sudut kotak putih. Kalimat di bawah pratinjau menyebut hasilnya. **Atur ulang** kembali ke gambar utuh.
5. Atur **Ukuran** dan **Posisi**, isi **Keterangan** atau **Teks alternatif** bila perlu, lalu simpan atau terbitkan seperti biasa. Cek artikelnya di layar lebar (kiri/kanan mengapung) dan di HP (selebar layar).

Bila ada yang salah:

- Kotak potong tidak muncul: gambar belum dipilih, atau data media tidak bisa dimuat (muat ulang halaman admin).
- Simpan ditolak "Potongan gambar ...": tekan Atur ulang lalu potong lagi.
- Gambar di situs tidak terpotong: pastikan artikel sudah diterbitkan ulang setelah perubahan, karena potongan dibaca dari versi terbit.

## T. Editor isi artikel bergaya Aliya Syifaa (v1.12.0)

Tanpa migrasi dan tanpa SQL. Isi artikel disimpan dengan cara yang sama, jadi artikel lama dan yang sudah terbit tidak perlu disentuh. Setelah deploy Ready:

1. Buka satu artikel terbit di admin. Isinya tampil seperti biasa di kartu editor baru, dengan toolbar satu baris di atasnya. Tutup tanpa menyimpan bila tidak ada yang diubah.
2. Buat artikel baru. Ketik satu kalimat, tekan **H2**. Ketik paragraf, pilih sebagian teks, tekan **Tebal**.
3. Pilih teks lain, tekan **Tautan internal**, cari judul artikel terbit, pilih. Teks menjadi tautan dan pesan "Tautan ke ... dipasang." muncul di bawah toolbar.
4. Tekan **Pratinjau**: isi tampil seperti di situs. Tekan **Berdampingan**: tulis di kiri, pratinjau di kanan ikut berubah saat mengetik. Tekan **Tulis** untuk kembali.
5. Tekan **Gambar** dan cek blok Gambar masih bisa dipotong dan diputar seperti bagian S. Hapus draf uji ini.

Bila ada yang salah:

- Toolbar tidak muncul atau editor kosong: muat ulang halaman admin (cache browser masih memegang skrip admin lama).
- Tautan internal "Daftar tidak bisa dimuat": sesi admin habis, masuk lagi.
- Pratinjau tidak menampilkan gambar: gambar media belum selesai diunggah atau data media tidak bisa dimuat; simpan dulu lalu buka Pratinjau lagi.

## Verifikasi

- [ ] Deploy Production terakhir **Ready** dan log build memuat `Lingkungan produksi siap: env dan database cocok.`
- [ ] `https://point.lat` menjawab 200 dengan HSTS dan lima header keamanan (E2).
- [ ] Log indexing tulisan pertama Berhasil untuk Search Console dan IndexNow (I1).
- [ ] Cron `/api/jobs/run` 200 sesuai jadwal (sekali sehari di Hobby, I5).
- [ ] Data API Supabase tidak menjawab data (I7).
- [ ] Backup mingguan hijau dan uji pulih tercatat (H3).
- [ ] Deploy pratinjau memakai database pratinjau (H4).

## Pemecahan masalah

| Gejala | Kemungkinan penyebab | Perbaikan |
|---|---|---|
| Build: `Env deploy belum benar:` dengan daftar | Env lingkungan itu belum lengkap atau salah | Perbaiki setiap butir sesuai pesannya (D3), lalu Redeploy |
| Build Preview: `AI_ADAPTER wajib palsu di Preview` (atau `INDEXER_ADAPTER`) | Satu variabel dicentang untuk Production dan Preview sekaligus, jadi Preview ikut memakai nilai `asli` (terjadi pada deploy cabang `rilis/v1.7.0`, 27 Desember 2026) | Di Vercel, Settings, Environment Variables: hapus centang Preview pada variabel itu, lalu buat variabel kedua dengan nama sama, nilai `palsu`, hanya Preview. Lakukan juga untuk `DATABASE_URL` dan `DATABASE_CA` (C6) sebelum memakai deploy Preview. Production tidak terdampak |
| Build: `Database ini milik Production, tetapi deploy ini Preview` | `DATABASE_URL` Preview menunjuk database produksi | Ganti `DATABASE_URL` dan `DATABASE_CA` Preview ke proyek pratinjau (C6), lalu Redeploy. Database produksi tidak diubah karena penjaga berhenti sebelum migrasi |
| Build: `Lingkungan lokal siap`, atau `missing secret key` sebelum env diisi | `VERCEL_ENV` tidak terbaca, jadi penjaga lingkungan mati | Centang Automatically expose System Environment Variables (D2), lalu Redeploy |
| Sudah `git push origin master`, tetapi situs tidak berubah; di Vercel, Deployments, deploy commit itu **Blocked** ("commit author does not have contributing access", "Hobby Plan does not support collaboration") | Paket Hobby bisa menolak deploy dari commit yang penulisnya bukan pemilik akun. Catatan 27 Desember 2026: semua deploy point.lat sampai v1.6.0 Ready, termasuk commit yang ditulis sesi Claude, jadi penyebab lain (build gagal, env) diperiksa dulu | Sebelum push, jadikan commit ujung milikmu: `git commit --amend --reset-author -m "vX.Y.Z: ..."` lalu `git tag -f vX.Y.Z`, kemudian push seperti biasa. `git config user.email` harus email akun GitHub-mu (atau alamat noreply GitHub dari Settings, Emails). Bila commit diblokir sudah ter-push, buat commit kosong milikmu: `git commit --allow-empty -m "deploy"` lalu `git push origin master` |
| Otomasi artikel: tidak ada usulan atau draf baru | Otomasi mati, kuota draf hari ini habis, belum ada topik disetujui, anggaran Asisten AI habis, atau Claude belum tersambung | Lihat kepala dan catatan kartu Otomasi artikel. Di Vercel, Settings, Cron Jobs, pastikan `/api/usulan-topik/jalan` ada dan menjawab 200 (View Logs) |
| Draf yang sudah direview tidak masuk antrean | Masih ada [cek angka] (termasuk di tabel dan FAQ), checklist review belum lengkap, belum ada gambar utama, atau slot jadwal belum dipilih | Kartu menulis alasannya di bawah judul draf. Perbaiki, simpan, lalu tekan Antre sekarang |
| Statistik kunjungan kosong padahal ada pembaca | Peramban yang dipakai sedang masuk admin; peramban dengan Global Privacy Control atau Do Not Track (Brave menyalakan GPC sejak awal); saklar Statistik kunjungan mati; atau halaman masih versi lama dari cache | Cek dari HP atau jendela penyamaran (N1). Pastikan saklar di Pengaturan, Fitur menyala. Di Vercel, Logs, cari `Kunjungan tidak tercatat`: galat database tercatat di sana |
| Statistik kunjungan: negara dan kota "Tidak diketahui" | Header lokasi Vercel tidak ada (pratinjau lokal `npm run dev`) atau jaringan pembaca tidak dikenali | Normal untuk sebagian kecil kunjungan dan untuk semua kunjungan di pratinjau lokal |
| Build: `unable to verify the first certificate` atau `self-signed certificate in certificate chain` | `DATABASE_CA` bukan sertifikat proyek itu, atau terpotong | Tempel ulang seluruh isi file sertifikat proyek yang sama dengan `DATABASE_URL` |
| Build: `password authentication failed` | Password di `DATABASE_URL` salah | Salin ulang URI transaction pooler (C4) |
| Build pratinjau gagal terhubung setelah lama tidak dipakai | Proyek Free dijeda | Dashboard Supabase, organisasi pratinjau, proyek pratinjau, **Resume project** |
| `npm run seed` mencetak `Seed dihentikan. password: ...` | Password admin ditolak | Pakai frasa lain minimal 15 karakter (C5) |
| Cron di Logs berstatus 401 | `CRON_SECRET` berubah tanpa deploy ulang, atau secret `cron_secret` di Vault berbeda (H5) | Redeploy produksi; samakan `cron_secret` di Supabase Vault |
| `npm run dev` gagal terhubung ke database (`ECONNREFUSED 127.0.0.1:5432`) | `.env` masih menunjuk Postgres lokal lewat Docker dari versi lama | Arahkan `.env` ke proyek Supabase pratinjau (C6) |
| `npm run dev` atau `npm run migrate` gagal setelah proyek pratinjau lama tidak dipakai | Proyek Free dijeda | Dashboard Supabase, proyek pratinjau, **Resume project** |
| Panggilan ke Google, IndexNow, atau Claude gagal dengan galat koneksi atau protokol (misalnya `ERR_HTTP2`, `GOAWAY`, `stream`) padahal kunci benar | `fetch` Node 26 di Vercel memakai HTTP/2 bila server mendukung | Tambahkan env `VERCEL_FETCH_DISABLE_H2` = `1` di Production (dan Preview bila perlu), Redeploy, lalu ulangi uji langsungnya; catat temuannya untuk diperbaiki di kode |
| Log indexing: Google 403 | Akun layanan belum Owner | G3 |
| Log indexing: IndexNow 403 | File kunci tidak cocok | Buka `https://point.lat/<kunci>.txt`, cocokkan dengan Pengaturan SEO (G5) |
| Pixel tidak terdeteksi alat layanan (Tag Assistant, Pixel Helper) | Pembaca belum memilih Izinkan semua, Kebijakan Privasi belum terbit, saklar utama mati, atau ID salah layanan | Pilih Izinkan semua di banner cookie (atau Pengaturan cookie di bawah halaman), lalu muat ulang. Lihat ringkasan di bagian Status panel Iklan & Ads |
| Banner sponsor tidak tampil | Banner nonaktif, di luar tanggal tayang, gambar atau tautan belum lengkap, posisi beranda tanpa ID blok yang cocok, atau saklar utama mati | Label baris banner dan ringkasan Status menyebut keadaannya; Laporan menulis status tiap banner |
| AdSense: ads.txt "Not found" atau "Unauthorized" | ID penerbit belum diisi atau salah | Cocokkan isi `https://point.lat/ads.txt` dengan ID penerbit (J1) |
| `git push` gagal dengan `RPC failed; HTTP 400 curl 22` dan `the remote end hung up unexpectedly`, lalu `Everything up-to-date` | Kiriman lebih dari 1 MiB (batas bawaan git lewat HTTPS); di atas itu git mengirim bertahap dan GitHub menolaknya. Terjadi di v1.3.0 karena gambar sampul paket | Di folder proyek: `git config http.postBuffer 157286400` dan `git config http.version HTTP/1.1`, lalu ulangi push. Zip sejak v1.3.1 sudah membawa pengaturan ini. Tulisan `Everything up-to-date` tidak berarti push berhasil; cek commit terakhir di halaman GitHub |

## Rollback

- **Kode:** Vercel, Deployments, deploy Production sebelumnya, **Instant Rollback**. Migrasi yang sudah berjalan tetap ada; perubahan skema selalu aditif (CLAUDE.md), jadi kode lama tetap berjalan di skema baru.
- **Env:** kembalikan nilai lama di Settings, Environment Variables, lalu Redeploy.
- **Data:** runbook `docs/operasional/pemulihan-database.md`, bagian C.
- **Iklan, pixel, Indexing API, atau Asisten AI bermasalah:** matikan saklarnya di admin (saklar utama Iklan & Ads, Pengaturan SEO, global Asisten AI); berlaku tanpa deploy.
- **Situs harus turun total:** Settings, Domains, hapus `point.lat` dari proyek (DNS tetap di pengelola domain untuk dipasang lagi).

## Eskalasi

| Situasi | Kontak | Cara |
|---|---|---|
| Build, domain, cron, atau Firewall bermasalah di sisi Vercel | Dukungan Vercel (tiket hanya di paket Pro; Hobby lewat komunitas) | Dashboard Vercel, Help |
| Database, pooler, atau SSL bermasalah di sisi Supabase | Dukungan Supabase (tiket prioritas di paket Pro; Free lewat formulir dukungan dan komunitas) | Dashboard Supabase, Support, tiket baru |
| Search Console atau akun layanan | Bantuan Search Console | support.google.com/webmasters |
| Cloudinary menolak unggah atau transformasi | Dukungan Cloudinary | Dashboard Cloudinary, Support |
| Claude API galat terus-menerus | Dukungan Anthropic | Claude Console, Help |

## Membersihkan Docker (sekali, opsional)

Versi sebelum v1.1.0 menyimpan database pengembangan di volume Docker `point-lat_pgdata`. Isinya hanya data uji lokal. Setelah C6 berjalan, Docker bisa dibersihkan dari folder versi lama yang masih punya `docker-compose.yml` (Docker Desktop harus menyala untuk perintah ini):

```bash
cd "$HOME/Documents/Virgiawan/website done/point-lat-lama"
docker compose down -v
```

Lalu Docker Desktop boleh di-uninstall dari folder Applications. Bila Docker sudah tidak terpasang, lewati bagian ini.

## Riwayat

| Tanggal | Oleh | Catatan |
|---|---|---|
| 29 Desember 2026 | Sesi Claude (v1.12.0) | Ditambah bagian T: editor isi artikel bergaya Aliya Syifaa (toolbar, Tautan internal, Tulis, Pratinjau, Berdampingan), cek artikel lama tetap utuh. |
| 28 Desember 2026 | Sesi Claude (v1.11.0) | Ditambah bagian S: blok Gambar di isi artikel (tombol toolbar, potong dan putar, ukuran dan posisi, keterangan per artikel). |
| 27 Desember 2026 | Sesi Claude (v1.10.1) | Bagian R: Artikel hero hanya artikel terbit, catatan draf dan kotak Pilih artikel hero di pratinjau, baris pemecahan masalah mozaik yang tidak tampil. |
| 27 Desember 2026 | Sesi Claude (v1.10.0) | Ditambah bagian R: Artikel hero beranda lewat form dan lewat Pratinjau langsung, migrasi `artikel_hero` dipasang build, dan pesan galat. |
| 27 Desember 2026 | Sesi Claude (v1.9.0) | Ditambah bagian Q: membuka pratinjau langsung, mengubah teks di form atau di pratinjau, Beranda langsung terbit, dan pesan galat. |
| 27 Desember 2026 | Sesi Claude (v1.7.0) | Ditambah bagian P: cek setelah deploy, memasang pixel, event konversi, banner sponsor, dan saklar utama. Dua baris pemecahan masalah; baris deploy Blocked diberi catatan bahwa semua deploy sampai v1.6.0 Ready. Rilis didorong sesi Claude atas permintaan pemilik. |
| 10 November 2026 | Sesi Claude (v1.6.0) | Ditambah bagian O: syarat Claude, menyalakan Otomasi artikel, rutinitas review harian, dan pembatalan. Dua baris pemecahan masalah otomasi. |
| 10 November 2026 | Sesi Claude (v1.5.0) | Ditambah bagian N: cek pencatatan statistik kunjungan, paragraf Kebijakan Privasi, kuota Vercel Hobby dan saklar Statistik kunjungan, dan Unduh CSV. Dua baris pemecahan masalah statistik. |
| 10 November 2026 | Sesi Claude (v1.4.0) | Ditambah bagian M: tampilan media, beranda portal, header dan menu, halaman Redaksi, akun sosial, dan artikel THR. |
| 10 November 2026 | Sesi Claude (v1.3.1) | Pemecahan masalah: push gagal HTTP 400 untuk kiriman di atas 1 MiB. |
| 10 November 2026 | Sesi Claude (v1.3.0) | Ditambah bagian L: impor paket konten awal, review dan terbit bertahap, penjelasan kalkulator, dan blok Pilihan redaksi di beranda. |
| 9 November 2026 | Sesi Claude (v1.2.0) | Ditambah bagian K: beranda admin, Kebijakan Privasi lebih dulu, form kontak, newsletter tersimpan, tombol bagikan, dan Kode sematan. |
| 9 November 2026 | Sesi Claude (v1.1.0) | Runbook disesuaikan keputusan pemilik: Vercel paket gratis, tanpa Docker dan tanpa `psql` (pemeriksaan di SQL Editor Supabase), proyek pratinjau juga untuk `npm run dev`, Supabase Cron 10 menit opsional (H5). Langkah di layanan luar belum dijalankan ulang. |
| 7 November 2026 | Probe Rencana 8C (Postgres 16 lokal, PgBouncer mode transaksi dengan TLS dan CA tiruan sebagai pengganti Supabase) | C5 diuji: `npm run migrate` dan `npm run seed` dari shell dengan `DATABASE_URL` dan `DATABASE_CA` ter-export (nilai lewat `read -rs`) mengenai database pooler, bukan database di `.env` lokal; tanpa baris push `dev`; admin hasil seed bisa login dengan `PAYLOAD_SECRET` lain (seperti runtime Vercel), password salah ditolak. D1 diuji tanpa `.env`: dengan `VERCEL_ENV=production` dan tanpa env lain `pnpm periksa:rilis` menolak dengan enam butir yang diawali `DATABASE_URL belum diisi.`; tanpa `VERCEL_ENV` galatnya `missing secret key`. D4 diuji dengan `pnpm build:vercel` ber-`VERCEL_ENV=production` setelah C5: penanda `produksi`, migrasi hanya `Done.`, build berhasil, server menjawab 200 untuk beranda, rubrik, `/tools`, robots, sitemap, dan login admin dengan menu pilar dari seed, header keamanan, dan robots persis seperti I2. Penjaga, header, migrasi, dan backup juga diuji di task kode Rencana 8C. Langkah di layanan luar belum dijalankan. |

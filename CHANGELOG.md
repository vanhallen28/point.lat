# Catatan perubahan point.lat

Setiap pembaruan yang dikirim ke pemilik punya nomor versi `vX.Y.Z`, dipakai di nama zip (`point-lat-vX.Y.Z.zip`), tag git, dan `package.json`.

- **Z** (angka terakhir) naik untuk perbaikan kecil, misalnya `v1.0.0` ke `v1.0.1`.
- **Y** (angka tengah) naik untuk fitur atau perubahan baru, misalnya `v1.0.1` ke `v1.1.0`.
- **X** (angka pertama) naik untuk perubahan besar yang mengubah cara kerja atau cara memasang, misalnya `v1.4.2` ke `v2.0.0`.

Versi yang terpasang di komputer: jalankan `git describe --tags` di folder proyek. Versi yang jalan di Vercel: lihat commit deploy di Deployments, sama dengan commit tag versinya.

## v1.12.0 (29 Desember 2026)

**Editor isi artikel bergaya CMS Aliya Syifaa.** Yang berubah hanya tampilan editor dan pratinjaunya. Cara isi artikel disimpan tetap sama, jadi artikel yang sudah dibuat atau sudah terbit tidak berubah sama sekali.

- **Toolbar satu baris** di atas editor, dalam kartu seperti di Aliya Syifaa: **H2**, **H3**, **Tebal**, **Miring**, **Daftar berbutir**, **Daftar bernomor**, **Kutipan**, **Catatan** (info, tips, peringatan), **Kartu kalkulator**, **Tabel perbandingan**, **Video**, **Tautan**, **Tautan internal**, dan **Gambar**. Tombol yang sedang aktif (misalnya H2 atau Tebal di posisi kursor) tampil tertekan.
- **Tautan internal**: pilih teks, tekan **Tautan internal**, cari judul artikel terbit atau kalkulator, lalu pilih. Teks langsung menjadi tautan ke halaman itu. Tanpa teks terpilih, judul tujuannya yang disisipkan.
- **Tulis, Pratinjau, Berdampingan** di baris kedua. **Pratinjau** menampilkan isi seperti di situs (judul, Intinya, gambar utama, isi dengan blok dan tautannya) tanpa perlu menyimpan dulu. **Berdampingan** membagi dua: menulis di kiri, hasilnya langsung terlihat di kanan. Pilihan Berdampingan diingat di browser itu.
- **Panduan menulis** (tombol tanda seru di kanan) berisi pintasan ketik, misalnya `##` lalu spasi untuk subjudul dan `-` lalu spasi untuk daftar.
- **Tombol Gambar tetap ada** dan bekerja sama seperti v1.11.0: potong, putar, ukuran, posisi kiri atau kanan, keterangan dan teks alternatif per artikel.
- Warna mengikuti tema ruang redaksi point., terang maupun gelap.
- Tanpa migrasi database, tanpa SQL, dan tanpa dependensi baru.

## v1.11.0 (28 Desember 2026)

**Gambar di dalam artikel** sekarang punya editor sendiri.

- **Tombol Gambar** ada di toolbar atas editor isi artikel. Klik di tempat gambar mau dipasang, tekan **Gambar**, lalu pilih dari Media (**Pilih dari yang sudah ada**) atau unggah file baru (**Buat Baru**). Blok Gambar juga bisa dipanggil dengan mengetik `/`.
- **Potong dan putar**: setelah gambar dipilih, muncul pratinjau dengan tombol **Putar kiri** dan **Putar kanan**, pilihan potong **Utuh**, **Bebas**, **16:9**, **4:3**, **1:1**, atau **3:4**, dan kotak potong yang bisa digeser atau ditarik dari sudutnya. Lewat keyboard: panah untuk menggeser, Shift dan panah untuk mengubah ukuran. **Atur ulang** mengembalikan gambar utuh. File asli di Media tidak berubah, jadi gambar yang sama tetap bisa dipakai utuh di tempat lain.
- **Ukuran dan posisi**: Penuh, Sedang, atau Kecil, di tengah, kiri (teks di kanan), atau kanan (teks di kiri). Di HP semua gambar tetap selebar layar supaya mudah dilihat.
- **Keterangan dan teks alternatif per artikel**: isi kalau mau berbeda dari data media; kalau kosong, yang dipakai data media. Kredit foto tetap tampil.
- Panel SEO ikut memeriksa teks alternatif gambar di blok ini.
- Gambar yang dulu disisipkan lewat `/` lalu Unggahan tetap tampil seperti biasa.
- Tanpa migrasi database dan tanpa dependensi baru.

## v1.10.1 (27 Desember 2026)

Perbaikan **Artikel hero**: kartu besar tidak tampil karena artikel yang terpilih masih draf.

- **Isian Artikel hero sekarang hanya menawarkan artikel yang sudah terbit.** Sebelumnya draf dari paket konten awal ikut ditawarkan, padahal judulnya mirip artikel terbit (contohnya dua artikel cicilan KPR). Draf tidak pernah tampil di situs, jadi kartu besar ikut hilang.
- **Pratinjau Beranda memberi tahu yang belum terbit.** Di atas mozaik tampil catatan berisi judul Artikel hero dan artikel daftar yang masih draf. Bila tidak ada satu pun artikel terbit di blok itu, pratinjau menampilkan kotak **Pilih artikel hero** yang bisa diklik untuk memilih artikel terbit. Catatan dan kotak ini hanya ada di pratinjau, tidak di situs.
- Pratinjau kini menghitung artikel yang sudah terbit dengan benar walau artikel itu sedang punya perubahan draf yang belum diterbitkan.
- Bila Artikel hero kemudian ditarik dari terbit, Beranda tetap bisa disimpan dan kartu besar kembali ke artikel terbit pertama di daftar.
- Daftar Artikel mozaik tetap boleh berisi draf (misalnya draf paket yang sedang direview). Draf itu baru tampil setelah diterbitkan.
- Tanpa migrasi database dan tanpa dependensi baru.

## v1.10.0 (27 Desember 2026)

**Artikel hero beranda** bisa kamu atur dan ganti sendiri. Tampilan beranda tetap sama, yang berubah hanya cara memilih artikel di kartu paling besar di bawah judul "INTINYA DULU.".

- **Lewat form:** buka Tampilan, Beranda, blok **Mozaik pilihan redaksi**, lalu pilih artikel di isian baru **Artikel hero**. Simpan dan terbitkan seperti biasa. Bila dikosongkan, kartu besar kembali ke artikel pertama di daftar Artikel seperti sebelumnya.
- **Lewat Pratinjau langsung:** di pratinjau Beranda, kartu besar bergaris putus-putus dengan label **Ganti artikel hero**. Klik kartunya, cari judul artikel, lalu pilih. Beranda langsung tersimpan dan terbit, jadi artikel baru langsung tampil di situs. **Esc** atau **Batal** menutup tanpa mengubah apa pun.
- Yang bisa dipilih hanya artikel yang sudah terbit. Bila artikel hero nanti ditarik dari terbit, kartu besar otomatis kembali ke artikel pertama di daftar, tanpa celah kosong.
- Artikel hero tidak perlu dimasukkan lagi ke daftar Artikel. Bila ada di keduanya, tampilnya tetap sekali. Mozaik tetap paling banyak 5 kartu.
- **Ada migrasi database** (satu kolom baru untuk Artikel hero). Migrasi berjalan otomatis saat Vercel membangun pembaruan ini, jadi kamu tidak perlu menjalankan SQL apa pun.
- Tanpa dependensi baru.

## v1.9.0 (27 Desember 2026)

**Pratinjau langsung** di menu Tampilan: Beranda, Header, Footer, Newsletter, dan Iklan & Ads.

- **Pratinjau di samping form:** tekan **Pratinjau langsung** di kanan atas. Situs tampil di sebelah form, dengan pilihan ukuran HP, Tablet, dan Laptop. Pilihan ini diingat, jadi lain kali pratinjau langsung terbuka.
- **Ketikan di form langsung terlihat** di pratinjau tanpa perlu menyimpan dulu.
- **Ubah teks langsung di pratinjau:** teks bergaris putus-putus bisa diklik lalu diketik. **Enter** menyimpan dan langsung tampil di situs, **Esc** membatalkan. Contohnya judul dan subjudul beranda, judul blok, label menu dan tombol Tools, tautan dan hak cipta footer, judul dan deskripsi newsletter, serta judul dan isi banner cookie.
- **Beranda langsung terbit:** suntingan di pratinjau Beranda menerbitkan beranda, termasuk perubahan lain di form yang belum disimpan.
- Pratinjau hanya bisa dibuka admin yang masuk, tidak diindeks Google, dan tidak memuat iklan, pixel, atau statistik kunjungan.
- Perbaikan tes: login admin E2E dari dua worker tidak lagi saling menghapus sesi.
- Tanpa migrasi database dan tanpa dependensi baru.

## v1.8.0 (27 Desember 2026)

Kalkulator ketujuh: **Gaji PNS** di `/tools/gaji-pns`.

- **Isinya:** gaji bersih PNS dan CPNS sebulan dari golongan (I/a sampai IV/e), masa kerja, keluarga, dan jabatan, ditambah tunjangan kinerja bila diisi. Rincian menampilkan setiap tunjangan dan potongan, dan halamannya memuat penjelasan, sumber aturan, dan pertanyaan umum.
- **Langsung terbit** saat pembaruan dirilis. Halamannya bisa dibuka saat itu juga; daftar Tools, beranda, dan sitemap menyusul paling lama satu jam.
- **Angka aturan bisa kamu ubah** di admin, Parameter tools: tabel gaji pokok per golongan (PP 5/2024), tunjangan, iuran, dan harga beras. Bila gaji PNS naik, tambah parameter baru dengan tanggal berlakunya.
- **Yang perlu dicek:** harga beras Rp7.242 per kg berasal dari aturan 2015, dan hasilnya belum dicocokkan dengan slip gaji asli.
- Halaman tools lebih ringan: setiap kalkulator hanya mengunduh rumusnya sendiri.
- Database: migrasi `gaji_pns` dan `gaji_pns_isi` dijalankan otomatis saat build Vercel; tidak ada SQL yang perlu dijalankan manual. Tanpa dependensi baru.

## v1.7.0 (27 Desember 2026)

Panel **Iklan & Ads** di admin, seperti contoh yang kamu kirim: satu halaman untuk pixel dan tag, kode khusus, event konversi, verifikasi domain, persetujuan cookie, Google AdSense, banner sponsor, dan Laporan.

- **Tampilan panel:** menu bagian di kiri dengan ikon, kartu penjelasan di atas setiap bagian, tombol **Laporan** di kanan atas, dan bar simpan di bawah ("Tersimpan 12.16 · sudah tampil di situs"). Bisa dibuka lewat `/admin/iklan` atau menu Tampilan, Iklan & Ads.
- **Status:** saklar utama **Aktifkan iklan & pelacakan di situs** untuk menghentikan sementara semuanya tanpa menghapus pengaturan, plus ringkasan apa saja yang aktif.
- **Pixel dan tag cukup dengan ID:** Google Analytics 4, Google Tag Manager, Google Ads, Meta Pixel (Facebook dan Instagram), TikTok Pixel, Pinterest, LinkedIn, X, Snapchat, Microsoft Clarity, dan Microsoft Advertising. Kode pemasangnya ditulis situs. Semuanya baru dimuat setelah pembaca memilih **Izinkan semua**, dan disebut di banner cookie.
- **Event konversi:** daftar newsletter, kirim form kontak, pakai kalkulator, dan klik banner sponsor dikirim ke layanan yang terpasang (nama event bisa diubah; kosong memakai nama bawaan) dan dihitung di Laporan.
- **Kode khusus:** pengganti Kode sematan. Kode lamamu dipindahkan otomatis.
- **Verifikasi domain:** Google, Bing, Meta, Pinterest, dan Yandex. Boleh tempel seluruh tag `<meta>`. Kode Google dan Bing dari Pengaturan SEO dipindahkan otomatis. Tag `google-adsense-account` dipasang otomatis dari ID penerbit AdSense.
- **Persetujuan cookie:** judul dan isi banner bisa kamu tulis sendiri, dengan pratinjau.
- **Banner sponsor:** gambar dan tautan dari sponsor langsung di posisi slot iklan (artikel, rubrik, tools, beranda), dengan tanggal mulai dan selesai. Selama tayang, banner menggantikan AdSense di posisi itu dan tidak menunggu persetujuan cookie.
- **Laporan:** tayangan, klik, dan rasio klik banner sponsor, jumlah event konversi per hari dan per peristiwa, perbandingan dengan periode sebelumnya (7, 30, atau 90 hari), dan tautan ke dasbor tiap layanan. Dihitung situs sendiri tanpa cookie dan tanpa IP.
- Database: migrasi `iklan_ads` dijalankan otomatis saat build Vercel; tidak ada SQL yang perlu dijalankan manual. Tanpa dependensi baru.

## v1.6.0 (10 November 2026)

Otomasi artikel: AI mengusulkan topik dan menulis draf lengkap, kamu menyetujui dan mereview, lalu draf terbit sendiri di slot jadwal yang kamu atur dan langsung dikabarkan ke Google. Pembaruan ini juga membawa semua isi v1.5.0 (statistik kunjungan) bila belum terpasang.

- **Usulan topik dari AI:** Claude mengusulkan topik dari pilar, tulisan yang sudah ada, halaman yang paling banyak diklik dari Google, kalkulator, dan musim pencarian. Topik yang mirip tulisan atau usulan lama tidak diusulkan lagi. Kamu tinggal menekan **Setujui** atau **Tolak** di beranda admin, atau menambah topikmu sendiri.
- **Draf lengkap otomatis:** dari topik yang disetujui, AI menulis artikel 900 sampai 1.500 kata. Drafnya berisi judul, deck, Intinya, subjudul, contoh hitung dan tabel, kalkulator tersemat, tautan ke tulisan point. lain, FAQ, sumber resmi, dan isian SEO. **Kartu sampul** bergaya point. dibuat otomatis.
- **Tetap direview:** angka aturan yang harus dicek ditandai **[cek angka]**, dan setiap draf membawa daftar "Yang perlu dicek". Draf baru masuk antrean setelah checklist review dicentang dan semua [cek angka] dihapus.
- **Terbit sendiri di slot jadwal:** pilih hari dan jam terbit (06.00, 09.00, 12.00, 15.00, 18.00, atau 21.00 WIB). Draf yang sudah kamu review mengisi slot kosong berikutnya, terbit di jam itu, lalu otomatis dikabarkan ke Google dan IndexNow. Draf bisa dikeluarkan lagi dari antrean.
- **Kartu Otomasi artikel di beranda admin:** usulan yang menunggu, draf yang menunggu review, dan antrean terbit, dengan tombol Minta usulan baru, Tulis 1 draf sekarang, dan Antre sekarang.
- **Pengaturan, Otomasi artikel:** saklar (mati sampai kamu nyalakan), draf per hari (0 sampai 5), jumlah usulan, pilar, penulis, arahan untuk AI, dan slot jadwal.
- **Jadwal otomatis server lebih sering:** antrean terbit berjalan enam kali sehari di jam slot, dan penulisan draf lima kali sehari, masih dalam paket gratis Vercel.
- **Biaya:** memakai anggaran bulanan Asisten AI yang sudah ada. Satu draf kira-kira US$0,05 sampai 0,15 dengan harga Sonnet bawaan.
- **Perbaikan deploy:** perintah pasang kini menjadikan commit pembaruan milikmu sebelum push, karena Vercel gratis menolak deploy commit yang ditulis orang lain (lihat runbook rilis, Pemecahan masalah).
- Database: migrasi `otomasi_artikel` menambah koleksi Usulan topik dan global Otomasi artikel. Tanpa dependensi baru.

## v1.5.0 (10 November 2026)

Statistik kunjungan di beranda admin: berapa pembaca, dari negara dan kota mana, datang dari mana, dan membaca halaman apa. Dicatat point. sendiri, tanpa cookie dan tanpa menyimpan alamat IP.

- **Empat kartu ringkas:** Hari ini, 7 hari, 30 hari, dan Total. Setiap kartu memuat kunjungan, tayangan, dan perubahan dibanding periode sebelumnya. Hari ini dibandingkan dengan kemarin sampai jam yang sama, jadi pagi hari tidak selalu tampak turun.
- **Kalender untuk menarik data:** pilih Hari ini, 7 hari, 30 hari, atau Semua, atau isi tanggal Dari dan Sampai sendiri (paling panjang 400 hari). **Unduh CSV** mengunduh rentang yang sedang dilihat, siap dibuka di Excel atau Google Sheets.
- **Grafik:** batang kunjungan dan garis tayangan, per jam untuk satu hari, per hari sampai 3 bulan, dan per bulan untuk rentang lebih panjang. Arahkan kursor ke batang untuk melihat angkanya.
- **Sedang online:** jumlah pembaca dalam 5 menit terakhir dan halaman yang sedang mereka baca.
- **Rincian (10 teratas):**
  - halaman paling banyak dibuka dan halaman masuk (halaman pertama saat tiba), dengan judul tulisannya;
  - sumber kunjungan: mesin pencari, media sosial, asisten AI (ChatGPT, Gemini, Perplexity, Copilot, Claude), situs lain, langsung, dan kampanye `utm_source`. Kunjungan dari aplikasi Google dan Google Discover di Android juga dikenali;
  - nama sumbernya (Google, Facebook, Instagram, ChatGPT, dan seterusnya) dan situs perujuk;
  - negara (dengan bendera) dan kota;
  - perangkat (HP, tablet, desktop) dan peramban.
- **Angka bersih:** bot dan perambah mesin pencari, pratinjau tautan (WhatsApp, Facebook), alat otomatis, dan kunjunganmu sendiri saat sedang masuk admin tidak dihitung.
- **Privasi:** tanpa cookie, alamat IP tidak disimpan, dan kode pembaca berganti setiap hari, jadi pembaca tidak bisa dilacak antarhari. Peramban dengan Global Privacy Control atau Do Not Track tidak dicatat. Rincian disimpan 13 bulan, total per hari selamanya. Teks tambahan untuk Kebijakan Privasi ada di runbook rilis, bagian N2.
- **Saklar baru di Pengaturan, Fitur: Statistik kunjungan** (menyala). Setiap halaman yang dibuka memakai satu pemanggilan fungsi Vercel, jadi matikan bila kuota Vercel Hobby bulan itu hampir habis (runbook rilis, bagian N3).
- Hanya admin yang melihat statistik dan bisa mengunduh CSV. Halaman publik tidak bertambah berkas JavaScript.
- Database: migrasi `kunjungan` menambah tabel `kunjungan` dan `kunjungan_harian` serta kolom saklar di Fitur. Tanpa dependensi baru.

## v1.4.0 (10 November 2026)

Tampilan seperti media: kartu bergambar, beranda bergaya portal, header dan footer lengkap. Ada juga perbaikan untuk artikel THR yang gagal diterbitkan.

- **Kartu artikel bergambar:** setiap kartu kini menampilkan gambar utama, pilar dan jenis tulisan, judul, Intinya, tanggal terbit, dan penulis. Artikel tanpa gambar memakai panel warna pilar dengan cincin dari logo, jadi daftar tetap rapi.
- **Beranda bergaya portal:**
  - kop "Intinya dulu." lebih ringkas, jadi berita utama langsung terlihat;
  - "Pilihan redaksi" tampil sebagai berita utama bergambar besar dengan dua berita di sampingnya;
  - "Tulisan terbaru" dan "Paling dicari" berupa daftar bergambar kecil dan bertanggal. Paling dicari diberi nomor peringkat;
  - blok baru **Strip kalkulator**: pita krem berisi kartu setiap kalkulator yang sudah terbit;
  - blok baru **Baris rubrik**: satu baris per pilar berisi tulisan terbarunya, dengan tautan "Semua tulisan".

  Blok baru ini dipasang otomatis di beranda saat deploy, selama beranda tidak punya perubahan yang belum diterbitkan. Urutannya tetap bisa diatur di Tampilan, Beranda.
- **Header:** baris atas berisi tanggal hari ini dan **Topik hangat**, yaitu subkategori dari tulisan terbaru yang berganti sendiri. Pilar yang belum punya tulisan terbit (sekarang Tekno dan Sehat) disembunyikan dari menu sampai ada isinya.
- **Footer lengkap:** logo, tagline, kolom Jelajahi, kolom Tentang, dan kolom Ikuti. Kolom Ikuti muncul setelah akun sosial diisi di Tampilan, Footer.
- **Artikel:** tanggal terbit kini tampil di bawah judul. Tanggal diperbarui hanya muncul bila berbeda.
- **Halaman Redaksi (draf):** kerangka kotak redaksi berisi penanggung jawab, pemimpin redaksi, penulis, alamat, email, badan hukum, serta koreksi dan hak jawab. Isi bagian dalam kurung siku, terbitkan, lalu tambahkan tautannya di Tampilan, Footer.
- **Perbaikan artikel THR:** tabel PPh 21 di draf THR punya kolom tanpa judul, jadi drafnya gagal diterbitkan ("Isian ini wajib diisi"). Draf yang sudah masuk diperbaiki otomatis saat deploy, dan impor berikutnya menolak tabel dengan sel kosong.
- **Penjelasan kalkulator:** impor ulang kini mengenali penjelasan yang sudah terbaru, bukan menganggapnya "sudah kamu sunting".
- Database: migrasi `beranda_portal` menambah tabel kedua blok baru, lalu memasang tata letak beranda, membuat draf Redaksi, dan memperbaiki draf THR. Tanpa dependensi baru.

## v1.3.1 (10 November 2026)

Pembaruan keamanan. Pasang secepatnya, juga bila v1.3.0 belum sempat di-push (zip ini sudah berisi v1.3.0).

- **Next.js 16.3.8 ke 16.4.5.** Menutup tiga celah Oktober 2026 (dua kritis, salah satunya eksekusi kode lewat optimasi gambar SVG, dan satu yang bisa membuat server sibuk lewat Server Actions, yang dipakai halaman admin) dan tujuh celah sedang November 2026. Celah `use cache` tidak mengenai point. karena fitur itu tidak dipakai, tetapi ikut tertutup.
- **sharp 0.35.4 ke 0.35.5.** Pustaka gambar yang dipakai Payload saat mengunggah gambar di admin; versi lama membawa celah di pembaca SVG.
- **Push lebih dari 1 MiB:** zip kini membawa pengaturan git yang mencegah galat `RPC failed; HTTP 400` saat push. Pemecahannya juga dicatat di runbook rilis.
- Tidak ada perubahan tampilan, isi, atau database.

Sisa peringatan `npm audit` sebagian besar ada di alat tes (Vitest, Lighthouse CI) yang tidak ikut ke Vercel. Sisanya pustaka bawaan Payload yang belum punya versi perbaikan lewat Payload: DOMPurify yang hanya berjalan di editor kode admin (Monaco), dan happy-dom di pengubah HTML ke Lexical yang tidak dipakai point. Jangan menjalankan `npm audit fix --force`: perintah itu menurunkan editor teks Payload ke versi 0.1.9 yang tidak cocok dan merusak admin.

## v1.3.0 (10 November 2026)

Paket konten awal supaya situs tidak sepi: 12 artikel lengkap dan penjelasan yang lebih panjang untuk keenam kalkulator, masuk lewat satu tombol di beranda admin.

- **Tombol Impor paket konten** di beranda admin (hanya admin). Sekali klik, 12 artikel masuk sebagai **draf**, lengkap dengan kartu sampul, Intinya, isi dengan contoh hitung dan tabel, FAQ, sumber resmi, isian SEO yang sudah hijau di panel SEO, kalkulator tersemat, dan tautan antarartikel. Kartu ini menunjukkan berapa artikel sudah masuk dan terbit, lalu hilang sendiri setelah semuanya terbit.
- **12 artikel paket:**
  - Uang & Karier: cara menghitung gaji bersih, PPh 21 TER, PTKP 2026, potongan BPJS di slip gaji, THR Lebaran 2027, upah lembur, lapor SPT Tahunan di Coretax, dan cicilan KPR;
  - Belajar: cara menghitung IPK, SNBP 2027, UTBK-SNBT 2027, dan KIP Kuliah.
- **Subkategori baru** dibuat bila belum ada: Gaji & Pajak, BPJS, Hak Pekerja, KPR & Kredit, Kuliah, Masuk PTN, dan Beasiswa.
- **Kartu sampul bergaya point.:** warna pilar, cincin dari logo, label pilar, dan kata kunci besar. Dipotong otomatis dengan rapi untuk 16:9, 4:3, dan kotak.
- **Penjelasan kalkulator lebih lengkap** (sekitar 600 kata per tools): cara memakai, contoh, kesalahan yang sering terjadi, dan sumber. Hanya kalkulator yang masih draf dan belum kamu sunting yang diperbarui; yang sudah terbit atau sudah kamu ubah tidak disentuh.
- **Blok Pilihan redaksi di beranda** ditambahkan setelah hero bila beranda belum punya blok itu. Kartunya baru tampil setelah artikel pilihannya terbit.
- **Tetap wajib review:** setiap artikel paket ditandai draf AI, jadi tiga centang Review sebelum terbit harus diisi dulu. Draf tidak dikabarkan ke Google sampai kamu menerbitkannya.
- **Aman diklik ulang:** artikel yang sudah ada (draf atau terbit) tidak ditimpa dan sampul tidak diunggah dua kali.
- Tanpa perubahan database dan tanpa dependensi baru.

## v1.2.1 (9 November 2026)

Menu kiri admin: ikon setiap bagian tetap terlihat saat grupnya dilipat.

- **Grup berikon:** Konten, Pembaca, Tools, SEO, Pengaturan, dan Tampilan kini berupa baris dengan ikon, nama, dan panah. Saat grup dilipat, ikonnya tetap ada, jadi menu yang ringkas tetap mudah dikenali.
- **Isi grup menjorok** dengan garis pandu, jadi jelas menu mana milik grup mana.
- **Penanda halaman aktif:** grup yang dilipat tetapi berisi halaman yang sedang kamu buka ditandai garis biru.
- **Pesan baru tetap terlihat:** angka pesan baru pindah ke baris Pembaca saat grup itu dilipat.

## v1.2.0 (9 November 2026)

Admin yang lebih profesional mengikuti gambar referensi kamu, plus fitur yang biasanya dipasang lewat plugin WordPress.

- **Tampilan admin bermerek:** logo point. di halaman masuk dan menu kiri, huruf Archivo, menu kiri gelap dengan ikon, bidang krem dengan kartu putih, dan tombol utama biru. Tema gelap tetap jalan.
- **Beranda admin baru** (`/admin`):
  - empat kartu angka: klik dan impresi Google dibanding periode sebelumnya, artikel terbit, terindeks;
  - kalender konten per pilar untuk pekan lalu, pekan ini, pekan depan, dan draf;
  - grafik klik per pekan dan donat status indeks;
  - tabel terbit terbaru, kesehatan situs, dan anggaran AI;
  - daftar Perlu perhatian, yang setiap barisnya membuka daftar yang tepat.

  Editor hanya melihat bagian konten.
- **Dashboard SEO:** gaya kartu yang sama, pilihan periode 7, 28, atau 90 hari, dan setiap angka dibanding periode sebelumnya.
- **Menu Fitur (pengganti plugin):** saklar Form kontak, Newsletter, Tombol bagikan, Daftar isi, dan Waktu baca, plus ringkasan Iklan, Asisten AI, Mesin Indexing, dan Kode sematan. Plugin yang diunggah tidak didukung: fitur baru datang lewat zip pembaruan seperti ini.
- **Kode sematan:** tempat menempel kode Google Analytics, Meta Pixel, widget chat, dan sejenisnya. Kode jenis "Butuh persetujuan" baru jalan setelah pembaca memilih Izinkan semua, banner cookie ikut menyebut layanannya, dan cookie-nya dihapus saat persetujuan ditarik. Hanya admin yang bisa mengisi.
- **Form kontak:** blok "Form kontak" untuk halaman Kontak. Pesan masuk ke menu Pembaca, Pesan masuk (tanpa email), dengan anti-spam dan batas 5 kiriman per jam per pengirim. Pesan dihapus otomatis setelah 12 bulan.
- **Newsletter tersimpan:**
  - form email dengan persetujuan di beranda, dan opsional di akhir artikel;
  - pelanggan disimpan di Supabase (menu Pembaca, Pelanggan newsletter) dengan tombol Unduh CSV;
  - halaman berhenti langganan di `/newsletter/berhenti`;
  - pilihan lama "tautan ke form penyedia" tetap ada.
- **Tombol bagikan** di akhir artikel: WhatsApp, Telegram, X, Facebook, dan Salin tautan, tanpa skrip pihak ketiga.
- **Data lama aman:** migrasi `ruang_redaksi` hanya menambah tabel. Bila newsletter sudah memakai URL form penyedia, caranya tetap penyedia, dan saklar newsletter lama dipindah ke menu Fitur.
- **Kebijakan Privasi:** draf di dokumen "Draf halaman wajib" sudah diperbarui untuk form kontak, newsletter, pencegahan spam, dan kode pihak ketiga. Baca ulang lalu salin ke admin sebelum menyalakan fitur-fitur ini.

## v1.1.0 (9 November 2026)

Tanpa Docker, logo baru, dan dokumen disesuaikan dengan keputusan pemilik: Vercel gratis, npm, kiriman zip.

- **Tanpa Docker:** `docker-compose.yml`, `Dockerfile`, dan folder `docker/` dihapus. Proyek hanya memakai Next.js, Vercel, dan Supabase. Pratinjau di komputer (`npm run dev`) memakai proyek Supabase kedua (`point-lat-pratinjau`), bukan Postgres di Docker; langkah sekali jalannya ada di runbook rilis C6. Tes di GitHub memakai Postgres bawaan server GitHub (`scripts/ci-postgres.sh`).
- **Logo baru:** logo POINT. dari file kamu dipasang di header (tinggi 32 px), footer, dan favicon, digambar ulang sebagai SVG supaya tajam dan tanpa unduhan tambahan. Warna biru merek `#2F6BFF` hanya untuk logo.
- **Dokumen:** spesifikasi, 12 rencana, runbook rilis dan pemulihan, README, dan CLAUDE.md memakai Vercel paket gratis (Hobby), perintah npm, alur zip + perintah terminal, dan tanpa Docker. Spesifikasi menambah aturan pemakaian logo, peta semua skill per tahap, alur pembaruan, dan saran trafik.
- **Jadwal 10 menit tanpa Vercel Pro (opsional):** runbook rilis H5 memasang Supabase Cron yang memanggil `/api/jobs/run` setiap 10 menit, jadi artikel terjadwal terbit tepat waktu walau Vercel Hobby hanya menjalankan cron sekali sehari.
- **`.env.example`:** `DATABASE_URL` dan `DATABASE_CA` kini contoh Supabase (Transaction pooler), bukan Postgres lokal.

## v1.0.0 (7 November 2026)

Versi pertama yang dirilis ke Vercel.

- **Isi situs dan admin:** CMS Payload berbahasa Indonesia; artikel, pilar, subkategori, glosarium, video, penulis, dan halaman statis; beranda yang diatur dari CMS; enam kalkulator; SEO (metadata, JSON-LD, sitemap, news sitemap, robots, feed); Mesin Indexing (Search Console, IndexNow, cek status indeks); Dashboard SEO; Asisten AI (Claude) dengan batas anggaran; iklan AdSense dengan persetujuan cookie; paginasi rubrik dan penulis; gambar dan video lewat Cloudinary.
- **Rilis dan keamanan:** migrasi database, penjaga lingkungan deploy, syarat password admin, header keamanan, backup mingguan terenkripsi, CI GitHub Actions (tes unit, integrasi, E2E, axe, Lighthouse), runbook rilis dan pemulihan.
- **Lingkungan:** Node 26 dan npm 11 (pindah dari pnpm, versi paket sama persis), Next.js 16.3.8, Payload 3.92.1, Supabase region Singapura, Vercel Hobby dengan cron sekali sehari sekitar 06.00 WIB.

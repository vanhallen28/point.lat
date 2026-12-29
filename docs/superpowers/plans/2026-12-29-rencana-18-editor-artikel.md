# Rencana 18: Editor isi artikel bergaya Aliya Syifaa (v1.12.0)

Spesifikasi §31. Permintaan pemilik 29 Desember 2026, dengan tangkapan layar editor artikel aliyasyifaa.com/admin: "saya ingin editor sama persis dengan yang di cms aliya syifaa", lalu "jangan sampe ada pengaruh ke artikel yang sudah dibuat atau terbit, hanya tampilan dan preview nya saja lebih dimaksimalkan seperti aliyasyifaa, fungsi didalam artikel bisa masukan gambar tetap dipertahankan".

## Keputusan desain

- **Rujukan dari tangkapan layar.** Repo Aliya Syifaa tidak ada di daftar repo yang bisa dibuka sesi, dan admin-nya mengalihkan ke halaman masuk (pemilik tidak masuk lewat Chrome). Yang ditiru: kartu editor, toolbar satu baris dengan kelompok bergaris pemisah, Tautan internal dan Gambar bertulisan, baris kedua Tulis/Pratinjau/Berdampingan dan tombol bantuan.
- **Lexical tetap, markdown tidak menjadi format simpanan.** Editor Aliya menulis markdown di textarea. Mengganti penyimpanan point. ke markdown berarti migrasi isi semua artikel, merusak blok (Gambar, Kalkulator, Tabel, Video), dan menyentuh artikel terbit, yang dilarang pemilik. Jadi hanya tampilan yang berubah: toolbar dan pratinjau sebagai plugin Lexical, pintasan markdown Lexical (`##`, `-`, `**`) dijelaskan di Panduan menulis.
- **Satu fitur Lexical, dua plugin.** `EditorArtikelFeature` memasang toolbar (`aboveContainer`) dan pratinjau (`belowContainer`). Keduanya berbagi mode tampilan lewat toko kecil per editor (`useSyncExternalStore`), dan toolbar menandai `.rich-text-lexical__wrap` dengan `data-editor-artikel` dan `data-tampilan` supaya CSS mengatur kartu dan dua kolom.
- **Toolbar tetap Payload dilepas**, karena toolbar baru menggantikan fungsinya dan dua toolbar membingungkan. Toolbar melayang saat teks dipilih tetap.
- **Ikon kartu Aliya menjadi Kartu kalkulator** (`embedTool`, kartu layanan di Aliya). Tabel perbandingan dan Video ditambahkan supaya semua blok point. bisa dicapai dari toolbar.
- **Tautan memakai jendela Payload.** `TOGGLE_LINK_WITH_MODAL_COMMAND` tidak diekspor `@payloadcms/richtext-lexical/client`, jadi tombol Tautan memanggil `onSelect` item toolbar `link` dari `editorConfig.features`. Tautan internal memakai dialog sendiri dan `TOGGLE_LINK_COMMAND` dengan field tautan internal Payload.
- **Pratinjau memakai komponen situs** (`IsiArtikel`, `KotakIntinya`, `propsGambar`, `Keterangan`) yang aman di klien, dengan token situs. Relasi yang masih ID dimuat lewat REST: media, kalkulator, video, dan tujuan tautan internal.
- Tanpa dependensi baru; ikon toolbar path Lucide yang disalin.

## Temuan saat eksekusi

- `aria-placeholder` editor selalu teks bawaan Payload walau `admin.placeholder` diisi; placeholder yang terlihat benar, jadi tes memeriksa teks yang terlihat.
- Kalkulator tidak punya field `judul` (namanya `nama`); kueri REST dengan `judul` dijawab 400.
- Teks terlihat "1." di tombol Daftar bernomor gagal axe `label-content-name-mismatch` walau `aria-hidden`; diganti ikon.
- Pratinjau semula menampilkan tautan internal sebagai teks biasa karena tujuan tautan masih ID; `hrefDokumen` butuh dokumen dengan slug, jadi tujuan tautan ikut dimuat.
- Di E2E, Shift+Home lalu End tidak selalu melepas pilihan teks, sehingga Enter mengganti paragraf terpilih; panah kanan dipakai. Klik ke bidang tulis setelah tautan dipasang bisa tertutup jendela tautan Payload dan kontrol dokumen yang lengket; kursor digerakkan lewat keyboard.
- Payload tidak punya pintasan Ctrl+K untuk tautan; Panduan menulis hanya menyebut Ctrl/Cmd B dan I.
- Di kolom Berdampingan judul H1 situs (ukuran mengikuti lebar layar) terlalu besar; diperkecil khusus di kolom itu.

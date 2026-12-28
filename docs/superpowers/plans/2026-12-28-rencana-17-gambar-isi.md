# Rencana 17: Gambar di isi artikel (v1.11.0)

Spesifikasi §30. Permintaan pemilik 28 Desember 2026: "sekarang di dalam artikel editor tambahkan editor gambar di dalam artikel, jadi jika di sebuah artikel ada kebutuhan penambahan gambar di dalam artikel nya sediakan itu". Pilihan pemilik (AskUserQuestion): tombol Gambar di toolbar, keterangan per artikel, potong dan putar manual, atur lebar, gambar di kiri/kanan teks.

## Keputusan desain

- **Blok Lexical sendiri, bukan field tambahan di node upload.** Field per node upload Payload dibuka di laci terpisah yang tidak tahu media mana yang dipilih, jadi editor potong tidak bisa membaca gambarnya. Blok punya form sendiri, sehingga `EditorGambar` membaca field saudaranya `gambar` dan mengisi `putar` serta `potong` lewat `useField`. Blok tersimpan di JSON Lexical: tanpa tabel dan tanpa migrasi.
- **Node upload lama tetap.** `UploadFeature` bawaan tidak dilepas, karena isi yang sudah memakai node upload akan gagal dibuka editor bila nodenya tidak terdaftar.
- **Potong dan putar tanpa mengubah file.** Keputusan Rencana 2 (potongan dibuat Cloudinary, bukan sharp; `crop: false` di Media) tetap: potongan per pemakaian menjadi transformasi URL. Satu media bisa dipakai utuh di satu artikel dan terpotong di artikel lain. Koordinat disimpan relatif dan diubah ke piksel dari ukuran asli media, supaya tidak bergantung pada aturan nilai relatif Cloudinary.
- **Editor potong ditulis sendiri** (pointer events dan keyboard), tanpa `react-image-crop` (dependensi transitif Payload, tidak boleh dipakai tanpa dicatat di `package.json`, dan dependensi baru butuh persetujuan).
- **Ukuran dan posisi dua field** dengan aturan satu tempat (`lebarGambar`): gambar kiri/kanan paling lebar setengah kolom supaya teks di sampingnya terbaca. Di HP semua penuh.
- **Toolbar tetap** (`FixedToolbarFeature`) hanya di editor isi artikel, dengan tombol bertulisan "Gambar" supaya mudah ditemukan.

## Temuan saat eksekusi

- Field `ukuran` dan `posisi` semula wajib; blok dari Local API tidak mendapat nilai bawaan, jadi simpan ditolak. Keduanya dibuat tidak wajib dengan bawaan Penuh di tengah di renderer.
- Pesan validasi blok Lexical ada di `data.errors` ValidationError, pesan utamanya hanya daftar field.
- Form artikel menyimpan draf otomatis begitu isi berubah, jadi E2E editor menghapus draf buatannya di akhir.
- Tooltip "Remove Block" bawaan Payload tertulis langsung dalam bahasa Inggris di kode Payload, tidak bisa diterjemahkan lewat i18n.
- Pratinjau potret yang diputar memanjangkan form: bingkai pratinjau dibatasi tinggi 26rem.

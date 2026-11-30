# Panduan Pengguna — Penilaian Skripsi & Tesis (S1, S2, Profesi)

Aplikasi: Sistem Informasi Akademik Psikologi, Fakultas Psikologi Universitas Pancasila
Alamat: <https://up-academic-schedule.vercel.app>
Untuk: **Super Admin, Penjadwal, Pemantau** · versi aplikasi November 2026
Panduan dari sisi dosen penguji dan pembimbing ada di [03-penilaian-dosen.md](03-penilaian-dosen.md).

---

## Daftar Isi

1. [Gambaran alur](#1-gambaran-alur)
2. [Istilah per prodi](#2-istilah-per-prodi)
3. [Siapa melakukan apa](#3-siapa-melakukan-apa)
4. [Persiapan: Pengaturan Penilaian](#4-persiapan-pengaturan-penilaian)
5. [Persiapan: Data Mahasiswa](#5-persiapan-data-mahasiswa)
6. [Menjadwalkan prasidang dan sidang](#6-menjadwalkan-prasidang-dan-sidang)
7. [Akun Penguji Eksternal](#7-akun-penguji-eksternal)
8. [Memantau penilaian: menu Penilaian](#8-memantau-penilaian-menu-penilaian)
9. [Halaman rincian dan tugas Super Admin](#9-halaman-rincian-dan-tugas-super-admin)
10. [Cara nilai dihitung](#10-cara-nilai-dihitung)
11. [Email otomatis](#11-email-otomatis)
12. [Pertanyaan dan masalah umum](#12-pertanyaan-dan-masalah-umum)

---

## 1. Gambaran alur

Alurnya sama untuk ketiga prodi:

| Tahap | Siapa | Hasil |
|---|---|---|
| 1. Prasidang / Seminar Proposal dijadwalkan | Penjadwal | Jadwal dengan Dosen Pembimbing Pendamping dan Dosen Pembahas |
| 2. Berita acara diisi | Dosen Pembimbing Pendamping, mulai hari prasidang | Hasil: layak / layak dengan revisi / tidak layak. Email catatan ke mahasiswa |
| 3. Sidang / Sidang Tesis dijadwalkan | Penjadwal | Hanya bisa bila hasil prasidang layak dan Dosen Pembimbing lengkap |
| 4. Nilai sidang divalidasi | Ketua Sidang, Anggota Penguji I, Anggota Penguji II, mulai hari sidang | Nilai Sidang = rata-rata tiga penguji |
| 5. Sidang dikunci | Ketua Sidang (atau Super Admin atas nama Ketua) | Yudisium. Email revisi dan berita acara terkirim |
| 6. Nilai Bimbingan divalidasi | Dosen Pembimbing I dan II, dalam periode yang diatur | Nilai Bimbingan = rata-rata dua pembimbing |
| 7. Nilai Akhir | Otomatis | (Nilai Bimbingan + Nilai Sidang) ÷ 2, IPK setelah sidang, predikat |

## 2. Istilah per prodi

S2 Psikologi dan Profesi Psikologi memakai istilah yang sama.

| S1 Psikologi | S2 Psikologi / Profesi Psikologi |
|---|---|
| Jadwal Prasidang & Sidang | Jadwal Seminar Proposal & Tesis |
| Prasidang | Seminar Proposal |
| Sidang | Sidang Tesis |
| Skripsi | Tesis |
| Hasil Prasidang | Hasil Seminar Proposal |
| Nilai Sidang | Nilai Tesis |

Di panduan ini, "prasidang" juga berarti seminar proposal, dan "sidang" juga berarti sidang tesis.

![Jadwal Seminar Proposal & Tesis S2](img/nilai-s2-jadwal.png)
*Gambar 0. Menu S2 memakai istilah Seminar Proposal dan Tesis. Gambar lain di panduan ini diambil dari S1.*

> **Catatan S2/Profesi:** aspek, ketentuan umum, dan pertanyaan berita acara S2 dan Profesi disalin dari S1. Teksnya masih menyebut "skripsi" sampai Super Admin mengubahnya di Pengaturan Penilaian prodi itu (Bagian 4).

## 3. Siapa melakukan apa

| Tugas | Super Admin | Penjadwal | Pemantau |
|---|---|---|---|
| Pengaturan Penilaian | ✓ | – | – |
| Data Mahasiswa (pembimbing, SKS, keputusan prasidang) | ✓ | lihat | lihat |
| Menjadwalkan prasidang dan sidang | ✓ | ✓ | – |
| Akun Penguji Eksternal: lihat, Link jadwal, Buat password baru | ✓ | ✓ | – |
| Akun Penguji Eksternal: Perpanjang, tambah dosen eksternal | ✓ | – | – |
| Rekap Penilaian dan halaman rincian | ✓ | lihat | lihat |
| Unduh Excel/PDF rekap, berita acara, form revisi | ✓ | ✓ | ✓ |
| Input nilai, ubah nilai, kunci atas nama Ketua, ubah yudisium | ✓ | – | – |
| Kirim ulang email | ✓ | – | – |
| Membuat akun Dosen | ✓ (halaman Pengguna) | – | – |

Dosen mengisi nilai dengan akun Dosen masing-masing. Super Admin membuat akun itu di **Pengguna**: isi Username dan Kata sandi awal, pilih Peran **Dosen**, lalu pilih nama dosennya. Penguji eksternal memakai akun harian yang dibuat otomatis (Bagian 7).

## 4. Persiapan: Pengaturan Penilaian

Buka **Data Master → Pengaturan → Penilaian** (hanya Super Admin). Setiap prodi memiliki aturan sendiri.

![Pengaturan Penilaian S1](img/nilai-pengaturan.png)
*Gambar 1. Pengaturan Penilaian S1.*

Setiap kartu disimpan sendiri-sendiri dengan tombol **Simpan**. Kesalahan isian tampil merah di kartu itu, dan Simpan tidak bisa ditekan sampai diperbaiki. **Kembalikan ke bawaan** hanya mengisi ulang formulir; tekan **Simpan** untuk menyimpannya.

| Kartu | Isi | Bawaan | Aturan |
|---|---|---|---|
| **Aspek bimbingan** | Aspek yang dinilai Dosen Pembimbing | Proses Pengerjaan Skripsi 30, Pemahaman Penelitian 30, Kajian Pustaka 20, Sistematika Penulisan 20 | Total bobot harus 100 |
| **Aspek sidang** | Aspek yang dinilai tiga penguji | Permasalahan 20, Kajian Pustaka 15, Metode Penelitian 15, Hasil Penelitian yang Dicapai 15, Sistematika Penulisan 10, Kesimpulan dan Saran 15, Presentasi 10 | Total bobot harus 100 |
| **Pilihan yudisium** | Pilihan Ketua saat mengunci | Lulus Tanpa Revisi, Lulus Dengan Revisi (lulus); Tidak Lulus | Minimal satu lulus dan satu tidak lulus |
| **Tabel Nilai** | Konversi angka → huruf → bobot mutu | A ≥80 (4); A- 76; B+ 72; B 68; B- 64; C+ 60; C 56; D 45; E 0 | Wajib ada baris batas bawah 0 |
| **Predikat yudisium** | Predikat dari IPK akhir | Memuaskan 2,00–2,75; Sangat Memuaskan 2,76–3,50; Dengan Pujian 3,51–4,00 (**Wajib tepat waktu**) | Rentang tidak boleh tumpang tindih |
| **SKS skripsi / SKS tesis** | SKS untuk menghitung IPK akhir | 6 | Bilangan bulat > 0 |
| **Periode pengisian nilai bimbingan** | Tanggal **Mulai** dan **Selesai** pengisian Nilai Bimbingan | – | Selesai tidak boleh sebelum Mulai |
| **Pertanyaan berita acara prasidang** | Pertanyaan untuk Dosen Pembimbing Pendamping, jenis **Ya/Tidak** atau **Uraian** | 3 pertanyaan Ya/Tidak, lalu Uraian "Sistematika Penulisan Proposal" dan "Substansi (isi) Proposal" | Minimal satu pertanyaan |
| **Ketentuan umum sidang** | Baris yang tampil di samping formulir penilaian sidang | 5 baris ketentuan | Tidak boleh ada baris kosong |
| **Tanggal mulai penilaian** | Sidang sebelum tanggal ini dianggap lama: tidak ada email revisi dan berita acara | Hari ini | Tanggal valid |

> **Penting:**
> - Mengubah aturan **tidak** mengubah nilai yang sudah divalidasi. Setiap nilai menyimpan daftar aspeknya sendiri.
> - Mengunci sidang **membekukan** Tabel Nilai, Predikat, dan SKS untuk sidang itu.
> - Jangan mengubah daftar aspek pada hari sidang. Dosen yang formulirnya sudah terbuka akan mendapat pesan *"Daftar aspek penilaian berubah. Muat ulang halaman lalu isi lagi."*

**Templat email** diatur di **Pengaturan → Jadwal Prasidang & Sidang** (S2/Profesi: **Jadwal Seminar Proposal & Tesis**), bagian **Email Revisi Sidang**:

- Subjek dan isi email revisi sidang.
- Subjek dan isi email catatan prasidang.
- **CC Email Kaprodi** dan **CC Email Wakil Dekan I**.

Kode isian yang tersedia: `{nama}`, `{npm}`, `{judul}`, `{tanggal}`, `{yudisium}`, `{semester}`, `{revisi}`, dan `{hasil}` (khusus email prasidang). **Pratinjau** menampilkan contoh email saat Anda mengetik. Klik **Simpan pengaturan** setelah selesai.

## 5. Persiapan: Data Mahasiswa

Buka **Data Master → Mahasiswa** (ubah: hanya Super Admin).

![Data Mahasiswa](img/nilai-data-mahasiswa.png)
*Gambar 2. Data Mahasiswa S1.*

Setiap mahasiswa yang akan sidang memerlukan data berikut:

| Isian | Dipakai untuk |
|---|---|
| **NPM**, **Nama**, **Judul skripsi/tesis**, **Email** | Jadwal dan email revisi |
| **SKS sebelum sidang**, **Bobot sebelum sidang** | IPK sebelum dan setelah sidang. Tanpa keduanya, Nilai Akhir menampilkan *"SKS/Bobot belum diisi"* |
| **Lulus tepat waktu** | Syarat predikat Dengan Pujian |
| **Dosen Pembimbing I** (wajib) | Penilai Nilai Bimbingan; otomatis menjadi Anggota Penguji II di jadwal sidang |
| **Dosen Pembimbing II**, atau centang **Tanpa Dosen Pembimbing II (Nilai Bimbingan = nilai Pembimbing I)** | Penilai Nilai Bimbingan kedua |

Aturan isian:

- Pembimbing I dan II harus berbeda.
- Dosen eksternal tidak bisa menjadi pembimbing.
- Pembimbing tidak bisa diganti setelah ia memvalidasi Nilai Bimbingan.

**Impor Excel**: unduh **Unduh template**. Kolomnya `npm, nama, judul_skripsi, email, sks_sebelum, bobot_sebelum, tepat_waktu, pembimbing_1_kode, pembimbing_2_kode, tanpa_pembimbing_2`. Kolom pembimbing berupa daftar pilihan "Nama (KODE)", dan kolom ya/tidak berupa pilihan ya/tidak. Kolom yang dihapus dari berkas tidak mengubah data yang tersimpan.

**Keputusan Prasidang (Super Admin)**: kolom **Keputusan Prasidang** menampilkan hasil berita acara.

1. Klik **Ubah keputusan** untuk memaksakan hasil **layak** atau **layak dengan revisi**.
   - Gunakan ini bila mahasiswa tidak memiliki prasidang di aplikasi atau perlu dikecualikan.
2. Isi **Alasan** (wajib), lalu klik **Simpan keputusan**.
3. **Hapus keputusan** mengembalikan status ke hasil berita acara.

Keputusan berlaku untuk prasidang terakhir mahasiswa. Prasidang baru akan dinilai ulang dari berita acaranya.

## 6. Menjadwalkan prasidang dan sidang

Buka **Jadwal Prasidang & Sidang** (S2/Profesi: **Jadwal Seminar Proposal & Tesis**). Cara menambah jadwal sama dengan panduan penjadwalan. Bagian ini hanya membahas hal yang berkaitan dengan penilaian.

![Jadwal Sidang](img/nilai-jadwal-sidang.png)
*Gambar 3. Papan Jadwal Sidang S1.*

**Peran dosen pada jadwal**

| Jenis | Isian di formulir | Peran saat penilaian |
|---|---|---|
| Prasidang / Seminar Proposal | **Dosen pembimbing pendamping** | Mengisi berita acara |
| | **Dosen pembahas** | Hadir; tidak mengisi berita acara |
| Sidang / Sidang Tesis | **Ketua sidang** | Ketua Sidang: menilai, lalu mengunci |
| | **Anggota penguji I (penguji eksternal)** | Anggota Penguji I: menilai. Boleh dosen eksternal |
| | **Anggota penguji II (dosen pembimbing)** | Anggota Penguji II: menilai. Terisi otomatis dari Dosen Pembimbing I |

Aturan dosen:

- Dosen eksternal **hanya** boleh menjadi Anggota Penguji I.
- Satu dosen tidak boleh memegang dua peran pada mahasiswa yang sama.

**Syarat sidang**: setelah mahasiswa dipilih, formulir sidang memeriksa syaratnya. Bila tidak terpenuhi, pesan merah tampil dan **Simpan** tidak aktif.

| Pesan | Penyelesaian |
|---|---|
| *Mahasiswa belum memiliki prasidang. Super Admin dapat memberi keputusan di Data Mahasiswa.* | Jadwalkan prasidang, atau Super Admin memberi keputusan (Bagian 5) |
| *Berita acara prasidang belum lengkap.* | Tunggu Dosen Pembimbing Pendamping mengisi berita acara |
| *Hasil prasidang: skripsi tidak layak untuk dilanjutkan.* | Mahasiswa perlu prasidang ulang, atau keputusan Super Admin |
| *Dosen Pembimbing mahasiswa belum lengkap di Data Mahasiswa.* | Lengkapi Pembimbing I dan II (atau centang Tanpa Dosen Pembimbing II) |

**Jadwal yang sudah dinilai terkunci**

- Setelah seorang penguji memvalidasi nilai, pilihan dosen untuk peran itu menjadi tidak aktif dengan keterangan **Sudah dinilai**.
- Setelah ada satu nilai saja, tanggal dan jam sidang tidak bisa diubah.
- Super Admin tetap dapat menghapus jadwal yang sudah dinilai lewat tombol merah **Hapus**:
  1. Simpan dulu berita acaranya lewat tautan di jendela konfirmasi.
  2. Ketik NPM mahasiswa.
  3. Klik **Hapus permanen**.

  Nilai ikut terhapus dan tidak bisa dikembalikan dari aplikasi.

## 7. Akun Penguji Eksternal

Saat sidang disimpan dengan **dosen eksternal** sebagai Anggota Penguji I, aplikasi membuat akun harian untuknya:

- Username berbentuk `eks-<kode>-<ddmmyy>`, misalnya `eks-abc-301126`.
- Jendela **"Akun penguji eksternal dibuat — catat dan serahkan"** menampilkan **Username** dan **Kata sandi** satu kali saja. Klik **Salin**, catat, lalu serahkan langsung kepada penguji.
- Satu akun dipakai untuk semua mahasiswa yang diuji dosen itu pada tanggal tersebut, di prodi mana pun.
- Akun berlaku sampai **sehari setelah sidang**, lalu otomatis tidak bisa dipakai.
- Jika akun gagal dibuat, muncul pesan *"Jadwal tersimpan, tetapi akun penguji eksternal belum dibuat: …"*. Simpan ulang jadwal untuk mencoba lagi.

Bila penguji internal menjadi Anggota Penguji I, ia memakai akun Dosen miliknya sendiri.

Buka **Penilaian → Akun Penguji Eksternal**.

![Akun Penguji Eksternal](img/nilai-akun-eksternal.png)
*Gambar 4. Halaman Akun Penguji Eksternal.*

**Dosen eksternal**

- Daftar dosen eksternal ada di sini, bukan di Data Dosen. Super Admin menambahkannya dengan **Tambah dosen eksternal**.
- **Link jadwal** menyalin tautan jadwal pribadi dosen itu.
- **Reset link** mengganti tautan; tautan lama tidak berlaku lagi.

**Akun per tanggal sidang**: satu kartu per dosen. Klik **Lihat detail** untuk melihat setiap tanggal, username, **Berlaku sampai**, dan **Mahasiswa hari itu**.

- **Buat password baru**: kata sandi lama langsung tidak berlaku, dan kata sandi baru tampil satu kali.
- **Perpanjang** (Super Admin): tambah 1–7 hari dari tanggal Berlaku sampai.

## 8. Memantau penilaian: menu Penilaian

Di bagian Jadwal Prasidang & Sidang, buka menu **Penilaian** pada menu samping atau bilah atas. Setiap rekap memiliki pilihan **Tahun akademik**, kotak **Cari NPM atau nama**, pilihan status, serta tombol **Terapkan** dan **Hapus filter**. Klik judul kolom untuk mengurutkan.

### 8.1 Hasil Prasidang / Hasil Seminar Proposal

![Rekap Hasil Prasidang](img/nilai-rekap-hasil-prasidang.png)
*Gambar 5. Rekap Hasil Prasidang.*

- Kolom: NPM, Nama, **Hasil**, **Sidang** (Ada/—), **Status Email**.
- Hasil berasal dari berita acara. Keputusan Super Admin diberi tanda **Keputusan Super Admin**.
- Filter status: tiga hasil, **Berita acara belum lengkap**, dan **Email gagal**.
- Klik nama mahasiswa untuk membuka berita acaranya.

### 8.2 Nilai Sidang / Nilai Tesis

![Rekap Nilai Sidang](img/nilai-rekap-nilai-sidang.png)
*Gambar 6. Rekap Nilai Sidang.*

Kolom **Status** menunjukkan kemajuan penilaian:

| Status | Arti |
|---|---|
| **Belum dibuka** | Tanggal sidang belum tiba |
| **Menunggu Anggota Penguji I dan Anggota Penguji II** | Anggota yang disebut belum memvalidasi |
| **Menunggu Ketua** | Kedua anggota sudah memvalidasi; Ketua belum menilai atau belum mengunci |
| **Terkunci · {yudisium}** | Selesai |

### 8.3 Nilai Bimbingan

![Rekap Nilai Bimbingan](img/nilai-rekap-nilai-bimbingan.png)
*Gambar 7. Rekap Nilai Bimbingan.*

- Kolom **Batas Pengisian** berisi tanggal Selesai periode, atau **belum dikunci** bila sidang belum dikunci.
- **Unduh Excel** berisi nilai kedua pembimbing per mahasiswa. Nilai yang dimasukkan Super Admin diberi keterangan "(input admin)".

### 8.4 Nilai Akhir

![Rekap Nilai Akhir](img/nilai-rekap-nilai-akhir.png)
*Gambar 8. Rekap Nilai Akhir.*

- Kolom: Nilai Sidang, Nilai Bimbingan, **Nilai Akhir**, Huruf, **Predikat**, Status Email.
- Bila belum lengkap, alasannya tampil, misalnya *"Menunggu Ketua Penguji mengunci hasil sidang"*, *"Menunggu Nilai Bimbingan lengkap"*, *"Yudisium tidak lulus, Nilai Akhir tidak dihitung"*, atau *"SKS/Bobot belum diisi"*.
- **Unduh Excel** berisi rincian lengkap: nilai setiap penguji, yudisium, bobot mutu, IPK sebelum dan setelah, predikat.
- Klik nama mahasiswa untuk membuka halaman Nilai Bimbingan beserta panel **Hasil akhir**.

## 9. Halaman rincian dan tugas Super Admin

Penjadwal dan Pemantau melihat halaman rincian tanpa tombol ubah. Super Admin mendapat tombol tambahan.

### 9.1 Berita Acara Prasidang

![Berita acara prasidang](img/nilai-admin-berita-acara.png)
*Gambar 9. Berita Acara Prasidang, tampilan staf.*

- Berisi data mahasiswa, **Status prasidang mahasiswa**, jawaban Dosen Pembimbing Pendamping, dan **Hasil prasidang**.
- Unduhan: Berita Acara (Excel/PDF) dan Form Revisi (Excel/PDF).
- Berita acara tidak dapat diisi atau diubah staf. Untuk mengubah hasilnya, gunakan **Ubah keputusan** di Data Mahasiswa.
- Super Admin dapat menekan **Kirim ulang email** bila email catatan prasidang gagal.

### 9.2 Nilai Sidang

![Nilai Sidang sedang berjalan](img/nilai-admin-sidang-berjalan.png)
*Gambar 10. Nilai Sidang yang belum dikunci, tampilan Super Admin.*

Halaman ini memperbarui diri otomatis selama sidang belum dikunci. Isinya:

- Data mahasiswa dan **Ketentuan umum**.
- Kartu **Nilai penguji** untuk tiga penguji, dan **Nilai sidang (rata-rata)**.
- Grafik dan **Rincian aspek dan revisi tiap penguji**.

Super Admin dapat melakukan hal berikut kapan saja:

| Tindakan | Langkah |
|---|---|
| **Memasukkan nilai** penguji yang belum menilai | Isi skor setiap aspek di bagian peran itu → **Simpan nilai** → konfirmasi. Nilai tercatat sebagai "(input admin)" |
| **Mengubah nilai** yang sudah divalidasi | Ubah skor atau revisi → **Simpan perubahan** → konfirmasi. Email revisi **tidak** dikirim ulang |
| **Kunci atas nama Ketua** | Setelah ketiga nilai masuk: pilih **Yudisium** → **Kunci atas nama Ketua** → konfirmasi. Email terkirim seperti saat Ketua mengunci |
| **Mengubah yudisium** setelah terkunci | Pilih yudisium baru → **Simpan yudisium**. Email tidak dikirim ulang |

Catatan:

- Aturan selisih maksimal 10 poin antarpenguji tidak berlaku untuk input Super Admin.
- **Unvalidasi** (membuka kembali nilai anggota) hanya dapat dilakukan Ketua Sidang.
- Sidang yang sudah dikunci tidak dapat dibuka kembali. Perbaikan dilakukan dengan mengubah nilai atau yudisium.

![Nilai Sidang terkunci](img/nilai-admin-sidang-terkunci.png)
*Gambar 11. Nilai Sidang yang sudah dikunci.*

Setelah sidang dikunci, bagian **Hasil sidang** menampilkan Yudisium, Nilai Sidang, waktu dikunci, status email, serta tombol:

- **Unduh Berita Acara (Excel)** / **Unduh Berita Acara (PDF)**
- **Unduh Form Revisi (Excel)** / **Unduh Form Revisi (PDF)**

### 9.3 Nilai Bimbingan

![Nilai Bimbingan](img/nilai-admin-bimbingan.png)
*Gambar 12. Nilai Bimbingan, tampilan Super Admin.*

- Satu bagian per Dosen Pembimbing. Bagian Pembimbing II tidak tampil bila mahasiswa tanpa Pembimbing II.
- Super Admin dapat **Masukkan nilai** (→ **Simpan nilai**) atau **Simpan perubahan** kapan saja, termasuk di luar periode pengisian.
- Panel **Hasil akhir** menampilkan Nilai Bimbingan, Nilai Sidang, Nilai Akhir, dan grafik IPK Awal/Akhir. Tombol **Unduh PDF** / **Unduh Excel** menghasilkan Form Penilaian Pembimbingan.

## 10. Cara nilai dihitung

Semua angka dibulatkan ke 2 desimal (setengah ke atas).

| Nilai | Rumus |
|---|---|
| Nilai satu dosen | Σ (skor aspek × bobot ÷ 100) |
| **Nilai Sidang** | Rata-rata nilai Ketua, Anggota I, dan Anggota II. Tampil setelah ketiganya masuk |
| **Nilai Bimbingan** | Rata-rata Pembimbing I dan II. Tanpa Pembimbing II: nilai Pembimbing I |
| **Nilai Akhir** | (Nilai Bimbingan + Nilai Sidang) ÷ 2. Hanya untuk yudisium lulus |
| Huruf dan bobot mutu | Baris Tabel Nilai dengan batas bawah tertinggi yang tidak melebihi nilai |
| IPK sebelum | Bobot sebelum ÷ SKS sebelum |
| **IPK setelah** | (Bobot sebelum + SKS skripsi × bobot mutu) ÷ (SKS sebelum + SKS skripsi) |
| **Predikat** | Baris Predikat yang memuat IPK setelah. Bila baris itu **Wajib tepat waktu** dan mahasiswa tidak tepat waktu, turun ke baris di bawahnya |

Contoh dengan aturan bawaan:

- Nilai Bimbingan 78,50 dan Nilai Sidang 76,50 → Nilai Akhir 77,50 → **A-** (3,67).
- IPK setelah = (404,57 + 6 × 3,67) ÷ (139 + 6) = **2,94** → **Sangat Memuaskan**.

> **Perhatian:** grafik IPK di halaman Nilai Sidang dan Berita Acara Sidang memakai huruf dari **Nilai Sidang**. Rekap Nilai Akhir memakai huruf dari **Nilai Akhir**. Karena itu, angka IPK setelah di dua tempat ini bisa berbeda.

## 11. Email otomatis

| Email | Dikirim saat | Penerima | Isi |
|---|---|---|---|
| Catatan prasidang | Dosen Pembimbing Pendamping mengirim berita acara | Mahasiswa dan Dosen Pembimbing Pendamping, CC Kaprodi dan Wakil Dekan I | Catatan dan form revisi prasidang (PDF) |
| Revisi sidang | Sidang dikunci, bila ada penguji yang mengisi revisi | Mahasiswa dan tiga penguji, CC Kaprodi dan Wakil Dekan I | Daftar revisi dan Form Revisi (PDF). **Tanpa nilai** |
| Berita acara sidang | Sidang dikunci | Tiga penguji saja | Berita Acara Sidang (PDF) |

**Status email** di rekap:

| Status | Arti |
|---|---|
| **Tidak perlu** | Tidak ada revisi atau catatan, atau sidang sebelum Tanggal mulai penilaian |
| **Menunggu** | Sedang dikirim |
| **Terkirim** | Semua alamat berhasil |
| **Sebagian** | Sebagian alamat gagal atau dilewati |
| **Gagal** | Tidak ada alamat yang berhasil |

Untuk status **Gagal** atau **Sebagian**, rekap mencantumkan setiap alamat yang bermasalah beserta alasannya, misalnya *"Email Mahasiswa kosong"*.

1. Perbaiki email di Data Mahasiswa atau Data Dosen.
2. Super Admin menekan **Kirim ulang email**. Email hanya dikirim ke alamat yang belum berhasil.

## 12. Pertanyaan dan masalah umum

| Masalah | Penyelesaian |
|---|---|
| Penguji eksternal lupa kata sandi | Akun Penguji Eksternal → **Buat password baru** |
| Akun penguji eksternal sudah kedaluwarsa, padahal penilaian belum selesai | Super Admin: **Perpanjang**, atau Super Admin memasukkan nilai atas namanya |
| Dosen tidak bisa membuka halaman penilaian | Pastikan dosen punya akun Dosen dan namanya tercantum pada peran yang benar di jadwal |
| Ketua tidak bisa mengunci | Ketiga nilai harus sudah divalidasi. Bila Anggota Penguji I diketik manual (bukan dari data dosen), pilih ulang dosennya di jadwal |
| Nilai Bimbingan tidak bisa diisi dosen | Periksa: sidang sudah dikunci dengan yudisium lulus, dan hari ini berada dalam **Periode pengisian nilai bimbingan** |
| Nilai Akhir "SKS/Bobot belum diisi" | Isi SKS dan Bobot sebelum sidang di Data Mahasiswa |
| Salah nilai setelah sidang dikunci | Super Admin mengubah nilai di halaman Nilai Sidang. Perubahan tercatat di Log Aktivitas |
| Teks S2/Profesi masih menyebut "skripsi" | Ubah aspek, pertanyaan, dan ketentuan di Pengaturan Penilaian prodi itu |

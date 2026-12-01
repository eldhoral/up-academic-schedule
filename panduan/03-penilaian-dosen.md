# Panduan Dosen — Mengisi Penilaian Prasidang, Sidang, dan Bimbingan

Aplikasi: Sistem Informasi Akademik Psikologi, Fakultas Psikologi Universitas Pancasila
Alamat: <https://up-academic-schedule.vercel.app>
Untuk: **Dosen** (akun sendiri) dan **Penguji Eksternal** (akun harian) · S1, S2, dan Profesi · versi aplikasi November 2026

---

## Daftar Isi

1. [Apa yang perlu Anda isi](#1-apa-yang-perlu-anda-isi)
2. [Masuk ke aplikasi](#2-masuk-ke-aplikasi)
3. [Penilaian Saya](#3-penilaian-saya)
4. [Link Jadwal Dosen](#4-link-jadwal-dosen)
5. [Berita Acara Prasidang / Seminar Proposal](#5-berita-acara-prasidang--seminar-proposal)
6. [Nilai Sidang / Nilai Tesis](#6-nilai-sidang--nilai-tesis)
7. [Tugas khusus Ketua Sidang](#7-tugas-khusus-ketua-sidang)
8. [Nilai Bimbingan](#8-nilai-bimbingan)
9. [Mengganti kata sandi](#9-mengganti-kata-sandi)
10. [Pesan yang mungkin Anda temui](#10-pesan-yang-mungkin-anda-temui)

---

## 1. Apa yang perlu Anda isi

Untuk S2 dan Profesi, "prasidang" disebut **seminar proposal**, "sidang" disebut **sidang tesis**, dan "skripsi" disebut **tesis**. Langkahnya sama.

| Peran Anda | Yang diisi | Kapan dibuka | Batas |
|---|---|---|---|
| **Dosen Pembimbing Pendamping** pada prasidang | Berita Acara Prasidang | Mulai hari prasidang | 1 hari setelah prasidang |
| **Dosen Pembahas** pada prasidang | Tidak mengisi apa pun | – | – |
| **Ketua Sidang** | Nilai sidang, lalu mengunci sidang dengan yudisium | Mulai hari sidang | – |
| **Anggota Penguji I** (penguji eksternal) | Nilai sidang | Mulai hari sidang | Akun eksternal berlaku sampai sehari setelah sidang |
| **Anggota Penguji II** (dosen pembimbing) | Nilai sidang | Mulai hari sidang | – |
| **Dosen Pembimbing I / II** | Nilai Bimbingan | Setelah sidang dikunci dengan yudisium lulus, dalam periode yang ditetapkan fakultas | Tanggal selesai periode |

**Penting:** nilai yang sudah **divalidasi** tidak bisa Anda ubah sendiri. Periksa kembali sebelum menekan Validasi. Bila ada kesalahan, hubungi admin akademik.

## 2. Masuk ke aplikasi

![Halaman Masuk](img/dosen-masuk.png)
*Gambar 1. Halaman Masuk.*

1. Buka <https://up-academic-schedule.vercel.app>.
2. Isi **Email atau username** dan **Kata Sandi**. Klik **Tampilkan** untuk melihat kata sandi yang diketik.
3. Klik **Masuk**. Anda langsung diarahkan ke halaman **Penilaian Saya**.

**Akun Dosen**

- Dibuat oleh Super Admin. Anda menerima username dan kata sandi awal langsung dari admin.
- Ganti kata sandi awal saat pertama kali masuk (Bagian 9).

**Akun Penguji Eksternal**

- Username berbentuk `eks-<kode>-<tanggal>`, misalnya `eks-abc-301126`. Ketik username apa adanya, tanpa "@".
- Kata sandi diserahkan staf prodi pada hari sidang.
- Satu akun berlaku untuk semua mahasiswa yang Anda uji pada tanggal itu, sampai **sehari setelah sidang**.
- Lupa kata sandi? Minta staf prodi membuat kata sandi baru.

**Hal yang perlu diketahui**

- Setelah lima kali gagal masuk, proses masuk ditunda **15 menit**.
- Satu akun hanya bisa dipakai di satu perangkat pada saat yang sama. Bila muncul *"Akun ini sedang dipakai di perangkat lain…"*, klik **Keluar** di perangkat lain itu dulu.
- Sesi berakhir sendiri setelah beberapa waktu tanpa aktivitas. Masuk kembali bila diminta.
- **Lupa kata sandi?** Ketik email atau username Anda. Tautan atur ulang dikirim ke email akun. Untuk akun Dosen, email akun adalah email Anda di Data Dosen. Email kosong? Minta staf prodi mengisinya di Data Dosen, atau minta Super Admin mengatur ulang kata sandi.

## 3. Penilaian Saya

Penilaian Saya adalah halaman utama dosen. Halaman ini memuat semua tugas penilaian Anda dari semua tahun, diurutkan dari tanggal terbaru.

![Penilaian Saya](img/dosen-penilaian-saya.png)
*Gambar 2. Penilaian Saya: satu sidang sebagai Ketua Sidang, status Belum dinilai.*

Setiap baris berisi tanggal, NPM dan nama mahasiswa, jenis, peran Anda, judul, serta status. Klik baris untuk membuka formulirnya.

| Jenis | Status | Arti |
|---|---|---|
| Berita Acara Prasidang / Seminar Proposal | **Belum dibuka** | Tanggal prasidang belum tiba |
| | **Belum diisi (batas …)** | Silakan isi |
| | **Terkirim** | Selesai |
| Sidang / Sidang Tesis | **Belum dibuka** | Tanggal sidang belum tiba |
| | **Belum dinilai** | Silakan isi |
| | **Terkirim** | Nilai Anda sudah divalidasi |
| | **Menunggu anggota** | (Ketua) Anda sudah memvalidasi; menunggu anggota |
| | **Siap dikunci** | (Ketua) Ketiga nilai sudah masuk; kunci sidang (Bagian 7) |
| | **Terkunci** | Sidang selesai |
| Nilai Bimbingan | **Menunggu kunci sidang** | Ketua belum mengunci sidang |
| | **Belum dibuka (mulai …)** | Periode pengisian belum mulai |
| | **Belum dinilai (batas …)** | Silakan isi |
| | **Lewat batas** | Periode sudah lewat; hubungi admin akademik |
| | **Tidak dibuka** | Yudisium tidak lulus |
| | **Terkirim** | Selesai |

Penguji eksternal hanya melihat sidang pada tanggal akunnya.

## 4. Link Jadwal Dosen

Selain akun, setiap dosen dapat menerima **link jadwal pribadi** dari staf prodi. Link ini bisa dibuka tanpa masuk dan berisi jadwal kuliah, ujian, prasidang, sidang, serta Nilai Bimbingan yang perlu diisi.

![Jadwal Dosen](img/dosen-jadwal-link.png)
*Gambar 3. Halaman Jadwal Dosen pada hari sidang, dengan tombol Penilaian.*

Tombol menuju formulir penilaian:

- **Isi Berita Acara ↗**: tampil pada hari prasidang, khusus Dosen Pembimbing Pendamping.
- **Penilaian ↗**: tampil pada hari sidang, untuk ketiga penguji.
- **Isi Nilai Bimbingan ↗**: tampil di kartu **Nilai Bimbingan** selama periode pengisian.

Tombol itu membuka halaman penilaian di tab baru. Anda tetap harus masuk dengan akun Anda.

Lainnya:

- **Materi Sidang ↗** / **Materi Prasidang ↗** membuka berkas materi mahasiswa.
- **Tambah ke Google Calendar**, **Unduh .ics**, atau **berlangganan kalender** memasang jadwal di kalender ponsel atau laptop.

Link ini khusus untuk Anda. Jangan dibagikan.

## 5. Berita Acara Prasidang / Seminar Proposal

Berita acara **hanya diisi oleh Dosen Pembimbing Pendamping**. Dosen Pembahas tidak mengisi.

1. Pada hari prasidang, buka baris berita acara di **Penilaian Saya**, atau klik **Isi Berita Acara ↗** di link jadwal.
2. Periksa data mahasiswa dan **Peran Anda** di bagian atas.
3. Di bagian **Saran Perbaikan Proposal Skripsi**, jawab setiap pertanyaan:
   - Pertanyaan **Ya/Tidak**: pilih **Ya** atau **Tidak** (wajib). Isi **Catatan prasidang** bila perlu (maksimal 1000 karakter).
   - Pertanyaan **uraian**, seperti "Sistematika Penulisan Proposal" dan "Substansi (isi) Proposal": isi jawaban (wajib, maksimal 2000 karakter).
4. Pilih **Hasil prasidang**:
   - *Skripsi layak untuk dilanjutkan*
   - *Skripsi layak untuk dilanjutkan dengan revisi*
   - *Skripsi tidak layak untuk dilanjutkan (Mahasiswa diharapkan mengganti topik atau variabel penelitian)*
5. Klik **Kirim berita acara**. Periksa ringkasan di jendela konfirmasi, lalu klik **Kirim berita acara** sekali lagi.

![Berita acara yang sudah dikirim](img/nilai-admin-berita-acara.png)
*Gambar 4. Berita acara yang sudah dikirim (contoh tampilan staf). Setelah dikirim, Anda melihat jawaban yang sama dalam bentuk baca saja.*

Setelah dikirim:

- Berita acara tidak bisa diubah.
- Catatan Anda dikirim lewat email kepada mahasiswa dan Anda.
- Hasil prasidang menentukan apakah mahasiswa boleh dijadwalkan sidang.

## 6. Nilai Sidang / Nilai Tesis

Ketiga penguji menilai dengan formulir yang sama, dalam urutan bebas, mulai hari sidang:

- Ketua Sidang
- Anggota Penguji I
- Anggota Penguji II

### 6.1 Membuka formulir

Buka baris sidang di **Penilaian Saya**, atau klik **Penilaian ↗** di link jadwal.

![Bagian atas halaman Nilai Sidang](img/dosen-nilai-sidang-atas.png)
*Gambar 5. Bagian atas halaman Nilai Sidang: data mahasiswa, kartu nilai penguji, dan Ketentuan umum.*

Bagian atas halaman berisi:

- **Data mahasiswa**: judul, Dosen Pembimbing, SKS dan bobot sebelum sidang, IPK sebelum sidang, Lulus tepat waktu, dan **Peran Anda**.
- **Ketentuan umum** (kolom kanan): ketentuan sidang, tabel **Konversi nilai**, dan **Predikat yudisium**.
- **Nilai penguji**: tiga kartu, satu per penguji. Setiap kartu menampilkan **Nilai Angka | Nilai Huruf**, atau *belum dikirim*.
  - Semua penguji dapat melihat nilai penguji lain yang sudah divalidasi.
  - Halaman memperbarui diri otomatis. Bila muncul *"Pembaruan otomatis terputus — muat ulang halaman…"*, muat ulang halaman.
- **Grafik**: nilai tiap penguji, IPK sebelum dan setelah, dan nilai per aspek.
- **Rincian aspek dan revisi tiap penguji**: klik untuk membuka rincian.

### 6.2 Mengisi nilai

![Formulir nilai terisi](img/dosen-nilai-sidang-isi.png)
*Gambar 6. Formulir yang sudah diisi, dengan satu baris revisi. Nilai Angka dan Nilai Huruf dihitung otomatis.*

1. Di bagian **Nilai Anda**, isi skor **0–100** untuk setiap aspek.
   - Desimal boleh, maksimal 2 angka, dengan koma atau titik (misalnya 78,5).
   - Baca poin di bawah setiap aspek sebagai panduan.
2. Kotak **Nilai Angka | Nilai Huruf** menghitung nilai Anda otomatis (skor × bobot).
3. Bila ada revisi, centang **Revisi**:
   - **Halaman / BAB**: lokasi revisi (opsional).
   - **Catatan revisi**: isi revisinya (wajib).
   - Klik **Tambah baris revisi** untuk revisi berikutnya, atau **Hapus** untuk membuang baris.
4. Klik **Validasi**. Jendela **Validasi nilai?** menampilkan nilai dan jumlah baris revisi.
5. Klik **Validasi** sekali lagi untuk menyimpan.

**Aturan selisih:** nilai Anda tidak boleh berbeda lebih dari **10 poin** dari nilai penguji lain yang sudah divalidasi. Bila melewati batas, muncul peringatan kuning *"Selisih dengan nilai penguji lain tidak boleh lebih dari 10 poin. Nilai harus antara X dan Y."* Validasi tidak bisa dilakukan sampai skor disesuaikan.

### 6.3 Setelah validasi

- **Anggota Penguji** melihat *"Nilai Anda sudah dikirim. Ketua Sidang mengunci setelah ketiga nilai masuk."*
- Bila Ketua membatalkan validasi Anda (**Unvalidasi**), formulir terbuka kembali dengan isian sebelumnya, disertai pesan *"Ketua Sidang membatalkan validasi nilai Anda. Nilai sebelumnya sudah terisi: ubah yang perlu, lalu validasi lagi."* Ubah yang perlu, lalu klik **Validasi** lagi.
- Setelah sidang dikunci, halaman menampilkan **Yudisium**, **Nilai Sidang**, dan waktu dikunci. Halaman berubah menjadi baca saja.

## 7. Tugas khusus Ketua Sidang

1. **Isi dan validasi nilai Anda sendiri** seperti Bagian 6.2. Sambil menunggu anggota, halaman menampilkan *"Menunggu Anggota Penguji I dan Anggota Penguji II sebelum mengunci."*
2. **Periksa nilai anggota.** Bila nilai seorang anggota perlu diperbaiki:
   1. Klik **Unvalidasi** pada kartu anggota itu.
   2. Klik **Unvalidasi** di jendela konfirmasi.
   3. Beri tahu anggota tersebut. Aplikasi tidak mengirim pemberitahuan.

   Nilai anggota dibuka kembali dengan isian sebelumnya tetap tersimpan. Tindakan ini tercatat di Log Aktivitas.
3. **Kunci sidang.** Setelah ketiga nilai masuk, status di Penilaian Saya menjadi **Siap dikunci**, dan bagian **Kunci sidang** muncul.
   1. Pilih **Yudisium**: *Lulus Tanpa Revisi*, *Lulus Dengan Revisi*, atau *Tidak Lulus*.
   2. Klik **Kunci sidang**.
   3. Periksa jendela konfirmasi, lalu klik **Kunci sidang** sekali lagi.

Setelah sidang dikunci:

- Semua nilai sidang final. Tidak ada penguji yang dapat mengubahnya, dan Ketua tidak dapat membuka kunci.
- Email revisi (bila ada revisi) dikirim otomatis kepada mahasiswa dan ketiga penguji. Email ini tidak memuat nilai.
- Berita Acara Sidang dikirim lewat email kepada ketiga penguji.
- Pengisian Nilai Bimbingan dibuka untuk Dosen Pembimbing (bila yudisium lulus).

![Sidang yang sudah terkunci](img/nilai-admin-sidang-terkunci.png)
*Gambar 7. Halaman Nilai Sidang setelah dikunci (contoh tampilan staf).*

## 8. Nilai Bimbingan

Diisi oleh **Dosen Pembimbing I** dan **Dosen Pembimbing II** mahasiswa (sesuai Data Mahasiswa). Penguji eksternal tidak mengisi Nilai Bimbingan.

**Kapan dibuka**: setelah Ketua mengunci sidang dengan yudisium **lulus**, dan hari ini berada dalam periode pengisian yang ditetapkan fakultas. Tanggal batasnya tercantum di Penilaian Saya dan di formulir: *"Batas pengisian: …"*.

1. Buka baris **Nilai Bimbingan** di **Penilaian Saya**, atau klik **Isi Nilai Bimbingan ↗** di link jadwal.
2. Isi skor **0–100** untuk setiap aspek, misalnya Proses Pengerjaan Skripsi, Pemahaman Penelitian, Kajian Pustaka, dan Sistematika Penulisan.
3. Periksa kotak **Nilai Angka | Nilai Huruf**.
4. Klik **Validasi**, lalu **Validasi** sekali lagi di jendela konfirmasi.

![Nilai Bimbingan](img/nilai-admin-bimbingan.png)
*Gambar 8. Halaman Nilai Bimbingan dengan panel Hasil akhir (contoh tampilan staf).*

Setelah validasi, halaman menampilkan nilai Anda dan panel **Hasil akhir**:

- Nilai Bimbingan
- Nilai Sidang
- Nilai Akhir
- Grafik IPK Awal dan IPK Akhir

Nilai Bimbingan adalah rata-rata nilai kedua pembimbing. Bila mahasiswa hanya memiliki Pembimbing I, nilai Pembimbing I menjadi Nilai Bimbingan.

## 9. Mengganti kata sandi

Khusus akun Dosen. Akun penguji eksternal tidak dapat mengganti kata sandi.

![Ganti kata sandi](img/dosen-ganti-sandi.png)
*Gambar 9. Halaman Ganti kata sandi.*

1. Klik **Ganti kata sandi** di kanan atas.
2. Isi **Kata sandi baru** (minimal 8 karakter) dan **Ulangi kata sandi baru**.
3. Klik **Simpan kata sandi**. Kata sandi baru berlaku untuk masuk berikutnya.

## 10. Pesan yang mungkin Anda temui

![Halaman tidak tersedia untuk akun ini](img/dosen-akun-lain.png)
*Gambar 10. Tampilan saat membuka penilaian yang bukan milik akun Anda.*

| Pesan | Arti dan penyelesaian |
|---|---|
| *Halaman ini tidak tersedia untuk akun ini* | Anda tidak memiliki peran pada penilaian ini, atau sedang masuk dengan akun lain. Klik **Keluar**, lalu masuk dengan akun yang benar |
| *Berita acara dibuka pada …* / *Penilaian dibuka pada …* | Tanggal prasidang atau sidang belum tiba |
| *Penilaian bimbingan dibuka setelah sidang dikunci Ketua.* | Tunggu Ketua mengunci sidang |
| *Pengisian nilai bimbingan dibuka mulai …* | Periode pengisian belum mulai |
| *Batas pengisian sudah lewat (…). Hubungi admin akademik.* | Periode sudah lewat; admin dapat memasukkan nilai Anda |
| *Sidang tidak lulus: nilai bimbingan tidak dibuka.* | Yudisium tidak lulus; Nilai Bimbingan tidak diisi |
| *Selisih dengan nilai penguji lain tidak boleh lebih dari 10 poin…* | Sesuaikan skor, atau diskusikan dengan penguji lain |
| *Daftar aspek penilaian berubah. Muat ulang halaman lalu isi lagi.* | Admin mengubah aspek saat formulir terbuka. Muat ulang halaman dan isi lagi |
| *Nilai sudah dikirim.* / *Berita acara sudah dikirim.* | Sudah tersimpan, misalnya dari tab lain. Halaman menampilkan isian yang tersimpan |
| *Tidak dapat menyimpan. Periksa koneksi lalu coba lagi.* | Periksa internet, lalu klik Validasi lagi |
| *Akun ini sudah tidak berlaku.* | Akun penguji eksternal kedaluwarsa. Minta staf memperpanjang, atau sampaikan nilai ke admin |
| *Username/email dan kata sandi tidak cocok…* | Periksa kembali; setelah 5 kali gagal, tunggu 15 menit |

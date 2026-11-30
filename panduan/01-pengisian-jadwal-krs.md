# Panduan Pengguna — Pengisian Jadwal KRS (Jadwal Mata Kuliah & Dosen)

Aplikasi: Sistem Informasi Akademik Psikologi, Fakultas Psikologi Universitas Pancasila
Alamat: <https://up-academic-schedule.vercel.app>
Berlaku untuk: S1 Psikologi, S2 Psikologi, Profesi Psikologi · versi aplikasi November 2026

---

## Daftar Isi

1. [Siapa yang memakai modul ini](#1-siapa-yang-memakai-modul-ini)
2. [Sebelum mulai: data yang harus sudah ada](#2-sebelum-mulai-data-yang-harus-sudah-ada)
3. [Membuka modul](#3-membuka-modul)
4. [Halaman Penjadwalan](#4-halaman-penjadwalan)
5. [Menambah jadwal kuliah](#5-menambah-jadwal-kuliah)
6. [Menangani bentrokan](#6-menangani-bentrokan)
7. [Mengubah atau menghapus jadwal](#7-mengubah-atau-menghapus-jadwal)
8. [Mengisi dari tahun lalu](#8-mengisi-dari-tahun-lalu)
9. [Kalender](#9-kalender)
10. [Cetak Jadwal](#10-cetak-jadwal)
11. [Rekap Dosen dan Surat Penugasan](#11-rekap-dosen-dan-surat-penugasan)
12. [Perbedaan S1, S2, dan Profesi](#12-perbedaan-s1-s2-dan-profesi)
13. [Pesan kesalahan yang sering muncul](#13-pesan-kesalahan-yang-sering-muncul)

---

## 1. Siapa yang memakai modul ini

| Peran | Yang dapat dilakukan |
|---|---|
| **Super Admin** | Semua: menambah, mengubah, menghapus, menyalin jadwal; mengelola data master dan pengaturan |
| **Penjadwal** | Menambah, mengubah, menghapus, dan menyalin jadwal untuk prodi yang tercantum di akses prodi akunnya |
| **Pemantau** | Melihat semua tab tanpa tombol ubah |

Jika akun Anda tidak memiliki akses ke suatu prodi, menu prodi itu tidak tampil. Membuka alamatnya langsung akan mengembalikan Anda ke Beranda.

## 2. Sebelum mulai: data yang harus sudah ada

Data berikut dikelola oleh **Super Admin**. Pastikan sudah lengkap sebelum Penjadwal mengisi jadwal.

| Data | Tempat | Dipakai untuk |
|---|---|---|
| Tahun Akademik (aktif) | Data Bersama → Tahun Akademik | Tahun yang dikerjakan; tahun aktif terpilih otomatis |
| Mata Kuliah (dengan **Kurikulum**, **Semester**, **SKS**, **Jenis**) | Data Master → Mata Kuliah | Daftar pilihan mata kuliah; SKS menentukan sesi dan jam selesai |
| Sesi | Data Master → Sesi | Daftar pilihan jam kuliah |
| Dosen | Data Bersama → Dosen | Daftar pengampu |
| Ruangan (aktif) | Data Bersama → Ruangan | Ruangan Luring dan saran ruangan kosong |
| Pengaturan → Jadwal & Bentrok | Data Master → Pengaturan | Hari aktif kuliah, batas huruf kelas, aturan bentrok, batas SKS dosen |

## 3. Membuka modul

1. Masuk di <https://up-academic-schedule.vercel.app> dengan email dan kata sandi Anda.
2. Di **Beranda**, setiap prodi tampil sebagai satu blok. Kartu **Jadwal Mata Kuliah & Dosen** menampilkan jumlah jadwal dan status:
   - **{n} bentrok** (merah): ada bentrokan yang memblokir.
   - **{n} peringatan** (kuning): ada peringatan.
   - **✓ bersih** (hijau): tidak ada masalah.
3. Klik kartu itu, atau klik **Jadwal Mata Kuliah & Dosen** di bawah nama prodi pada menu samping.

![Beranda](img/umum-beranda.png)
*Gambar 1. Beranda dengan menu samping per prodi.*

Bilah atas modul berisi empat tab: **Penjadwalan**, **Kalender**, **Cetak Jadwal**, dan **Rekap Dosen**.

## 4. Halaman Penjadwalan

![Halaman Penjadwalan](img/krs-penjadwalan.png)
*Gambar 2. Tab Penjadwalan, S1 semester 1, dengan kotak temuan bentrokan di atas tabel.*

**Baris filter (atas)**

- **Tahun akademik**: tahun aktif terpilih otomatis.
- **Program**: **Reguler** atau **Reguler Khusus** (hanya S1).
- **Semester**: 1–8 untuk S1, 1–4 untuk S2 dan Profesi.
- Di kanan: ringkasan **"{n} baris · {n} SKS · {n} mahasiswa"** untuk semester dan program yang dipilih.

**Kotak temuan bentrokan**

Kotak ini memeriksa seluruh tahun akademik, lintas prodi.

- Jika aman: *"Tidak ada bentrokan di {tahun}."*
- Jika ada: *"{N} bentrokan jadwal perlu diperbaiki"*. Klik **Tampilkan** untuk membuka daftar, atau **Tutup** untuk menyembunyikannya.
- Klik **Lihat** di ujung baris untuk melompat ke jadwal yang bentrok. Semester dan program ikut berpindah bila perlu.
- Kotak kuning di bawahnya memberi tahu dosen yang melebihi batas SKS.

**Tabel jadwal**

- Jadwal dikelompokkan per kelas, misalnya **Kelas A · 15 SKS**.
- Kolom: Kode, Mata Kuliah, SKS, Hari, Waktu, Dosen, Ruangan Luring, Ruangan Daring.
- Label **MKWU** muncul pada jadwal tanpa dosen.
- Baris merah muda berlabel **Diterobos** adalah jadwal yang disimpan meski bentrok. Arahkan kursor ke label untuk membaca alasannya.
- Gunakan kotak **Cari kode, mata kuliah, dosen, ruangan…** dan pilihan **Semua hari** untuk mempersempit tabel.

## 5. Menambah jadwal kuliah

1. Pilih **Tahun akademik**, **Program**, dan **Semester** di baris filter. Jadwal baru masuk ke pilihan ini.
2. Klik **Tambah mata kuliah**. Jendela isian terbuka.

![Jendela Tambah mata kuliah](img/krs-tambah.png)
*Gambar 3. Jendela Tambah mata kuliah.*

3. **Kurikulum**: kurikulum terbaru terpilih otomatis. Ganti bila perlu.
4. **Mata Kuliah**: pilih dari daftar **"kode — nama — SKS"**.
   - Daftar hanya berisi mata kuliah semester ini.
   - Centang **Tampilkan semua mata kuliah (bukan hanya semester {n})** untuk melihat semuanya.
5. **Sesi**: pilih jam dari daftar **"Hari · jam mulai–jam selesai (SKS)"**.
   - Daftar hanya berisi sesi aktif pada hari aktif kuliah dengan SKS yang sama dengan mata kuliah.
   - Centang **Tampilkan semua sesi (abaikan SKS)** bila jam yang dicari tidak muncul.
   - Jam tidak ada di daftar? Klik **Waktu bebas →**, lalu pilih hari dan isi jam mulai. Jam selesai terisi otomatis (SKS × menit per SKS) dan masih bisa diubah. Klik **← Pilih dari sesi terjadwal** untuk kembali ke daftar.
6. **Kelas**: pilih huruf kelas (A, B, C, …).
7. **Dosen**: klik **+ Tambah dosen**, lalu pilih dosen.
   - Ulangi untuk team teaching. Urutan dosen di sini adalah urutan yang dicetak.
   - Klik **×** untuk membuang dosen.
   - Jadwal tanpa dosen dicetak sebagai **MKWU**.
8. **Ruangan Luring**: pilih ruang kelas. **Ruangan Daring**: ketik ID Zoom bila kuliah daring.
9. **Jumlah Mahasiswa**: isi jumlah peserta. Peringatan jumlah mahasiswa hanya anjuran dan tidak menghalangi penyimpanan.
10. **Minggu** (hanya Reguler Khusus): **Setiap minggu**, **Minggu ganjil (A)**, atau **Minggu genap (B)**.
11. Periksa hasil pemeriksaan bentrokan di bawah isian (lihat Bagian 6).
12. Klik **Simpan**. Jendela tertutup dan baris baru disorot di tabel.

## 6. Menangani bentrokan

Pemeriksaan berjalan otomatis setelah hari, jam, dan kelas terisi. Tulisan **Memeriksa bentrokan…** tampil sebentar.

**Jenis bentrokan**

| Jenis | Kapan terjadi |
|---|---|
| **Dosen** | Dosen yang sama mengajar di jam yang tumpang tindih, termasuk di prodi lain |
| **Kelas** | Kelas yang sama (prodi, program, semester, huruf kelas) terjadwal ganda |
| **Ruangan** | Ruangan yang sama dipakai bersamaan, termasuk oleh prodi lain |
| **Beban SKS** | Total SKS dosen tahun ini melebihi batas di Pengaturan (bawaan 12 SKS) |

Setiap temuan berbunyi seperti: *"Dosen bentrok dengan {MK} (Kelas X, …) — Rabu 13:00–15:30, tumpang tindih 40 menit."*

- **Merah** = memblokir penyimpanan.
- **Kuning** = peringatan saja.
- Jadwal dari prodi lain diberi awalan **S1 ·**, **S2 ·**, atau **Profesi ·**.
- Minggu ganjil dan minggu genap tidak saling bentrok.

**Cara memperbaiki**

- **Bentrok ruangan**: klik salah satu ruangan pada **Ruangan kosong pada waktu ini:**. Ruangan Luring terisi otomatis.
- **Bentrok dosen atau kelas**: ganti **Sesi** ke jam lain, atau ganti dosen atau kelas.

**Tetap menyimpan jadwal yang bentrok (override)**

Gunakan hanya bila jadwal memang benar, misalnya kelas gabungan yang disengaja.

1. Klik **Simpan**. Panel merah muncul: *"Penyimpanan diblokir oleh {n} bentrokan."*
2. Centang **Tetap simpan — jadwal ini sudah benar sesuai yang dimasukkan.**
3. Isi alasan pada kotak **Alasan menerobos bentrokan ini…** (wajib).
4. Klik **Simpan** lagi. Jadwal tersimpan dengan label **Diterobos**.

Jika Super Admin menonaktifkan override di Pengaturan, muncul pesan *"Jadwal ini bentrok dan fitur terobos bentrok sedang dinonaktifkan di Pengaturan."* Perbaiki bentrokannya terlebih dahulu.

## 7. Mengubah atau menghapus jadwal

1. Klik **Ubah** di ujung baris. Jendela **Edit jadwal** terbuka dalam mode waktu bebas, dengan isian yang sudah ada.
2. Ubah isian yang perlu, lalu klik **Simpan**.
3. Untuk menghapus, klik **Hapus**. Tombol berubah menjadi **Konfirmasi hapus?**. Klik sekali lagi untuk menghapus.

## 8. Mengisi dari tahun lalu

Tombol **Isi MK & dosen dari {tahun lalu}** muncul bila ada tahun akademik dengan semester sejenis setahun sebelumnya. Contoh: 2025/2026 Gasal untuk 2026/2027 Gasal.

1. Pilih **Program** yang ingin diisi.
2. Klik **Isi MK & dosen dari {tahun lalu}**. Tombol berubah menjadi **Isi MK & dosen semua semester …?**.
3. Klik sekali lagi untuk menjalankan. Hasilnya tampil, misalnya *"25 ditambahkan, 3 sudah ada."*

**Yang disalin**: mata kuliah, kelas, semester, hari, jam, minggu, dan dosen (urutannya tetap), untuk semua semester program itu.

**Yang dikosongkan**: Ruangan Luring, Ruangan Daring, keterangan, dan jumlah mahasiswa. Isi kembali lewat **Ubah** pada setiap baris. Kelas yang sudah ada tidak diubah.

Bentrokan tidak diperiksa per baris saat penyalinan. Setelah selesai, periksa kotak temuan bentrokan di atas tabel. Ubah jam bila jadwal tahun ini berbeda.

## 9. Kalender

Tab **Kalender** menampilkan satu semester dalam bentuk kalender Senin–Minggu, pukul 07.00–21.00.

![Kalender jadwal kuliah](img/krs-kalender.png)
*Gambar 4. Kalender mingguan semester 1.*

- Filternya sama dengan tab Penjadwalan.
- Klik kartu kelas untuk melihat rincian: hari & jam, dosen, ruangan, dan jumlah mahasiswa.
- Kalender hanya untuk dilihat. Ubah jadwal di tab Penjadwalan.
- **Unduh Excel** mengunduh berkas yang sama dengan tab Cetak Jadwal.

## 10. Cetak Jadwal

![Cetak Jadwal](img/krs-cetak.png)
*Gambar 5. Pratinjau Cetak Jadwal.*

1. Pilih **Tahun akademik**, **Jenis Kelas** (hanya S1), dan **Semester**. Pilihan **Semua semester** menghasilkan satu sheet per semester.
2. Klik **Unduh Excel** atau **Unduh PDF**.
   - Nama berkas: *"S1 Jadwal Perkuliahan 2026-2027 Gasal.xlsx"*.
   - Jika PDF gagal (*"Gagal membuat PDF (kuota Aspose habis?). Coba lagi nanti."*), unduh Excel lalu cetak dari Excel.
3. Panel **Isi file selain jadwal** menampilkan Bor Zoom, Keterangan, penandatangan, dan ukuran kertas. Klik **Ubah di Pengaturan** untuk menggantinya (hanya Super Admin yang dapat menyimpan).

## 11. Rekap Dosen dan Surat Penugasan

![Rekap Dosen](img/krs-rekap-dosen.png)
*Gambar 6. Rekap Dosen, tampilan semua dosen.*

Rekap mencakup seluruh tahun akademik prodi ini: semua semester, Reguler dan Reguler Khusus.

**Surat untuk semua dosen**

1. Pilih **Tahun akademik**, dan biarkan **Dosen** pada **Semua dosen**.
2. Klik **Unduh Word**. Satu berkas .docx berisi surat penugasan untuk setiap dosen, masing-masing mulai di halaman baru.

**Surat untuk satu dosen**

1. Klik nama dosen di tabel, atau pilih nama pada **Dosen**.
2. Gunakan **‹** dan **›** untuk berpindah dosen, atau **← Semua dosen** untuk kembali.
3. Klik **Unduh Word** untuk mengunduh surat dosen itu saja.

Isi surat (nomor, perihal, catatan, penandatangan, tembusan) diatur di **Pengaturan → Surat Penugasan**.

## 12. Perbedaan S1, S2, dan Profesi

| | S1 Psikologi | S2 Psikologi | Profesi Psikologi |
|---|---|---|---|
| Semester | 1–8 | 1–4 | 1–4 |
| Program | Reguler dan Reguler Khusus | Reguler | Reguler |
| Isian **Minggu** (ganjil/genap) | Ada (Reguler Khusus) | Tidak ada | Tidak ada |

Mata Kuliah, Sesi, dan Pengaturan terpisah per prodi. Dosen, Ruangan, dan Tahun Akademik dipakai bersama. Karena itu, bentrokan dosen dan ruangan serta beban SKS dosen diperiksa lintas prodi.

## 13. Pesan kesalahan yang sering muncul

| Pesan | Penyelesaian |
|---|---|
| *Pilih mata kuliah.* / *Kelas wajib diisi.* | Lengkapi isian yang disebut |
| *Pilih hari (lewat Sesi atau waktu bebas).* | Pilih Sesi, atau isi hari lewat Waktu bebas |
| *Jam selesai harus setelah jam mulai.* | Perbaiki jam pada Waktu bebas |
| *Akun ini tidak dapat mengubah data {prodi}.* | Akun Anda tidak memiliki akses tulis ke prodi itu; hubungi Super Admin |
| *Penyimpanan diblokir oleh {n} bentrokan.* | Perbaiki bentrokan atau gunakan override (Bagian 6) |
| Sesi yang dicari tidak ada di daftar | Centang **Tampilkan semua sesi (abaikan SKS)** atau gunakan **Waktu bebas →** |
| Mata kuliah tidak ada di daftar | Centang **Tampilkan semua mata kuliah**, atau periksa Kurikulum. Bila belum ada di Data Master, minta Super Admin menambahkannya |

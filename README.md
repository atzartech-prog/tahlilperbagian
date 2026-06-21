# Tahlil Per Bagian - Aplikasi Web Interaktif

Aplikasi web interaktif **Tahlil Per Bagian** adalah aplikasi *offline-first* ringan yang dirancang khusus untuk memandu pembacaan Tahlil secara terstruktur, langkah demi langkah. Aplikasi ini mengusung desain **Glassmorphism modern** dengan warna Emerald & Gold yang estetik dan dioptimalkan sepenuhnya untuk kenyamanan membaca di perangkat mobile/smartphone.

---

## ✨ Fitur Utama

1.  **📿 Tasbih Interaktif & Haptic Feedback**:
    *   Setiap ayat dzikir yang membutuhkan pengulangan (seperti Al-Ikhlas 3x, Tahlil 100x, Tasbih Agung 33x) dilengkapi dengan tombol ketuk lingkaran tasbih.
    *   **Respon Suara**: Menggunakan efek ketukan *tick* sintetis instan yang dibuat dinamis via *Web Audio API* (tanpa membebani kuota data untuk memuat file audio eksternal).
    *   **Respon Getar**: Getaran haptic pendek pada HP Anda saat tombol diketuk (*Vibrate API*).
    *   **Notifikasi Sukses**: Nada lonceng ganda (*chime*) dan getaran beruntun ketika target hitungan tercapai.
2.  **✍️ Input Dinamis Nama Arwah (Kirim Doa)**:
    *   Nama arwah yang diinput secara real-time akan langsung disematkan menggantikan penanda **[ARWAH]** di dalam teks Arab, Latin, maupun Terjemahan pada bagian Hadrah (Tawasul) dan Doa Penutup.
3.  **🎨 Dasbor Pengaturan & Tema**:
    *   **Pilihan Tema**: *Midnight Emerald* (Hijau Gelap), *Mint Fresh* (Hijau Terang), *Charcoal Gold* (Hitam Mewah), dan *Ocean Blue* (Biru Navy).
    *   **Ukuran Huruf Arab**: Slider responsif untuk memperbesar/memperkecil font Arab (24px hingga 48px).
    *   **Konten Toggle**: Pilihan menampilkan atau menyembunyikan tulisan latin (transliterasi) dan terjemahan bahasa Indonesia sesuai kenyamanan Anda.
4.  **📖 Laci Daftar Isi (TOC)**:
    *   Navigasi cepat untuk langsung melompat ke bagian Tahlil tertentu tanpa perlu menekan tombol lanjut satu per satu.
5.  **🔘 Tasbih Mandiri**:
    *   Tasbih melayang serbaguna yang dapat diaktifkan kapan saja di bagian bawah layar untuk menghitung dzikir di luar rangkaian ibadah Tahlil (dengan opsi target 33, 100, 1000, atau Tanpa Batas).

---

## 📂 Struktur Folder Proyek

```text
tahlilperbagian/
├── index.html     # Layout utama HTML5, modal, dan sidebar pengaturan
├── style.css      # Desain glassmorphism, sistem variabel tema, & animasi
├── app.js         # Logika navigasi, audio synthesizer, haptic, & state
├── data.js        # Database teks Arab, Latin, Terjemahan, & metadata Tahlil
├── tahlil.md      # Salinan dokumen teks asli sebagai referensi
└── README.md      # Dokumentasi panduan ini
```

---

## 🚀 Cara Menjalankan Aplikasi

Aplikasi ini bersifat statis (Vanilla HTML/CSS/JS) sehingga tidak memerlukan instalasi dependensi atau proses kompilasi (*build*). Anda dapat menjalankannya langsung di HP Android Anda menggunakan Termux:

### Langkah 1: Jalankan Web Server
Masuk ke direktori proyek dan jalankan web server bawaan Python:
```bash
cd ~/tahlilperbagian
python3 -m http.server 8080
```

### Langkah 2: Akses via Browser HP
Buka browser internet pilihan Anda (Chrome, Firefox, Kiwi, dll.) dan ketik alamat berikut:
```text
http://localhost:8080
```

---

## 🛠️ Teknologi yang Digunakan

*   **HTML5 & CSS3**: Struktur semantik dengan *CSS Custom Properties* untuk mendukung dynamic theme switcher.
*   **Vanilla JavaScript (ES6+)**: Logika aplikasi murni tanpa framework eksternal untuk menjamin performa super cepat pada ponsel berspesifikasi rendah.
*   **Web Audio API**: Mensintesis getaran gelombang sinus untuk efek suara klik/bell secara native.
*   **Vibration API**: Memberikan feedback haptic ke perangkat keras ponsel.
*   **Google Fonts**: Menggunakan font `Plus Jakarta Sans` untuk antarmuka UI modern dan font `Amiri` khusus untuk teks Arab agar nyaman dibaca secara offline.
*   **Font Awesome (CDN)**: Ikonografi antarmuka yang bersih dan interaktif.

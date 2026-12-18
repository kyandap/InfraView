# InfraView: Platform Pemantauan Infrastruktur dan Transparansi Publik

\<p align="center">   \<img src="[https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB](https://img.shields.io/badge/React-20232A?style=for-the-badge\&logo=react\&logoColor=61DAFB)" />   \<img src="[https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge\&logo=vite\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge\&logo=javascript\&logoColor=black)" />   \<img src="[https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge\&logo=html5\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge\&logo=css3\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white](https://img.shields.io/badge/Node.js-339933?style=for-the-badge\&logo=nodedotjs\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white](https://img.shields.io/badge/Express.js-000000?style=for-the-badge\&logo=express\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge\&logo=postgresql\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge\&logo=cloudinary\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white](https://img.shields.io/badge/Vercel-000000?style=for-the-badge\&logo=vercel\&logoColor=white)" /> \</p>

\<p align="center">   \*\*Platform Pemantauan Proyek Infrastruktur dan Transparansi Publik\*\* \</p>

## Tentang InfraView

**InfraView** merupakan aplikasi berbasis web yang dirancang untuk meningkatkan transparansi dan kemudahan akses informasi mengenai pembangunan infrastruktur publik.

Melalui platform ini, masyarakat dapat memantau perkembangan proyek infrastruktur, melihat dokumentasi pembangunan, serta menyampaikan laporan terkait kerusakan atau permasalahan infrastruktur di lingkungan sekitar.

InfraView menghubungkan dua peran utama, yaitu **Warga** dan **PUPR**, sehingga proses pemantauan pembangunan dan penyampaian laporan dapat dilakukan melalui satu platform yang terintegrasi.

## Demo Aplikasi

Aplikasi InfraView dapat diakses melalui tautan berikut:

**Website:** [https://infraview123.vercel.app/](https://infraview123.vercel.app/)

**Repository GitHub:** [https://github.com/kyandap/InfraView](https://github.com/kyandap/InfraView)

## Kompetisi

Proyek ini dikembangkan untuk mengikuti:

**TECHCOMFEST 2027 — Web Application Competition**

## Fitur Utama

### 1. Fitur untuk Warga

- **Informasi Proyek Infrastruktur** — Melihat daftar proyek pembangunan infrastruktur beserta informasi terkait.
- **Pemantauan Progres Pembangunan** — Mengetahui perkembangan pengerjaan proyek infrastruktur.
- **Dokumentasi Proyek** — Melihat foto dan video dokumentasi kegiatan pembangunan.
- **Pelaporan Kerusakan Infrastruktur** — Mengirimkan laporan mengenai kerusakan atau permasalahan infrastruktur publik.
- **Pemantauan Status Laporan** — Melihat perkembangan penanganan laporan yang telah dikirimkan.

### 2. Fitur untuk PUPR

- **Pengelolaan Proyek** — Mengelola informasi proyek pembangunan infrastruktur.
- **Pembaruan Progres** — Memperbarui perkembangan pengerjaan proyek.
- **Pengelolaan Dokumentasi** — Mengunggah foto dan video dokumentasi pembangunan.
- **Pengelolaan Laporan Warga** — Melihat dan mengelola laporan permasalahan infrastruktur dari masyarakat.
- **Pembaruan Status Laporan** — Memperbarui status penanganan laporan warga.

## Teknologi yang Digunakan

| Teknologi        | Kegunaan                               |
| ---------------- | -------------------------------------- |
| React.js         | Membangun antarmuka aplikasi           |
| Vite             | Mendukung proses pengembangan frontend |
| HTML5            | Menyusun struktur halaman              |
| CSS3             | Mengatur tampilan dan desain aplikasi  |
| JavaScript       | Menangani logika aplikasi              |
| Node.js          | Menjalankan sisi backend               |
| Express.js       | Membangun layanan REST API             |
| PostgreSQL       | Mengelola penyimpanan basis data       |
| JWT              | Mengelola autentikasi pengguna         |
| Bcrypt           | Melakukan enkripsi hash kata sandi     |
| Multer           | Menangani proses unggah berkas         |
| Cloudinary       | Menyimpan foto dan video               |
| Axios            | Menghubungkan frontend dengan backend  |
| React Router DOM | Mengatur navigasi antarhalaman         |
| Vercel           | Melakukan deployment aplikasi          |

## Arsitektur Sistem

InfraView menggunakan arsitektur client-server yang terdiri dari frontend, backend, basis data, dan penyimpanan media berbasis cloud.

```text
                 PENGGUNA
                     |
                     v
             React + Vite
                  Frontend
                     |
                     v
              Express REST API
                  Backend
                     |
              +------+------+
              |             |
              v             v
          PostgreSQL    Cloudinary
           Database   Penyimpanan Media
```

## Hak Akses Pengguna

| Pengguna | Hak Akses                                                                                                                  |
| -------- | -------------------------------------------------------------------------------------------------------------------------- |
| Warga    | Melihat informasi proyek, memantau progres pembangunan, melihat dokumentasi, dan mengirim laporan kerusakan infrastruktur. |
| PUPR     | Mengelola proyek, memperbarui progres pembangunan, mengunggah dokumentasi, dan menangani laporan warga.                    |

## Struktur Proyek

```text
InfraView/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── ...
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   └── ...
│
├── .gitignore
└── README.md
```

*Catatan: Struktur di atas merupakan gambaran umum pembagian folder utama proyek.*

## Tujuan Pengembangan

1. Meningkatkan transparansi informasi pembangunan infrastruktur publik.
2. Memudahkan masyarakat dalam memperoleh informasi proyek infrastruktur.
3. Mendorong partisipasi masyarakat dalam pemantauan pembangunan.
4. Mempermudah penyampaian laporan terkait kerusakan infrastruktur.
5. Membangun komunikasi yang lebih baik antara masyarakat dan instansi terkait.

## Pengembangan Selanjutnya

Beberapa pengembangan yang dapat dilakukan untuk meningkatkan kemampuan InfraView:

- Pengembangan visualisasi data dan statistik proyek.
- Penambahan sistem notifikasi perkembangan proyek dan laporan.
- Peningkatan fitur pemantauan dan pengelolaan laporan.
- Penyempurnaan aksesibilitas serta pengalaman pengguna.

---

\<p align="center">
&#x20; \*\*InfraView — Membangun Transparansi, Menghubungkan Masyarakat.\*\*
\</p>

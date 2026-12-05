<div align="center">

<img src="./public/logo.png" alt="Logo Nge-Seblak" width="110" />

# Nge-Seblak — Warung Seblak Ibu Mimin Aminah

**Aplikasi Web Pemesanan Seblak Online, Pembayaran QRIS, Antrean Dapur Real-Time, & Manajemen UMKM**

[![Next.js](https://img.shields.io/badge/Next.js-13.5.1-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.3.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%26_Realtime-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

</div>

---

## Ringkasan Proyek

**Nge-Seblak** adalah aplikasi web *full-stack* untuk mendigitalisasi operasional **Warung Seblak Ibu Mimin Aminah** (Cimanggis, Depok). Aplikasi ini memudahkan pelanggan memesan seblak secara online dengan kustomisasi level pedas dan topping, membayar praktis melalui QRIS, serta memantau nomor antrean secara *real-time* dari ponsel.

Di sisi pengelola warung, tersedia **Dashboard Admin** terpadu untuk memverifikasi bukti pembayaran QRIS, mengelola antrean dapur (FIFO), memantau stok bahan baku dengan peringatan stok menipis, mencatat pemasukan otomatis & pengeluaran operasional, serta mengelola katalog menu dan topping.

---

## Fitur Utama

### Sisi Pelanggan
- **Landing Page & Katalog Menu (`/`, `/menu`)**: Menampilkan 4 paket andalan (*Seblak Original*, *Seblak Mie*, *Seblak Ceker*, *Seblak Komplit*) dan 8 variasi topping (*Extra Sosis, Dumpling, Bakso, Telur, Kwetiau, Jamur Enoki, Kerupuk, Extra Makaroni*) yang diambil langsung dari Supabase.
- **Kustomisasi Pesanan**: Modal interaktif untuk memilih **Level Kepedasan (0–5)**, checkbox **Topping Tambahan**, **Catatan Khusus**, **Jumlah Porsi**, serta kalkulasi subtotal otomatis.
- **Keranjang Belanja (Drawer & Sticky Bar)**: State keranjang persisten dengan Zustand (`+` / `−` jumlah porsi, hapus item, dan ringkasan biaya).
- **Checkout QRIS (`/checkout`)**: Menampilkan ringkasan pesanan, QRIS GoPay Merchant statis, serta upload screenshot bukti transfer (disimpan ke Supabase Storage `payment-proofs`) dengan pembuatan nomor antrean otomatis (`A-001`, dst.).
- **Pantau Antrean Real-Time (`/orders`)**: Menampilkan kartu antrean besar, *progress bar* status pesanan (`Menunggu Verifikasi → Diterima → Diproses → Siap → Selesai`), indikator *"Ada X pesanan di depanmu"*, serta pembaruan status otomatis melalui **Supabase Realtime**.
- **Profil & Riwayat Pengeluaran (`/profil`)**: Edit nama lengkap, bio, upload foto profil (bucket `avatars`), kartu total pengeluaran & total pesanan, serta tabel riwayat transaksi pribadi.

### Sisi Admin
- **Proteksi Role-Based Access (`middleware.ts`)**: Hanya akun dengan `profiles.role === 'admin'` yang dapat mengakses `/admin/*`; pelanggan diarahkan ke `/menu`.
- **Antrean Dapur & Verifikasi QRIS (`/admin`)**: Daftar pesanan harian urut **FIFO**, tab filter status (*Semua, Menunggu Verifikasi, Diproses/Dapur, Selesai*), modal **Lihat Bukti QRIS**, tombol aksi cepat (`ACC Pembayaran`, `Tolak`, `Mulai Masak`, `Siap Diambil`, `Selesai`), serta update otomatis via **Supabase Realtime**.
- **Manajemen Stok Bahan Baku (`/admin/stok`)**: Pantau sisa stok bahan (`ingredients`) dengan pemotongan stok otomatis saat pesanan masuk, badge peringatan merah **"Stok Menipis"** (`stock <= min_stock`), tombol cepat `+`/`−`, edit/restock, dan tambah bahan baru.
- **Laporan Keuangan (`/admin/keuangan`)**: Ringkasan **Total Pemasukan**, **Total Pengeluaran**, dan **Laba Bersih** dari tabel `financial_records`, filter periode (*Hari Ini, Minggu Ini, Bulan Ini, Semua*), serta modal **Catat Pengeluaran** manual.
- **Kelola Menu & Topping (`/admin/menu`)**: CRUD penuh untuk paket seblak (`menus`) dan topping tambahan (`toppings`) beserta *toggle switch* status ketersediaan (`Tersedia` / `Habis`).

---

## Tech Stack

| Kategori | Teknologi | Versi (`package.json`) |
|---|---|---|
| **Framework** | Next.js (App Router) | `13.5.1` |
| **Library UI** | React & React DOM | `18.2.0` |
| **Bahasa** | TypeScript | `5.2.2` |
| **Styling** | Tailwind CSS + `tailwindcss-animate` | `3.3.3` |
| **Komponen UI** | shadcn/ui (Radix UI) & Lucide Icons | `lucide-react ^0.446.0` |
| **State & Notifikasi** | Zustand & Sonner Toast | `zustand ^5.0.12`, `sonner ^1.5.0` |
| **Backend & Database** | Supabase (`@supabase/supabase-js`, `@supabase/ssr`) | `^2.58.0` / `^0.12.7` |
| **Hosting** | Vercel | Production Ready |

---

## Struktur Proyek

```text
nge-seblak/
├── app/
│   ├── layout.tsx              # Root layout, font (Inter & Playfair), metadata & scroll-smooth
│   ├── globals.css             # Variabel tema dark mode aksen merah-oranye seblak
│   ├── page.tsx                # Landing page (Hero, 4 Paket Andalan, 8 Topping, Tentang Kami)
│   ├── login/page.tsx          # Halaman Login (Supabase Auth + redirect sesuai role)
│   ├── register/page.tsx       # Halaman Registrasi Pelanggan (simpan full_name metadata)
│   ├── menu/page.tsx           # Katalog paket seblak, modal kustomisasi & sticky cart
│   ├── cart/page.tsx           # Halaman ringkasan keranjang belanja
│   ├── checkout/page.tsx       # Checkout QRIS & upload bukti transfer ke Supabase Storage
│   ├── orders/page.tsx         # Antrean real-time & riwayat pesanan pelanggan
│   ├── order/page.tsx          # Redirect otomatis ke /orders
│   ├── profil/page.tsx         # Edit profil, upload avatar, & ringkasan pengeluaran user
│   └── admin/
│       ├── layout.tsx          # Layout & proteksi role admin (Server Component)
│       ├── page.tsx            # Dashboard Antrean Dapur & Verifikasi QRIS (Realtime FIFO)
│       ├── stok/page.tsx       # Manajemen stok bahan baku & peringatan stok menipis
│       ├── keuangan/page.tsx   # Laporan pemasukan/pengeluaran & catat pengeluaran manual
│       └── menu/page.tsx       # CRUD Paket Menu Seblak & Topping Tambahan
├── components/
│   ├── Navbar.tsx              # Navbar sticky glassmorphism, pill nav, keranjang & menu user
│   ├── admin/
│   │   └── AdminShell.tsx      # Sidebar desktop & drawer mobile Dashboard Admin
│   ├── app/
│   │   ├── app-shell.tsx       # Pembungkus layout global + Toaster Sonner
│   │   ├── cart-drawer.tsx     # Drawer keranjang belanja interaktif
│   │   └── site-footer.tsx     # Footer informasi warung & lokasi
│   └── ui/                     # Komponen shadcn/ui (Button, Card, Dialog, Switch, Tabs, dll.)
├── lib/
│   ├── supabase/
│   │   ├── client.ts           # Supabase browser client (@supabase/ssr)
│   │   └── server.ts           # Supabase server client & admin client
│   ├── cart/store.ts           # Store keranjang belanja (Zustand + persist)
│   ├── format.ts               # Helper formatRupiah & label level pedas
│   └── utils.ts                # Utility className (cn)
├── public/
│   ├── logo.png                # Logo Nge-Seblak
│   ├── qris-merchant.jpeg      # Gambar QRIS GoPay Merchant
│   ├── bg1.png .. bg4.png      # Background section Landing Page
│   └── card-*.png              # Aset gambar 4 paket seblak & 8 topping
├── middleware.ts               # Proteksi route (/admin, /checkout, /orders, /profil)
├── DESIGN.md                   # Dokumen desain arsitektur & alur bisnis aplikasi
└── package.json                # Daftar dependensi & skrip proyek
```

---

## Panduan Instalasi & Cara Clone (Lokal)

### Prasyarat
- **Node.js** versi `18.x` atau lebih baru
- **npm** (atau `pnpm` / `yarn`)
- Akun **Supabase** (gratis di [supabase.com](https://supabase.com))

### Step 1 — Clone Repository

```bash
git clone https://github.com/<USERNAME>/<NAMA-REPO>.git
cd <NAMA-REPO>
```

### Step 2 — Install Dependencies

```bash
npm install
```

### Step 3 — Konfigurasi Environment Variables

Buat file `.env.local` di root proyek, lalu isi dengan kredensial proyek Supabase Anda (bisa dilihat di **Supabase Dashboard → Project Settings → API**):

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
```

> **Catatan:** Aplikasi ini juga mendukung `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` sebagai *fallback* dari `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

### Step 4 — Setup Database, Storage, & Realtime di Supabase

1. **Tabel Database (PostgreSQL):**  
   Pastikan tabel berikut sudah dibuat di Supabase beserta *trigger* (auto-create `profiles`, auto-generate `queue_number`, pemotongan stok bahan baku pada `order_items`, dan pencatatan pemasukan otomatis saat pesanan di-ACC):
   - `profiles` (`id`, `full_name`, `role`, `bio`, `avatar_url`)
   - `menus` (`id`, `name`, `description`, `price`, `image_url`, `is_available`, `created_at`)
   - `toppings` (`id`, `name`, `price`, `ingredient_id`, `is_available`)
   - `ingredients` (`id`, `name`, `stock`, `min_stock`, `unit`, `updated_at`)
   - `orders` (`id`, `user_id`, `queue_number`, `order_date`, `total_price`, `payment_proof_url`, `status`, `created_at`)
   - `order_items` (`id`, `order_id`, `menu_id`, `quantity`, `spicy_level`, `selected_toppings`, `notes`, `subtotal`)
   - `financial_records` (`id`, `type`, `amount`, `description`, `order_id`, `recorded_at`)

2. **Storage Buckets (Public):**  
   Buka menu **Storage** di Supabase Dashboard dan buat 2 bucket dengan akses **Public** (beserta policy `INSERT` & `SELECT` untuk user terautentikasi):
   - `payment-proofs` — menyimpan screenshot bukti transfer QRIS.
   - `avatars` — menyimpan foto profil pengguna.

3. **Aktifkan Supabase Realtime:**  
   Buka **Database → Replication** (atau jalankan SQL berikut) agar tabel `orders` mengirim event *real-time* ke halaman `/orders` dan `/admin`:
   ```sql
   alter publication supabase_realtime add table orders;
   ```

4. **Ubah Role User Menjadi Admin:**  
   Setelah mendaftar akun melalui `/register`, jalankan query berikut di **SQL Editor** Supabase untuk memberikan akses admin:
   ```sql
   update profiles
   set role = 'admin'
   where id = '<UUID-USER-ANDA>';
   ```

### Step 5 — Jalankan Server Development

```bash
npm run dev
```

Buka browser dan akses **[http://localhost:3000](http://localhost:3000)**.

---

## Deployment ke Vercel

1. Push repository ini ke akun **GitHub** Anda.
2. Buka [vercel.com](https://vercel.com), klik **Add New Project**, lalu import repository GitHub tersebut.
3. Pada bagian **Environment Variables**, tambahkan variabel berikut:

   | Key | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | URL proyek Supabase Anda |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon / Publishable Key Supabase Anda |

4. Klik **Deploy**. Setelah selesai, pastikan URL produksi Vercel juga ditambahkan ke **Authentication → URL Configuration (Site URL / Redirect URLs)** di Supabase Dashboard.

---

## Preview / Screenshot

> *Ganti placeholder gambar di bawah dengan tangkapan layar aplikasi Anda (misalnya disimpan di folder `docs/screenshots/`).*

| Halaman | Preview |
|---|---|
| **Landing Page (`/`)** | ![Landing Page](https://placehold.co/600x360/1C1715/F97316?text=Screenshot+Landing+Page) |
| **Katalog & Modal Pesan (`/menu`)** | ![Halaman Menu](https://placehold.co/600x360/1C1715/F97316?text=Screenshot+Menu+%26+Modal+Pesan) |
| **Checkout QRIS (`/checkout`)** | ![Checkout QRIS](https://placehold.co/600x360/1C1715/F97316?text=Screenshot+Checkout+QRIS) |
| **Dashboard Admin (`/admin`)** | ![Dashboard Admin](https://placehold.co/600x360/1C1715/F97316?text=Screenshot+Dashboard+Admin) |

---

## Informasi Warung & Credit

**Warung Seblak Ibu Mimin Aminah**
- **Alamat:** Jl. H. Salim No. 45A RT.03/RW.10, Kelapa 2 Tugu, Cimanggis, Depok 16451
- **Jam Operasional:** Setiap hari, 10.00 – 21.00 WIB
- **Kontak / WhatsApp:** [+62 882-0004-91576](https://wa.me/62882000491576)
- **Pembayaran:** QRIS (GoPay, OVO, DANA, ShopeePay, Mobile Banking)

### Tim Pengembang & Lisensi
Dikembangkan untuk proyek mata kuliah **Rekayasa Perangkat Lunak (RPL)** — Sistem Informasi Pemesanan & Manajemen UMKM **Nge-Seblak**.  
Proyek ini menggunakan lisensi **MIT** untuk keperluan pembelajaran dan pengembangan UMKM.

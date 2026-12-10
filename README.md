<div align="center">

<img src="./public/logo.png" alt="Logo Nge-Seblak" width="110" />

# Nge-Seblak — Warung Seblak Ibu Mimin Aminah

**Aplikasi Web Pemesanan Seblak Online Tanpa Login (Guest Checkout), Pembayaran QRIS, Antrean Dapur Real-Time, Dual Theme (Light & Dark Mode), & Manajemen UMKM Berbasis RBAC (Pemilik & Karyawan)**

[![Next.js](https://img.shields.io/badge/Next.js-13.5.1-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.3.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%26_Realtime-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://ngeseblak.vercel.app/)

**Live Demo:** [https://ngeseblak.vercel.app/](https://ngeseblak.vercel.app/)

</div>

---

## Ringkasan Proyek

**Nge-Seblak** adalah aplikasi web *full-stack* untuk mendigitalisasi operasional **Warung Seblak Ibu Mimin Aminah** (Cimanggis, Depok). Pelanggan dapat langsung memesan seblak secara online **tanpa perlu login atau membuat akun** (*Guest Checkout*), memilih paket & level pedas 0–5, menambahkan topping, mengisi **Atas Nama** dan **Nomor HP / WhatsApp**, membayar via QRIS, serta memantau antrean dapur secara *real-time*.

Di sisi internal warung, sistem menerapkan **Role-Based Access Control (RBAC)** dengan dua peran utama — **Pemilik** dan **Karyawan** — sesuai Use Case Diagram sistem Nge-Seblak. Karyawan difokuskan pada operasional harian (antrean dapur, verifikasi QRIS, update status masak, dan bantu pesanan *walk-in*), sedangkan Pemilik memiliki kendali penuh atas menu, stok bahan baku, laporan keuangan, serta pembuatan dan penghapusan akun karyawan.

---

## Peran Pengguna & Hak Akses (RBAC)

| Peran (`profiles.role`) | Login | Hak Akses & Fitur |
|---|---|---|
| **Pelanggan (Guest)** | Tidak perlu login | Akses `/`, `/menu`, `/cart`, `/checkout`, dan `/orders` (pelacakan antrean otomatis via `localStorage` & pencarian No. HP / No. Antrean). |
| **Karyawan** (`karyawan`) | `/login` | Akses **Antrean Dapur (`/admin`)** (verifikasi bukti QRIS, ubah status masak, hubungi WA pelanggan dengan pesan otomatis) serta halaman publik `/menu` & `/checkout` untuk membantu pesanan *walk-in*. Menu & rute khusus Pemilik disembunyikan dan diblokir otomatis dengan notifikasi toast penolakan. |
| **Pemilik** (`pemilik`, fallback `admin`) | `/login` | Akses penuh seluruh dashboard: **Antrean Dapur (`/admin`)**, **Kelola Menu & Harga (`/admin/menu`)**, **Stok Bahan Baku (`/admin/stok`)**, **Laporan & Catat Keuangan (`/admin/keuangan`)**, dan **Kelola Akun Karyawan (`/admin/karyawan`)**. |

---

## Fitur Utama

### 1. Dual Theme (Light & Dark Mode)
- **Light Mode (Default)**: Tampilan default bersih dan modern bernuansa **Warm Culinary Cream (`#FAF6F0`)** dan **Putih (`#FFFFFF`)** dengan kontras tegas pada **Header/Navbar & Footer gelap (`stone-900`)** serta card *Cara Pesan Mudah* bernuansa *Warm Charcoal*.
- **Dark Mode**: Tampilan gelap elegan (`#0D0A09` / `zinc-900`) dengan latar belakang foto *moody* seblak dan overlay gradasi gelap yang tajam.
- **Toggle Tema**: Tombol pergantian tema (ikon Matahari / Bulan) tersedia di **Navbar** maupun **Panel Dashboard**, dikelola menggunakan `next-themes` (`attribute="class"`, `defaultTheme="light"`).

### 2. Pemesanan Tanpa Login (Guest Checkout) — Sisi Pelanggan
- **Landing Page & Katalog Menu (`/`, `/menu`)**: Menampilkan **4 paket seblak** (*Seblak Original*, *Seblak Mie*, *Seblak Ceker*, *Seblak Komplit*) dan **8 variasi topping** (*Extra Sosis, Dumpling, Bakso, Telur, Kwetiau, Jamur Enoki, Kerupuk, Extra Makaroni*) yang diambil langsung dari Supabase.
- **Kustomisasi Pesanan Langsung**: Modal interaktif untuk memilih **Level Kepedasan (0–5)**, checkbox **Topping Tambahan**, **Catatan Khusus**, dan **Jumlah Porsi** tanpa hambatan *auth guard*.
- **Keranjang Belanja (Drawer & `/cart`)**: State keranjang persisten dengan Zustand (`+` / `−` jumlah porsi, hapus item, kosongkan keranjang, dan ringkasan biaya).
- **Checkout QRIS (`/checkout`)**:
  - Form wajib sebelum bayar: **Atas Nama Pesanan** (`customer_name`) dan **Nomor HP / WhatsApp** (`customer_phone`) dengan keterangan *"Untuk konfirmasi jika ada kendala pada pesanan"*.
  - Menampilkan QRIS GoPay Merchant statis serta upload screenshot bukti transfer ke bucket Supabase Storage `payment-proofs`.
  - Menyimpan pesanan ke tabel `orders` (`user_id: null`) dengan nomor antrean otomatis (`A-001`, dst.).
- **Pelacakan Antrean Real-Time (`/orders`)**:
  - Otomatis menampilkan daftar pesanan milik pelanggan berdasarkan ID pesanan yang tersimpan di **`localStorage`** browser pelanggan.
  - Pembaruan status otomatis melalui **Supabase Realtime** (`Menunggu Verifikasi → Diterima → Diproses → Siap → Selesai`) beserta indikator *"Ada X pesanan di depanmu"*.
  - Fitur **Cari Pesanan** berdasarkan **Nomor HP / WhatsApp** atau **Nomor Antrean** (misal `A-001`) agar pelanggan tetap bisa melacak pesanan meski berganti browser atau perangkat.

### 3. Dashboard Internal Berbasis RBAC (`/login` & `/admin/*`)
- **Login Pemilik & Karyawan (`/login`) & Proteksi RBAC (`middleware.ts` + `AdminShell.tsx`)**:
  - Halaman `/login` khusus staf internal (*Login Pemilik & Karyawan*) tanpa registrasi publik `/register` maupun `/profil`.
  - Di Navbar, tombol **Login Staf** berubah menjadi badge peran (**Pemilik** / **Karyawan**), tombol **Dashboard**, dan **Logout** setelah masuk.
  - Jika pengguna ber-role `karyawan` mencoba mengakses langsung URL `/admin/menu`, `/admin/stok`, `/admin/keuangan`, atau `/admin/karyawan`, sistem otomatis menampilkan toast `"Akses ditolak: halaman ini khusus Pemilik Warung"` dan mengalihkan kembali ke `/admin`.
- **Antrean Dapur, Verifikasi QRIS, & Kontak WhatsApp (`/admin`) — Pemilik & Karyawan**:
  - Menampilkan `customer_name` dan `customer_phone` pada setiap kartu pesanan disertai tombol tautan cepat **Chat WhatsApp (`https://wa.me/...`)** dengan format nomor internasional otomatis dan pesan konfirmasi siap kirim (`?text=...`).
  - Daftar pesanan urut **FIFO**, tab filter status (*Semua, Menunggu Verifikasi, Diproses/Dapur, Selesai*), filter tanggal (*Hari Ini / Semua*), modal **Lihat Bukti QRIS**, tombol aksi cepat (`ACC Pembayaran`, `Tolak`, `Mulai Masak`, `Siap Diambil`, `Selesai`), serta update otomatis via **Supabase Realtime**.
- **Kelola Menu & Topping (`/admin/menu`) — Khusus Pemilik**: CRUD penuh untuk paket seblak (`menus`) dan topping tambahan (`toppings`) beserta *toggle switch* status ketersediaan (`Tersedia` / `Habis`).
- **Manajemen Stok Bahan Baku (`/admin/stok`) — Khusus Pemilik**: Pantau sisa stok bahan (`ingredients`) dengan pemotongan stok otomatis saat pesanan masuk, badge peringatan **"Stok Menipis"** (`stock <= min_stock`), tombol cepat `+`/`−`, edit/restock, dan tambah bahan baru.
- **Laporan Keuangan (`/admin/keuangan`) — Khusus Pemilik**: Ringkasan **Total Pemasukan**, **Total Pengeluaran**, dan **Laba Bersih** dari tabel `financial_records`, filter periode (*Hari Ini, Minggu Ini, Bulan Ini, Semua*), serta modal **Catat Pengeluaran** manual.
- **Kelola Akun Karyawan (`/admin/karyawan` & `/api/admin/karyawan`) — Khusus Pemilik**:
  - API server-side berbasis `SUPABASE_SERVICE_ROLE_KEY` yang memverifikasi role `pemilik` (atau `admin`) di server (`403 Forbidden` untuk non-pemilik).
  - Fitur lihat daftar karyawan aktif, tambah akun karyawan baru (langsung terkonfirmasi di Supabase Auth + upsert `profiles` dengan `role: 'karyawan'` tanpa memutus sesi login Pemilik), serta hapus akun karyawan dengan dialog konfirmasi.

---

## Alur Aplikasi

### 1. Alur Pelanggan (Tanpa Login)
1. Pelanggan membuka **Beranda (`/`)** atau **Menu (`/menu`)**.
2. Memilih paket seblak, mengatur **Level Pedas (0–5)**, **Topping Tambahan**, **Catatan**, dan **Jumlah Porsi**, lalu klik **Tambah ke Keranjang**.
3. Membuka **Keranjang** (Drawer atau `/cart`) dan klik **Checkout QRIS** menuju `/checkout`.
4. Mengisi **Atas Nama Pesanan** (`customer_name`) dan **Nomor HP / WhatsApp** (`customer_phone`), melakukan scan QRIS, dan mengunggah screenshot bukti transfer.
5. Klik **Kirim Pesanan**: bukti diunggah ke `payment-proofs`, data tersimpan di `orders` (`user_id: null`) & `order_items`, stok bahan baku berkurang otomatis, dan ID pesanan disimpan ke `localStorage`.
6. Pelanggan diarahkan ke **`/orders` (Pesanan Saya)** untuk memantau nomor antrean (`A-001`, dst.) dan status masak secara *real-time* (atau mencari pesanan via No. HP / No. Antrean).

### 2. Alur Karyawan & Pemilik Warung
1. Staf klik **Login Staf** di Navbar (`/login`) dan masuk menggunakan email & password akun internal.
2. Sistem memverifikasi `profiles.role` (`pemilik`, `karyawan`, atau fallback `admin`) lalu mengarahkan ke **`/admin`**.
3. **Karyawan** mengelola antrean dapur real-time (verifikasi QRIS, ubah status masak, hubungi WA pembeli) dan dapat membuka `/menu` & `/checkout` untuk membantu pesanan *walk-in*.
4. **Pemilik** selain mengelola antrean dapur juga dapat mengelola menu & harga (`/admin/menu`), stok bahan (`/admin/stok`), laporan keuangan (`/admin/keuangan`), dan menambah/menghapus akun karyawan (`/admin/karyawan`).

---

## Tech Stack

| Kategori | Teknologi | Versi (`package.json`) |
|---|---|---|
| **Framework** | Next.js (App Router) | `13.5.1` |
| **Library UI** | React & React DOM | `18.2.0` |
| **Bahasa** | TypeScript | `5.2.2` |
| **Styling & Tema** | Tailwind CSS + `next-themes` + `tailwindcss-animate` | `3.3.3` / `^0.3.0` |
| **Komponen UI** | shadcn/ui (Radix UI) & Lucide Icons | `lucide-react ^0.446.0` |
| **State & Notifikasi** | Zustand & Sonner Toast | `zustand ^5.0.12`, `sonner ^1.5.0` |
| **Backend & Database** | Supabase (`@supabase/supabase-js`, `@supabase/ssr`) | `^2.58.0` / `^0.12.7` |
| **Hosting** | Vercel | Production Ready |

---

## Struktur Folder

> Catatan: Halaman publik `/register` dan `/profil` telah dihapus karena pelanggan dapat memesan langsung tanpa akun, sedangkan akun karyawan dikelola langsung oleh Pemilik melalui `/admin/karyawan`.

```text
nge-seblak/
├── app/
│   ├── layout.tsx                  # Root layout, ThemeProvider (default Light Mode), font & metadata
│   ├── globals.css                 # Variabel CSS Light Mode Warm Cream (:root) & Dark Mode (.dark)
│   ├── page.tsx                    # Landing page (Hero putih/moody, Cara Pesan Mudah, 4 Paket, 8 Topping, Tentang Kami)
│   ├── login/page.tsx              # Halaman Login Pemilik & Karyawan (redirect ke /admin)
│   ├── menu/page.tsx               # Katalog paket seblak, modal kustomisasi & sticky cart (tanpa login)
│   ├── cart/page.tsx               # Halaman ringkasan keranjang belanja
│   ├── checkout/page.tsx           # Guest Checkout (Nama & No. HP + QRIS + upload bukti transfer)
│   ├── orders/page.tsx             # Pelacakan pesanan via localStorage, Cari No. HP/Antrean & Realtime
│   ├── order/page.tsx              # Redirect otomatis ke /orders
│   ├── api/
│   │   └── admin/
│   │       └── karyawan/route.ts   # API GET/POST/DELETE akun karyawan (Service Role + verifikasi Pemilik)
│   └── admin/
│       ├── layout.tsx              # Layout & proteksi role staf (Pemilik / Karyawan)
│       ├── page.tsx                # Antrean Dapur, Verifikasi QRIS & Link WA pesan otomatis (Pemilik & Karyawan)
│       ├── menu/page.tsx           # CRUD Paket Menu Seblak & Topping (Khusus Pemilik)
│       ├── stok/page.tsx           # Manajemen stok bahan baku & peringatan menipis (Khusus Pemilik)
│       ├── keuangan/page.tsx       # Laporan pemasukan/pengeluaran & catat pengeluaran (Khusus Pemilik)
│       └── karyawan/page.tsx       # Kelola Akun Karyawan — tambah & hapus akun (Khusus Pemilik)
├── components/
│   ├── theme-provider.tsx          # Pembungkus ThemeProvider (next-themes)
│   ├── Navbar.tsx                  # Navbar Warm Charcoal, toggle Light/Dark, keranjang, Login Staf & badge role
│   ├── admin/
│   │   └── AdminShell.tsx          # Sidebar RBAC (filter menu Pemilik/Karyawan), proteksi rute & toggle tema
│   ├── app/
│   │   ├── app-shell.tsx           # Pembungkus layout global + Toaster Sonner adaptif tema
│   │   ├── cart-drawer.tsx         # Drawer keranjang belanja interaktif
│   │   └── site-footer.tsx         # Footer gelap elegan (stone-900 / black) informasi warung & lokasi
│   └── ui/                         # Komponen shadcn/ui (Button, Card, Dialog, Input, Switch, Tabs, dll.)
├── lib/
│   ├── auth/
│   │   └── roles.ts                # Helper RBAC (pemilik, karyawan, fallback admin & rute khusus pemilik)
│   ├── supabase/
│   │   ├── client.ts               # Supabase browser client (@supabase/ssr)
│   │   └── server.ts               # Supabase server client & admin client
│   ├── cart/store.ts               # Store keranjang belanja (Zustand + persist)
│   ├── guest-orders.ts             # Helper localStorage pesanan guest, format link WA otomatis & varian pencarian
│   ├── format.ts                   # Helper formatRupiah, getTodayWIB & label level pedas
│   └── utils.ts                    # Utility className (cn)
├── public/
│   ├── logo.png                    # Logo Nge-Seblak
│   ├── qris-merchant.jpeg          # Gambar QRIS GoPay Merchant
│   ├── bg1.png .. bg4.png          # Background section Landing Page (Dark Mode)
│   └── card-*.png                  # Aset gambar 4 paket seblak & 8 topping
├── middleware.ts                   # Proteksi RBAC /admin/* (staf) & blokir halaman khusus pemilik untuk karyawan
├── DESIGN.md                       # Dokumen desain arsitektur & alur bisnis aplikasi
└── package.json                    # Daftar dependensi & skrip proyek
```

---

## Panduan Instalasi & Cara Clone (Lokal)

### Prasyarat
- **Node.js** versi `18.x` atau lebih baru
- **npm** (atau `pnpm` / `yarn`)
- Akun **Supabase** (gratis di [supabase.com](https://supabase.com))

### Step 1 — Clone Repository

```bash
git clone https://github.com/andrejonatan/ngeseblak.git
cd ngeseblak
```

### Step 2 — Install Dependencies

```bash
npm install
```

### Step 3 — Konfigurasi Environment Variables

Buat file `.env.local` di root proyek, lalu isi dengan kredensial proyek Supabase Anda (**Supabase Dashboard → Project Settings → API**):

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

> **Catatan Keamanan:**
> - `SUPABASE_SERVICE_ROLE_KEY` bersifat **server-side only** (jangan diawali `NEXT_PUBLIC_`) dan digunakan khusus oleh endpoint `/api/admin/karyawan` agar Pemilik dapat membuat dan menghapus akun karyawan di Supabase Auth tanpa memutus sesi login Pemilik.
> - Aplikasi ini juga mendukung `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` sebagai *fallback* dari `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

### Step 4 — Setup Skema Database, RLS Guest & RBAC, Storage, & Realtime di Supabase

1. **Tabel Database (PostgreSQL):**
   Pastikan tabel berikut sudah dibuat beserta *trigger* (auto-generate `queue_number` harian format `A-001`, pengurangan stok otomatis saat `order_items` masuk, dan pencatatan pemasukan otomatis saat status pesanan menjadi `diterima`):
   - `profiles` (`id`, `full_name`, `email`, `role` [`'pemilik' | 'karyawan' | 'admin'`], `bio`, `avatar_url`, `created_at`)
   - `menus` (`id`, `name`, `description`, `price`, `image_url`, `is_available`, `created_at`)
   - `toppings` (`id`, `name`, `price`, `ingredient_id`, `is_available`)
   - `ingredients` (`id`, `name`, `stock`, `min_stock`, `unit`, `updated_at`)
   - `orders` (`id`, `user_id` **nullable**, `customer_name`, `customer_phone`, `queue_number`, `order_date`, `total_price`, `payment_proof_url`, `status`, `created_at`)
   - `order_items` (`id`, `order_id`, `menu_id`, `quantity`, `spicy_level`, `selected_toppings`, `notes`, `subtotal`)
   - `financial_records` (`id`, `type`, `amount`, `description`, `order_id`, `recorded_at`)

   Jika migrasi dari skema lama, jalankan SQL berikut di **SQL Editor** Supabase:
   ```sql
   alter table public.orders
     alter column user_id drop not null,
     add column if not exists customer_name text,
     add column if not exists customer_phone text;

   alter table public.profiles
     add column if not exists email text;
   ```

2. **Kebijakan RLS (Row Level Security) untuk Guest Checkout & RBAC:**
   - `menus` & `toppings`: `SELECT` publik (`anon` & `authenticated`); `INSERT`/`UPDATE`/`DELETE` khusus `profiles.role in ('pemilik', 'admin')`.
   - `orders` & `order_items`: `INSERT` & `SELECT` untuk `anon` dan `authenticated` (guest checkout & pelacakan `/orders`); `UPDATE` untuk staf (`profiles.role in ('pemilik', 'karyawan', 'admin')`).
   - `ingredients` & `financial_records`: pengelolaan khusus Pemilik (`profiles.role in ('pemilik', 'admin')`), serta izin eksekusi *trigger* `SECURITY DEFINER` untuk pemotongan stok & pencatatan pemasukan otomatis saat pesanan di-ACC.
   - `profiles`: pengguna terautentikasi dapat membaca profil miliknya sendiri (`auth.uid() = id`); pembuatan/penghapusan akun karyawan dikelola server-side melalui `SUPABASE_SERVICE_ROLE_KEY`.

3. **Storage Bucket `payment-proofs` (Public):**
   Buka **Storage** di Supabase Dashboard, buat bucket `payment-proofs` dengan akses **Public**, dan tambahkan policy `INSERT` & `SELECT` untuk `anon` serta `authenticated` agar pelanggan guest dapat mengunggah screenshot bukti QRIS.

4. **Aktifkan Supabase Realtime:**
   Jalankan SQL berikut (atau aktifkan melalui **Database → Replication**) agar tabel `orders` mengirim event *real-time* ke `/orders` dan `/admin`:
   ```sql
   alter publication supabase_realtime add table orders;
   ```

5. **Buat Akun Pemilik Warung:**
   Buat user Pemilik melalui **Supabase Dashboard → Authentication → Users → Add user**, lalu atur role-nya di **SQL Editor**:
   ```sql
   update profiles
   set role = 'pemilik'
   where id = '<UUID-USER-PEMILIK>';
   ```
   Setelah login sebagai Pemilik, akun **Karyawan** dapat dibuat dan dihapus langsung dari halaman **`/admin/karyawan`**.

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

   | Key | Value | Scope |
   |---|---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | URL proyek Supabase Anda | Client & Server |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon / Publishable Key Supabase Anda | Client & Server |
   | `SUPABASE_SERVICE_ROLE_KEY` | Service Role Key Supabase Anda (untuk API `/api/admin/karyawan`) | **Server Only** |

4. Klik **Deploy**. Setelah selesai, pastikan URL produksi Vercel juga ditambahkan ke **Authentication → URL Configuration (Site URL / Redirect URLs)** di Supabase Dashboard.

---

## Preview / Screenshot

| Halaman | Preview |
|---|---|
| **Landing Page (`/`)** | ![Landing Page](./docs/ss/landing-page.png) |
| **Katalog & Modal Pesan (`/menu`)** | ![Halaman Menu](./docs/ss/menu.png) |
| **Checkout QRIS (`/checkout`)** | ![Checkout QRIS](./docs/ss/checkout-qris.png) |
| **Dashboard Admin (`/admin`)** | ![Dashboard Admin](./docs/ss/admin-dashboard.png) |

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

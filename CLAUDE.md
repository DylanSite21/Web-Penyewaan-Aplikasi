# Sewa Aplikasi Web

## Deskripsi Proyek

Sewa Aplikasi Web adalah platform berbasis web yang memungkinkan pengguna menyewa berbagai aplikasi digital yang disediakan oleh administrator. Sistem mengelola proses pemilihan aplikasi, pembayaran, verifikasi, aktivasi akses, perpanjangan masa sewa, hingga pengelolaan status penyewaan secara otomatis.

Proyek ini dikembangkan menggunakan:

- Next.js (TypeScript)
- MySQL (XAMPP)
- Prisma ORM
- Tailwind CSS
- Authentication & Authorization
- Role-Based Access Control (RBAC)

---

# Tujuan Sistem

Membangun platform penyewaan aplikasi yang memungkinkan:

1. Admin mengelola aplikasi yang tersedia.
2. User menyewa aplikasi secara online.
3. Sistem mengatur masa aktif penyewaan secara otomatis.
4. User dapat mengakses aplikasi hanya selama masa sewa masih aktif.
5. Admin dapat memverifikasi pembayaran dan mengelola transaksi.
6. User dapat memperpanjang masa sewa aplikasi kapan saja.

---

# Role Pengguna

## Admin

Admin bertugas mengelola aplikasi, pembayaran, dan penyewaan.

### Hak Akses Admin

#### Dashboard

- Melihat total user
- Melihat total aplikasi
- Melihat total transaksi
- Melihat total pendapatan
- Melihat jumlah penyewaan aktif dan expired

#### Manajemen Aplikasi

- Menambahkan aplikasi beserta pilihan harga dan durasi
- Melihat detail aplikasi
- Mengubah data aplikasi
- Menghapus aplikasi

#### Manajemen Penyewaan

- Melihat seluruh transaksi
- Memverifikasi pembayaran
- Mengubah status penyewaan
- Mengaktifkan akses aplikasi
- Mengelola perpanjangan sewa

#### Manajemen User

- Melihat daftar user
- Melihat riwayat penyewaan user

---

## User

User dapat melihat dan menyewa aplikasi yang tersedia.

### Hak Akses User

#### Dashboard

- Melihat aplikasi aktif
- Melihat aplikasi expired
- Melihat riwayat transaksi
- Melihat notifikasi

#### Aplikasi

- Melihat daftar aplikasi
- Melihat detail aplikasi beserta pilihan durasi dan harga
- Mencari aplikasi berdasarkan nama
- Memfilter aplikasi berdasarkan kategori

#### Keranjang (Cart)

- Menambahkan aplikasi ke keranjang (beserta pilihan durasi)
- Melihat isi keranjang
- Menghapus aplikasi dari keranjang

#### Penyewaan

- Menyewa aplikasi (checkout dari keranjang)
- Melihat status penyewaan
- Melihat aplikasi aktif
- Melihat riwayat penyewaan
- Memperpanjang masa sewa

---

# Authentication & Authorization

## Authentication

- Register
- Login
- Logout

## Authorization

- User wajib login sebelum mengakses sistem.
- User tidak dapat mengakses halaman admin.
- Admin memiliki akses penuh terhadap fitur manajemen.
- Proteksi route menggunakan middleware.

---

# Struktur Data Aplikasi

Setiap aplikasi memiliki informasi berikut:

- Nama aplikasi
- Deskripsi
- Thumbnail
- Kategori
- Link aplikasi
- Status aktif/nonaktif
- Tanggal dibuat
- Tanggal diperbarui
- Pilihan harga & durasi (dikelola di tabel `ApplicationPricing`)

---

# Kategori Aplikasi

Contoh kategori aplikasi:

- Productivity
- Education
- Business
- Design
- Development
- Marketing
- Finance

---

# Durasi Penyewaan

Setiap aplikasi dapat memiliki beberapa pilihan durasi sewa dengan harga yang berbeda-beda, dikelola melalui tabel `ApplicationPricing`:

| Durasi  | Keterangan     |
| ------- | -------------- |
| 7 Hari  | Paket Mingguan |
| 30 Hari | Paket Bulanan  |
| 90 Hari | Paket 3 Bulan  |

> Harga setiap durasi diatur secara terpisah per aplikasi oleh admin.

---

# Alur Penyewaan Aplikasi

## 1. Pilih Aplikasi

User memilih aplikasi, memilih durasi sewa, dan menambahkannya ke keranjang.

## 2. Checkout

User melakukan checkout dari keranjang. Sistem membuat record **Order** beserta **OrderItems** untuk setiap aplikasi dalam keranjang.

## 3. Pembayaran

User melakukan pembayaran sesuai total nominal yang ditampilkan sistem (berdasarkan total semua OrderItems).

## 4. Upload Bukti Pembayaran

User mengunggah bukti pembayaran yang terhubung ke Order.

Format yang didukung:

- JPG
- JPEG
- PNG

## 5. Verifikasi Pembayaran

Admin memeriksa bukti pembayaran.

### Jika Valid

- Status payment menjadi SUCCESS
- Sistem secara otomatis membuat record **Rental** untuk setiap OrderItem
- Penyewaan diaktifkan

### Jika Tidak Valid

- Status payment menjadi REJECTED
- User diminta mengunggah ulang bukti pembayaran
- Record payment baru dibuat (satu order bisa memiliki lebih dari satu percobaan payment)

## 6. Aktivasi Akses

Setelah pembayaran diverifikasi:

- Link aplikasi muncul pada dashboard user.
- User dapat mengakses aplikasi yang disewa.

## 7. Masa Sewa Berakhir

Jika tanggal sewa berakhir:

- Status Rental berubah menjadi EXPIRED secara otomatis.
- Link aplikasi dinonaktifkan.
- Riwayat penyewaan tetap tersimpan.

## 8. Perpanjangan Sewa

User dapat memperpanjang masa sewa dengan:

- Memilih durasi baru
- Melakukan pembayaran ulang (membuat Order baru)
- Menunggu verifikasi admin
- Sistem membuat record **Rental baru** (riwayat rental lama tetap tersimpan)

---

# Status Penyewaan (Rental)

| Status  | Deskripsi                      |
| ------- | ------------------------------ |
| PENDING | Menunggu verifikasi pembayaran |
| ACTIVE  | Penyewaan aktif                |
| EXPIRED | Masa sewa telah habis          |

---

# Status Pembayaran (Payment)

| Status   | Deskripsi                        |
| -------- | -------------------------------- |
| PENDING  | Menunggu verifikasi admin        |
| SUCCESS  | Pembayaran berhasil diverifikasi |
| REJECTED | Pembayaran ditolak admin         |

---

# Sistem Notifikasi

User akan menerima notifikasi ketika:

- Pembayaran berhasil diverifikasi
- Pembayaran ditolak
- Penyewaan berhasil diaktifkan
- Masa sewa akan segera berakhir (H-3)
- Masa sewa telah berakhir

---

# Fitur Cart

Cart digunakan agar user dapat:

- Menyimpan beberapa aplikasi (beserta pilihan durasi) sebelum checkout
- Melakukan pembayaran beberapa aplikasi sekaligus dalam satu Order
- Mengelola daftar aplikasi yang ingin disewa

---

# Mekanisme Expired Otomatis

Sistem akan melakukan pengecekan tanggal berakhir penyewaan.

Jika tanggal saat ini melewati `endDate` pada Rental:

- Status Rental otomatis berubah menjadi EXPIRED
- Link akses aplikasi dinonaktifkan

Proses dapat dilakukan menggunakan:

- Cron Job
- Scheduled Task
- Server-side validation saat user membuka dashboard

---

# Struktur Database

## Users

Menyimpan data pengguna.

### Field

| Field     | Tipe     | Keterangan   |
| --------- | -------- | ------------ |
| id        | Int      | Primary Key  |
| name      | String   |              |
| email     | String   | Unique       |
| password  | String   | Hashed       |
| role      | Enum     | ADMIN / USER |
| createdAt | DateTime |              |
| updatedAt | DateTime |              |

---

## Applications

Menyimpan data aplikasi.

### Field

| Field       | Tipe     | Keterangan            |
| ----------- | -------- | --------------------- |
| id          | Int      | Primary Key           |
| name        | String   |                       |
| description | String   |                       |
| category    | String   |                       |
| thumbnail   | String   | Path/URL gambar       |
| appLink     | String   | Link akses aplikasi   |
| isActive    | Boolean  | Status aktif/nonaktif |
| createdAt   | DateTime |                       |
| updatedAt   | DateTime |                       |

---

## ApplicationPricing

Menyimpan pilihan harga dan durasi per aplikasi.

### Field

| Field         | Tipe     | Keterangan                  |
| ------------- | -------- | --------------------------- |
| id            | Int      | Primary Key                 |
| applicationId | Int      | Foreign Key → Applications  |
| duration      | Int      | Durasi dalam hari (7/30/90) |
| price         | Decimal  | Harga untuk durasi tersebut |
| createdAt     | DateTime |                             |
| updatedAt     | DateTime |                             |

---

## Cart

Menyimpan aplikasi yang ditambahkan ke keranjang oleh user.

### Field

| Field                | Tipe     | Keterangan                       |
| -------------------- | -------- | -------------------------------- |
| id                   | Int      | Primary Key                      |
| userId               | Int      | Foreign Key → Users              |
| applicationPricingId | Int      | Foreign Key → ApplicationPricing |
| createdAt            | DateTime |                                  |

---

## Orders

Menyimpan data order (checkout) yang dibuat user.

### Field

| Field       | Tipe     | Keterangan          |
| ----------- | -------- | ------------------- |
| id          | Int      | Primary Key         |
| userId      | Int      | Foreign Key → Users |
| totalAmount | Decimal  | Total harga order   |
| createdAt   | DateTime |                     |
| updatedAt   | DateTime |                     |

---

## OrderItems

Menyimpan detail item dalam setiap order.

### Field

| Field                | Tipe     | Keterangan                          |
| -------------------- | -------- | ----------------------------------- |
| id                   | Int      | Primary Key                         |
| orderId              | Int      | Foreign Key → Orders                |
| applicationPricingId | Int      | Foreign Key → ApplicationPricing    |
| price                | Decimal  | Harga saat order dibuat (snapshot)  |
| duration             | Int      | Durasi saat order dibuat (snapshot) |
| createdAt            | DateTime |                                     |

---

## Payments

Menyimpan data pembayaran per order. Satu order dapat memiliki lebih dari satu payment (jika ditolak dan diupload ulang).

### Field

| Field        | Tipe     | Keterangan               |
| ------------ | -------- | ------------------------ |
| id           | Int      | Primary Key              |
| orderId      | Int      | Foreign Key → Orders     |
| amount       | Decimal  | Nominal pembayaran       |
| paymentProof | String   | Path/URL bukti bayar     |
| status       | Enum     | PENDING/SUCCESS/REJECTED |
| createdAt    | DateTime |                          |
| updatedAt    | DateTime |                          |

---

## Rentals

Menyimpan data penyewaan aktif per aplikasi. Dibuat otomatis setelah payment SUCCESS.
Perpanjangan sewa akan membuat record Rental baru.

### Field

| Field         | Tipe     | Keterangan                 |
| ------------- | -------- | -------------------------- |
| id            | Int      | Primary Key                |
| userId        | Int      | Foreign Key → Users        |
| orderItemId   | Int      | Foreign Key → OrderItems   |
| applicationId | Int      | Foreign Key → Applications |
| startDate     | DateTime | Tanggal mulai sewa         |
| endDate       | DateTime | Tanggal berakhir sewa      |
| status        | Enum     | PENDING/ACTIVE/EXPIRED     |
| createdAt     | DateTime |                            |
| updatedAt     | DateTime |                            |

---

## Notifications

Menyimpan notifikasi untuk setiap user.

### Field

| Field     | Tipe     | Keterangan                     |
| --------- | -------- | ------------------------------ |
| id        | Int      | Primary Key                    |
| userId    | Int      | Foreign Key → Users            |
| title     | String   | Judul notifikasi               |
| message   | String   | Isi pesan notifikasi           |
| isRead    | Boolean  | Status sudah dibaca atau belum |
| createdAt | DateTime |                                |

---

# Relasi Database

```
Users
├── Notifications
├── Cart → ApplicationPricing
├── Orders
│     ├── OrderItems → ApplicationPricing → Applications
│     └── Payments
└── Rentals → Applications
```

## Ringkasan Relasi

| Relasi                            | Tipe        |
| --------------------------------- | ----------- |
| Users → Cart                      | One to Many |
| Users → Orders                    | One to Many |
| Users → Rentals                   | One to Many |
| Users → Notifications             | One to Many |
| Applications → ApplicationPricing | One to Many |
| ApplicationPricing → Cart         | One to Many |
| ApplicationPricing → OrderItems   | One to Many |
| Orders → OrderItems               | One to Many |
| Orders → Payments                 | One to Many |
| OrderItems → Rentals              | One to One  |

---

# Teknologi yang Digunakan

Frontend:

- Next.js
- TypeScript
- Tailwind CSS

Backend:

- Next.js API Routes

Database:

- MySQL
- Prisma ORM

Authentication:

- NextAuth/Auth.js

Deployment:

- Vercel
- VPS (Opsional)

---

# Future Development

Fitur yang dapat dikembangkan di masa depan:

- Payment Gateway (Midtrans/Xendit)
- Email Notification
- WhatsApp Notification
- Rating dan Review Aplikasi
- Promo dan Voucher
- Dark Mode
- Multi Admin
- Laporan Keuangan

---

# Struktur Folder Proyek

```
my-app/
├── app/
│     ├── (auth)/
│     │     ├── login/
│     │     │     └── page.tsx
│     │     └── register/
│     │           └── page.tsx
│     ├── (user)/
│     │     ├── dashboard/
│     │     │     └── page.tsx
│     │     ├── apps/
│     │     │     ├── page.tsx
│     │     │     └── [id]/
│     │     │           └── page.tsx
│     │     ├── cart/
│     │     │     └── page.tsx
│     │     └── rentals/
│     │           └── page.tsx
│     ├── (admin)/
│     │     ├── dashboard/
│     │     │     └── page.tsx
│     │     ├── applications/
│     │     │     └── page.tsx
│     │     ├── orders/
│     │     │     └── page.tsx
│     │     └── users/
│     │           └── page.tsx
│     └── api/
│           ├── auth/
│           ├── applications/
│           ├── cart/
│           ├── orders/
│           ├── payments/
│           ├── rentals/
│           └── notifications/
├── components/
│     ├── ui/           ← komponen umum (Button, Input, Modal, dll)
│     ├── admin/        ← komponen khusus admin
│     └── user/         ← komponen khusus user
├── lib/
│     ├── prisma.ts     ← Prisma client instance
│     ├── auth.ts       ← konfigurasi NextAuth
│     └── utils.ts      ← helper functions
├── prisma/
│     ├── schema.prisma
│     └── migrations/
├── middleware.ts        ← proteksi route RBAC
├── CLAUDE.md
├── .env
└── package.json
```

---

# Konvensi Kode

## Penamaan

- **Variabel & fungsi** — `camelCase` (contoh: `startDate`, `getUserById`)
- **Komponen React** — `PascalCase` (contoh: `AppCard`, `PaymentModal`)
- **File komponen** — `PascalCase.tsx` (contoh: `AppCard.tsx`)
- **File API route & lib** — `kebab-case` atau `camelCase` (contoh: `auth.ts`, `prisma.ts`)
- **Field database (Prisma)** — `camelCase` sesuai konvensi Prisma

## TypeScript

- Selalu gunakan TypeScript, hindari `any`
- Definisikan tipe/interface untuk setiap props komponen dan response API
- Letakkan types di dalam file yang menggunakannya, atau di file `types.ts` jika dipakai bersama

## Komponen

- Gunakan **functional component** dengan hooks
- Pisahkan logic ke custom hooks jika komponen terlalu kompleks
- Gunakan **Server Component** by default di Next.js App Router; tambahkan `"use client"` hanya jika diperlukan

## API Routes

- Semua API route ada di `app/api/`
- Selalu validasi input di sisi server
- Gunakan HTTP status code yang sesuai (200, 201, 400, 401, 403, 404, 500)
- Format response konsisten:

```ts
// Success
{ success: true, data: {...} }

// Error
{ success: false, message: "Pesan error" }
```

## Prisma

- Selalu gunakan satu instance Prisma client dari `lib/prisma.ts`
- Jangan buat instance Prisma baru di luar file tersebut

---

# Perintah Penting

## Development

```bash
# Jalankan development server
npm run dev

# Build production
npm run build

# Jalankan production server
npm start
```

## Database (Prisma)

```bash
# Buat dan jalankan migrasi baru
npx prisma migrate dev --name nama_migrasi

# Jalankan migrasi di production
npx prisma migrate deploy

# Reset database (hati-hati: hapus semua data)
npx prisma migrate reset

# Buka Prisma Studio (GUI database)
npx prisma studio

# Generate Prisma client setelah ubah schema
npx prisma generate
```

## Utilitas

```bash
# Install dependencies
npm install

# Tambah dependency baru
npm install nama-package

# Cek error TypeScript
npx tsc --noEmit
```

---

# Environment Variables

Buat file `.env` di root proyek dengan variabel berikut:

```env
# Database
DATABASE_URL="mysql://root:@localhost:3306/sewa_aplikasi"

# NextAuth
NEXTAUTH_SECRET="isi-dengan-random-string"
NEXTAUTH_URL="http://localhost:3000"
```

> Jangan pernah commit file `.env` ke repository. Pastikan `.env` sudah ada di `.gitignore`.

---

# Middleware & Proteksi Route

File `middleware.ts` di root proyek bertugas memproteksi route berdasarkan role:

- Route `/admin/*` — hanya bisa diakses oleh role `ADMIN`
- Route `/(user)/*` — hanya bisa diakses oleh user yang sudah login
- Route `/(auth)/*` — redirect ke dashboard jika sudah login

# Syahdan Store

Marketplace game digital berbahasa Indonesia dengan mata uang Rupiah (`Rp`), dibangun menggunakan **Next.js (App Router, TypeScript)**, **Tailwind CSS**, dan **Supabase (PostgreSQL + Auth + RLS)**.

## Cara Menjalankan Proyek

1. **Instal dependensi**:
   ```bash
   npm install
   ```

2. **Konfigurasi environment**:
   Salin `.env.example` menjadi `.env.local` di root folder `syahdan-gamestore/`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
   > Jangan pernah menggunakan atau mengekspos `service_role` key di kode aplikasi. Seluruh keamanan ditangani oleh Row Level Security (RLS) di PostgreSQL.

3. **Jalankan server pengembangan**:
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000).

4. **Build produksi**:
   ```bash
   npm run build
   npm run start
   ```

## Catatan Skema Database

- **Pengguna & Peran (`users`, `roles`, `user_roles`)**:
  - Tabel `users` menggantikan `profiles` dengan primary key `user_id` (tanpa kolom `email` dan `role`).
  - Email pengguna diambil dari `supabase.auth.getUser()` pada halaman `/profile`.
  - Peran bersifat many-to-many melalui `user_roles` (`player` / `admin`).
- **Gambar Game (`game_pictures`)**:
  - `games` tidak lagi memiliki kolom `cover_url`.
  - Gambar diambil dari `game_pictures` (`cover`, `banner`, `screenshot`, `is_primary`). Jika belum ada gambar atau gagal dimuat, aplikasi menampilkan placeholder gradien + inisial judul game.
- **View `v_game_sales` (Opsional)**:
  - Baris **Terlaris** di beranda membaca view `v_game_sales(game_id, sales_count)`. Jika view ini belum dibuat di database, baris **Terlaris** otomatis disembunyikan tanpa error.

## Cara Menjadikan Akun Sebagai Admin

1. Pastikan akun sudah mendaftar lewat `/register` (sehingga barisnya ada di tabel `users`).
2. Cek `user_id` akun tersebut di **Supabase Dashboard → Table Editor → `users`**, dan cek `role_id` untuk `'admin'` di tabel `roles`.
3. Tambahkan baris baru ke tabel `user_roles` (via Table Editor atau SQL Editor):
   ```sql
   INSERT INTO public.user_roles (user_id, role_id)
   SELECT u.user_id, r.role_id
   FROM public.users u, public.roles r
   WHERE u.username = 'username_anda' AND r.role_name = 'admin';
   ```

## Daftar Halaman

### Sisi Pemain (Player)
- `/` — Beranda: hero carousel game unggulan, baris horizontal (*Game Terbaik*, *Baru Dirilis*, *Game Gratis*, *Terlaris*, per genre), chip genre, dan *Rekomendasi untuk Anda*.
- `/store` — Katalog game lengkap dengan pencarian, filter collapsible/bottom-sheet (genre multi-select, developer, publisher, slider harga, gratis saja, belum dimiliki), pengurutan, dan pagination.
- `/games/[id]` — Detail game, hero banner, galeri screenshot + lightbox, info rilis/developer/publisher, kotak beli sticky, rating `v_game_ratings`, ulasan pemilik, serta rekomendasi developer & genre sama.
- `/cart` — Keranjang belanja, pemilihan metode pembayaran (`QRIS`, `Transfer`, `E-Wallet`, `Credit Card`), dan checkout atomik via `rpc('checkout_cart')`.
- `/library` — Koleksi game yang sudah dimiliki beserta tanggal perolehan dan pencarian.
- `/wishlist` — Daftar keinginan dengan aksi hapus dan *Pindahkan ke keranjang*.
- `/orders` & `/orders/[id]` — Riwayat pesanan dan detail transaksi (`v_order_totals`).
- `/friends` — Tab Teman, Permintaan Masuk, Terkirim, serta tambah teman via username.
- `/profile` — Profil akun, email dari Auth, statistik `v_player_stats`, serta edit `username` & `avatar_url`.
- `/login` & `/register` — Autentikasi email & kata sandi dengan layout split showcase.

### Panel Admin (`/admin`, khusus role `admin`)
- `/admin` — Dashboard statistik, grafik pendapatan bulanan, top 5 terlaris, top rating, laporan penjualan & ekspor CSV.
- `/admin/games` — CRUD game (termasuk multi-select genre & toggle `is_active`).
- `/admin/pictures` — CRUD `game_pictures` (cover/banner/screenshot + `is_primary`).
- `/admin/developers`, `/admin/publishers`, `/admin/genres` — CRUD entitas katalog.
- `/admin/players` — Daftar pengguna & edit `username` / `avatar_url`.
- `/admin/roles` & `/admin/user-roles` — CRUD peran & penetapan peran ke pengguna.
- `/admin/library`, `/admin/friendships` — Kelola kepemilikan game manual & pertemanan.
- `/admin/orders`, `/admin/payments`, `/admin/carts`, `/admin/wishlists`, `/admin/reviews` — Kelola transaksi, pembayaran, keranjang, wishlist, dan moderasi ulasan.

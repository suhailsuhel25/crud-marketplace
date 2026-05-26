# SupaMarket - Modern Supabase Marketplace

> [!IMPORTANT]
> **Database Credentials & Password:**
> * `pw=FnUIepNUYTTVQNoC`
> * `supabase_url=https://bzfehsfluhsuoaeccten.supabase.co`
> * `supabase_key=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ6ZmVoc2ZsdWhzdW9hZWNjdGVuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk3OTUxNjEsImV4cCI6MjA5NTM3MTE2MX0.IF7T1kGN2w1uDuggWMRj06oIRvoy7UfXuQNrZc3R-V4`

Projek ini adalah versi tingkat lanjut dari aplikasi toko belanja digital (**SupaMarket**) yang lengkap dengan fitur **Order Management, Payment Gateway Simulation, & Transaction Validation** menggunakan Supabase.

---

## 🚀 Fitur Alur Pembelian & Pembayaran
1. **Billing Details**: Setelah menekan tombol checkout di keranjang belanja, pembeli mengisi Nama Lengkap, Email, dan memilih Metode Pembayaran.
2. **Pending Transaction**: Sistem membuat rekam data baru di tabel `orders` dengan status `Pending Payment`, serta mencatat detail item belanjaan di tabel `order_items`.
3. **Simulated Payment Gateway**: Menampilkan halaman pembayaran interaktif sesuai pilihan:
   - **QRIS**: Menampilkan gambar kode QR simulasi pembayaran.
   - **Virtual Account (VA)**: Menampilkan nomor rekening bank virtual kustom.
   - **Credit Card**: Menampilkan formulir input kartu kredit simulasi.
4. **Validation Check**: Menekan tombol pembayaran akan memicu status loading simulasi verifikasi (*"Verifying transaction payment..."*). 
5. **Fulfillment Success**: Jika sukses, status transaksi di database diubah menjadi `Paid`, stok produk di tabel `products` secara otomatis dipotong sesuai jumlah pembelian, keranjang dikosongkan, dan struk digital belanja diterbitkan.
6. **Seller Sales Orders**: Penjual dapat melihat seluruh riwayat transaksi di tab **Sales Orders** pada Seller Console, menghapus log transaksi, serta memvalidasi pembayaran secara manual jika status order masih tertunda (*Pending*).

---

## 🛠️ Panduan Migrasi Database Supabase SQL Editor

Silakan jalankan perintah SQL berikut di dashboard editor SQL Supabase Anda untuk mempersiapkan ketiga tabel yang saling terhubung:

```sql
-- 1. Buat Tabel Produk
create table products (
  id bigint generated always as identity primary key,
  name text not null,
  description text,
  price numeric not null,
  stock integer not null default 10,
  image_url text,
  category text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Buat Tabel Orders (Transaksi Utama)
create table orders (
  id bigint generated always as identity primary key,
  buyer_name text not null,
  buyer_email text not null,
  payment_method text not null,
  total_amount numeric not null,
  status text not null default 'Pending Payment',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Buat Tabel Order Items (Detail Item Terbeli)
create table order_items (
  id bigint generated always as identity primary key,
  order_id bigint references orders(id) on delete cascade not null,
  product_id bigint references products(id) on delete set null,
  product_name text not null,
  price numeric not null,
  quantity integer not null
);

-- 4. Masukkan data contoh (Seed data produk awal)
insert into products (name, description, price, stock, image_url, category) values
('Studio Headphones', 'High-fidelity audio monitoring with active noise canceling and memory foam earcups.', 199.99, 15, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60', 'Electronics'),
('Mechanical Keyboard', 'Compact 75% layout with hot-swappable tactile brown switches and RGB backlighting.', 89.50, 8, 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=60', 'Electronics'),
('Minimalist Smart Watch', 'Track workouts, sleep, and notifications with a sleek 5-day battery life aluminum case.', 149.00, 12, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60', 'Electronics'),
('Water-Resistant Backpack', 'Ergonomic commuter pack with dedicated 16-inch laptop compartment and hidden pockets.', 65.00, 20, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&auto=format&fit=crop&q=60', 'Fashion'),
('Premium Leather Journal', 'Handcrafted top-grain leather cover with 200 pages of thick, ink-friendly cream paper.', 24.99, 25, 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&auto=format&fit=crop&q=60', 'Digital');
```

---

## 📂 Struktur Berkas Project

```text
crud/
├── index.html     # Layout Storefront, Cart, Checkout Modal Multi-step, Seller Dashboard
├── style.css      # Custom styling, Orbs, Simulator Layout, Receipt, & Table
├── app.js         # Relasi Supabase (products, orders, order_items), Checkout, Payment Verification
└── readme.md      # Panduan setup & data SQL untuk Supabase
```
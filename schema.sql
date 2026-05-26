-- Database schema migrations for SupaMarket

-- 1. Create products table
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

-- 2. Create orders table (main transactions log)
create table orders (
  id bigint generated always as identity primary key,
  buyer_name text not null,
  buyer_email text not null,
  payment_method text not null,
  total_amount numeric not null,
  status text not null default 'Pending Payment',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Create order items table (relation mapping items to order)
create table order_items (
  id bigint generated always as identity primary key,
  order_id bigint references orders(id) on delete cascade not null,
  product_id bigint references products(id) on delete set null,
  product_name text not null,
  price numeric not null,
  quantity integer not null
);

-- 4. Seed initial products data with premium stock images
insert into products (name, description, price, stock, image_url, category) values
('Studio Headphones', 'High-fidelity audio monitoring with active noise canceling and memory foam earcups.', 199.99, 15, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60', 'Electronics'),
('Mechanical Keyboard', 'Compact 75% layout with hot-swappable tactile brown switches and RGB backlighting.', 89.50, 8, 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=60', 'Electronics'),
('Minimalist Smart Watch', 'Track workouts, sleep, and notifications with a sleek 5-day battery life aluminum case.', 149.00, 12, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60', 'Electronics'),
('Water-Resistant Backpack', 'Ergonomic commuter pack with dedicated 16-inch laptop compartment and hidden pockets.', 65.00, 20, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&auto=format&fit=crop&q=60', 'Fashion'),
('Premium Leather Journal', 'Handcrafted top-grain leather cover with 200 pages of thick, ink-friendly cream paper.', 24.99, 25, 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&auto=format&fit=crop&q=60', 'Digital');

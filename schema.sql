-- Create Users Table
CREATE TABLE IF NOT EXISTS public.users (
    uid TEXT PRIMARY KEY,
    email TEXT,
    full_name TEXT,
    phone TEXT,
    avatar_url TEXT,
    role TEXT DEFAULT 'customer',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create Products Table
CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    price NUMERIC NOT NULL,
    original_price NUMERIC,
    discount TEXT,
    weight TEXT,
    image TEXT,
    category TEXT,
    in_stock BOOLEAN DEFAULT TRUE,
    rating NUMERIC DEFAULT 5.0
);

-- Create Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    icon TEXT,
    color TEXT
);

-- Create Orders Table
CREATE TABLE IF NOT EXISTS public.orders (
    id TEXT PRIMARY KEY,
    customer_id TEXT,
    rider_id TEXT,
    customer_name TEXT,
    customer_phone TEXT,
    items JSONB,
    total_amount NUMERIC,
    address TEXT,
    landmark TEXT,
    notes TEXT,
    payment_method TEXT,
    payment_id TEXT,
    payment_status TEXT DEFAULT 'pending',
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create Addresses Table
CREATE TABLE IF NOT EXISTS public.addresses (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    name TEXT,
    phone TEXT,
    address_line TEXT,
    landmark TEXT,
    type TEXT,
    is_default BOOLEAN DEFAULT FALSE
);

-- Create Riders Table
CREATE TABLE IF NOT EXISTS public.riders (
    id TEXT PRIMARY KEY,
    status TEXT DEFAULT 'idle',
    current_latitude NUMERIC,
    current_longitude NUMERIC,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create Notifications Table
CREATE TABLE IF NOT EXISTS public.notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    title TEXT,
    message TEXT,
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create Store Settings Table
CREATE TABLE IF NOT EXISTS public.store_settings (
    id INT PRIMARY KEY,
    store_name TEXT,
    store_lat NUMERIC,
    store_lng NUMERIC,
    store_address TEXT,
    min_order_value NUMERIC,
    base_delivery_fee NUMERIC,
    store_status TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default store settings (Row ID 1 is required for the app to function)
INSERT INTO public.store_settings (id, store_name, store_lat, store_lng, store_address, min_order_value, base_delivery_fee, store_status)
VALUES (1, 'Captain Bro', 17.9689, 79.5941, 'Chowrasta, Warangal', 150.00, 30.00, 'open')
ON CONFLICT (id) DO NOTHING;

-- --------------------------------------------------------
-- Security & Permissions (Development Mode)
-- --------------------------------------------------------

-- 1. Grant access to the tables for Supabase APIs
GRANT ALL ON TABLE public.users TO anon, authenticated;
GRANT ALL ON TABLE public.products TO anon, authenticated;
GRANT ALL ON TABLE public.categories TO anon, authenticated;
GRANT ALL ON TABLE public.orders TO anon, authenticated;
GRANT ALL ON TABLE public.addresses TO anon, authenticated;
GRANT ALL ON TABLE public.riders TO anon, authenticated;
GRANT ALL ON TABLE public.notifications TO anon, authenticated;
GRANT ALL ON TABLE public.store_settings TO anon, authenticated;

-- 2. Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.riders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;

-- 3. Create permissive policies for development (Allows anyone to read/write)
-- WARNING: These should be locked down before going to production!
-- Note: Since the app currently uses Firebase Auth, Supabase sees all requests as 'anon'. 
-- To enforce strict RLS below, you must integrate Firebase Custom JWTs with Supabase.
-- For now, we leave the permissive policies active so the app functions.

CREATE POLICY "Allow All Users" ON public.users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All Products" ON public.products FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All Categories" ON public.categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All Orders" ON public.orders FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All Addresses" ON public.addresses FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All Riders" ON public.riders FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All Notifications" ON public.notifications FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All Store Settings" ON public.store_settings FOR ALL USING (true) WITH CHECK (true);

/*
-- ==========================================
-- PRODUCTION RLS POLICIES (Firebase JWT Required)
-- ==========================================
-- Once Firebase JWTs are passed to Supabase via `supabase.auth.setSession()`, 
-- you can delete the "Allow All" policies above and use these:

-- Products & Categories (Public Read, Admin Write)
CREATE POLICY "Public read products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Public read categories" ON public.categories FOR SELECT USING (true);

-- Orders (Users read/write their own, Admins read all)
CREATE POLICY "Users manage own orders" ON public.orders 
  FOR ALL USING (auth.uid()::text = customer_id) WITH CHECK (auth.uid()::text = customer_id);

-- Addresses (Users manage own)
CREATE POLICY "Users manage own addresses" ON public.addresses 
  FOR ALL USING (auth.uid()::text = user_id) WITH CHECK (auth.uid()::text = user_id);
*/

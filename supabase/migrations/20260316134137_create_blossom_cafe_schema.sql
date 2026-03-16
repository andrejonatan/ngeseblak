/*
  # Blossom Cafe Database Schema

  ## Overview
  Complete database schema for premium multi-cuisine restaurant with online ordering,
  table reservations, event bookings, and multi-role admin system.

  ## New Tables
  
  ### 1. users
  - `id` (uuid, primary key)
  - `phone` (text, unique, required) - Primary login credential
  - `name` (text)
  - `email` (text)
  - `password_hash` (text) - For admin login
  - `role` (text) - 'customer', 'admin_main', 'admin_kitchen'
  - `loyalty_points` (integer, default 0)
  - `is_active` (boolean, default true)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. addresses
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key to users)
  - `address_line1` (text, required)
  - `address_line2` (text)
  - `city` (text, required)
  - `state` (text, required)
  - `pincode` (text, required)
  - `landmark` (text)
  - `is_default` (boolean, default false)
  - `created_at` (timestamptz)

  ### 3. menu_items
  - `id` (uuid, primary key)
  - `name` (text, required)
  - `slug` (text, unique, required)
  - `description` (text)
  - `price` (numeric, required)
  - `category` (text, required) - Pizza/Burgers/Pasta/Sushi/Indian/Drinks/Desserts
  - `image_url` (text)
  - `is_veg` (boolean, default true)
  - `spice_level` (integer) - 0-3, null if not applicable
  - `customizations` (jsonb) - Array of customization groups
  - `tags` (text[]) - Array of tags for search
  - `is_available` (boolean, default true)
  - `is_featured` (boolean, default false)
  - `sort_order` (integer, default 0)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 4. orders
  - `id` (uuid, primary key)
  - `order_number` (text, unique, required)
  - `user_id` (uuid, foreign key to users, nullable for guest orders)
  - `items` (jsonb, required) - Array of {menu_item_id, name, price, quantity, customizations}
  - `pricing` (jsonb, required) - {subtotal, delivery_fee, gst, discount, total}
  - `delivery_info` (jsonb, required) - {type: delivery/takeaway/dine-in, address, phone, name}
  - `payment_info` (jsonb, required) - {method, razorpay_order_id, razorpay_payment_id, status}
  - `status` (text, default 'pending') - pending/confirmed/preparing/ready/completed/cancelled
  - `status_history` (jsonb, default '[]') - Array of {status, timestamp, note}
  - `estimated_ready_time` (timestamptz)
  - `special_instructions` (text)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 5. reservations
  - `id` (uuid, primary key)
  - `reservation_number` (text, unique, required)
  - `user_id` (uuid, foreign key to users, nullable)
  - `customer_info` (jsonb, required) - {name, phone, email}
  - `date` (date, required)
  - `time_slot` (text, required)
  - `guests` (integer, required)
  - `table_number` (text)
  - `occasion` (text)
  - `special_requests` (text)
  - `payment_info` (jsonb) - {amount: 500, razorpay_order_id, razorpay_payment_id, status}
  - `status` (text, default 'pending') - pending/confirmed/completed/cancelled
  - `reminder_sent` (boolean, default false)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 6. event_bookings
  - `id` (uuid, primary key)
  - `booking_number` (text, unique, required)
  - `user_id` (uuid, foreign key to users, nullable)
  - `customer_info` (jsonb, required) - {name, phone, email}
  - `event_date` (date, required)
  - `event_type` (text, required)
  - `expected_guests` (integer, required)
  - `requirements` (text)
  - `pricing` (jsonb) - {quoted_amount, advance_paid, balance, payment_status}
  - `status` (text, default 'inquiry') - inquiry/quoted/confirmed/completed/cancelled
  - `admin_notes` (text)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 7. coupons
  - `id` (uuid, primary key)
  - `code` (text, unique, required)
  - `discount_type` (text, required) - percentage/fixed
  - `discount_value` (numeric, required)
  - `minimum_order` (numeric, default 0)
  - `usage_limit` (integer)
  - `used_count` (integer, default 0)
  - `valid_from` (timestamptz)
  - `valid_until` (timestamptz)
  - `is_active` (boolean, default true)
  - `created_at` (timestamptz)

  ### 8. tables
  - `id` (uuid, primary key)
  - `table_number` (text, unique, required)
  - `capacity` (integer, required)
  - `location` (text) - indoor/outdoor/terrace
  - `current_status` (text, default 'available') - available/occupied/reserved
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Customers can read menu_items and their own data
  - Admins have full access
  - Kitchen staff can read/update orders
  - Public can read available menu items
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone text UNIQUE NOT NULL,
  name text,
  email text,
  password_hash text,
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin_main', 'admin_kitchen')),
  loyalty_points integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create addresses table
CREATE TABLE IF NOT EXISTS addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  address_line1 text NOT NULL,
  address_line2 text,
  city text NOT NULL,
  state text NOT NULL,
  pincode text NOT NULL,
  landmark text,
  is_default boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create menu_items table
CREATE TABLE IF NOT EXISTS menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  price numeric NOT NULL CHECK (price >= 0),
  category text NOT NULL CHECK (category IN ('Pizza', 'Burgers', 'Pasta', 'Sushi', 'Indian', 'Drinks', 'Desserts', 'Appetizers')),
  image_url text,
  is_veg boolean DEFAULT true,
  spice_level integer CHECK (spice_level >= 0 AND spice_level <= 3),
  customizations jsonb DEFAULT '[]'::jsonb,
  tags text[] DEFAULT '{}'::text[],
  is_available boolean DEFAULT true,
  is_featured boolean DEFAULT false,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  items jsonb NOT NULL,
  pricing jsonb NOT NULL,
  delivery_info jsonb NOT NULL,
  payment_info jsonb NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled')),
  status_history jsonb DEFAULT '[]'::jsonb,
  estimated_ready_time timestamptz,
  special_instructions text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create reservations table
CREATE TABLE IF NOT EXISTS reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_number text UNIQUE NOT NULL,
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  customer_info jsonb NOT NULL,
  date date NOT NULL,
  time_slot text NOT NULL,
  guests integer NOT NULL CHECK (guests > 0),
  table_number text,
  occasion text,
  special_requests text,
  payment_info jsonb,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  reminder_sent boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create event_bookings table
CREATE TABLE IF NOT EXISTS event_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_number text UNIQUE NOT NULL,
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  customer_info jsonb NOT NULL,
  event_date date NOT NULL,
  event_type text NOT NULL,
  expected_guests integer NOT NULL CHECK (expected_guests > 0),
  requirements text,
  pricing jsonb DEFAULT '{}'::jsonb,
  status text DEFAULT 'inquiry' CHECK (status IN ('inquiry', 'quoted', 'confirmed', 'completed', 'cancelled')),
  admin_notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create coupons table
CREATE TABLE IF NOT EXISTS coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  discount_type text NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value numeric NOT NULL CHECK (discount_value > 0),
  minimum_order numeric DEFAULT 0,
  usage_limit integer,
  used_count integer DEFAULT 0,
  valid_from timestamptz DEFAULT now(),
  valid_until timestamptz,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create tables table
CREATE TABLE IF NOT EXISTS tables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  table_number text UNIQUE NOT NULL,
  capacity integer NOT NULL CHECK (capacity > 0),
  location text CHECK (location IN ('indoor', 'outdoor', 'terrace')),
  current_status text DEFAULT 'available' CHECK (current_status IN ('available', 'occupied', 'reserved')),
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_addresses_user_id ON addresses(user_id);
CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items(category);
CREATE INDEX IF NOT EXISTS idx_menu_items_slug ON menu_items(slug);
CREATE INDEX IF NOT EXISTS idx_menu_items_is_available ON menu_items(is_available);
CREATE INDEX IF NOT EXISTS idx_menu_items_is_featured ON menu_items(is_featured);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reservations_date ON reservations(date);
CREATE INDEX IF NOT EXISTS idx_reservations_status ON reservations(status);
CREATE INDEX IF NOT EXISTS idx_event_bookings_date ON event_bookings(event_date);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE tables ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view their own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR (SELECT role FROM users WHERE id = auth.uid()) IN ('admin_main'));

CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can manage all users"
  ON users FOR ALL
  TO authenticated
  USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin_main')
  WITH CHECK ((SELECT role FROM users WHERE id = auth.uid()) = 'admin_main');

-- RLS Policies for addresses table
CREATE POLICY "Users can view their own addresses"
  ON addresses FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR (SELECT role FROM users WHERE id = auth.uid()) = 'admin_main');

CREATE POLICY "Users can manage their own addresses"
  ON addresses FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for menu_items table
CREATE POLICY "Anyone can view available menu items"
  ON menu_items FOR SELECT
  TO public
  USING (is_available = true);

CREATE POLICY "Authenticated users can view all menu items"
  ON menu_items FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage menu items"
  ON menu_items FOR ALL
  TO authenticated
  USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin_main')
  WITH CHECK ((SELECT role FROM users WHERE id = auth.uid()) = 'admin_main');

-- RLS Policies for orders table
CREATE POLICY "Users can view their own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR (SELECT role FROM users WHERE id = auth.uid()) IN ('admin_main', 'admin_kitchen'));

CREATE POLICY "Users can create orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins and kitchen staff can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING ((SELECT role FROM users WHERE id = auth.uid()) IN ('admin_main', 'admin_kitchen'))
  WITH CHECK ((SELECT role FROM users WHERE id = auth.uid()) IN ('admin_main', 'admin_kitchen'));

-- RLS Policies for reservations table
CREATE POLICY "Users can view their own reservations"
  ON reservations FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR (SELECT role FROM users WHERE id = auth.uid()) = 'admin_main');

CREATE POLICY "Users can create reservations"
  ON reservations FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can manage all reservations"
  ON reservations FOR ALL
  TO authenticated
  USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin_main')
  WITH CHECK ((SELECT role FROM users WHERE id = auth.uid()) = 'admin_main');

-- RLS Policies for event_bookings table
CREATE POLICY "Users can view their own event bookings"
  ON event_bookings FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR (SELECT role FROM users WHERE id = auth.uid()) = 'admin_main');

CREATE POLICY "Users can create event bookings"
  ON event_bookings FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can manage all event bookings"
  ON event_bookings FOR ALL
  TO authenticated
  USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin_main')
  WITH CHECK ((SELECT role FROM users WHERE id = auth.uid()) = 'admin_main');

-- RLS Policies for coupons table
CREATE POLICY "Authenticated users can view active coupons"
  ON coupons FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Admins can manage coupons"
  ON coupons FOR ALL
  TO authenticated
  USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin_main')
  WITH CHECK ((SELECT role FROM users WHERE id = auth.uid()) = 'admin_main');

-- RLS Policies for tables table
CREATE POLICY "Authenticated users can view tables"
  ON tables FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage tables"
  ON tables FOR ALL
  TO authenticated
  USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin_main')
  WITH CHECK ((SELECT role FROM users WHERE id = auth.uid()) = 'admin_main');

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_menu_items_updated_at BEFORE UPDATE ON menu_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reservations_updated_at BEFORE UPDATE ON reservations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_event_bookings_updated_at BEFORE UPDATE ON event_bookings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

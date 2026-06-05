-- Profiles (extends auth.users)
CREATE TABLE profiles (
  id          uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  full_name   text,
  role        text NOT NULL DEFAULT 'employee' CHECK (role IN ('admin', 'employee', 'viewer')),
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    'employee'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Categories
CREATE TABLE categories (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  description text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Products
CREATE TABLE products (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name         text NOT NULL,
  sku          text UNIQUE,
  barcode      text UNIQUE,
  description  text,
  category_id  uuid REFERENCES categories ON DELETE SET NULL,
  price        numeric(10,2),
  cost         numeric(10,2),
  stock        integer NOT NULL DEFAULT 0,
  stock_min    integer NOT NULL DEFAULT 0,
  image_url    text,
  active       boolean NOT NULL DEFAULT true,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

-- Suppliers
CREATE TABLE suppliers (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  contact    text,
  phone      text,
  email      text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Inventory movements
CREATE TABLE inventory_movements (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id    uuid NOT NULL REFERENCES products ON DELETE RESTRICT,
  type          text NOT NULL CHECK (type IN ('entrada', 'salida', 'ajuste')),
  quantity      integer NOT NULL,
  stock_before  integer NOT NULL,
  stock_after   integer NOT NULL,
  reason        text,
  supplier_id   uuid REFERENCES suppliers ON DELETE SET NULL,
  user_id       uuid NOT NULL REFERENCES profiles ON DELETE RESTRICT,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- Trigger: update products.stock after each movement
CREATE OR REPLACE FUNCTION update_product_stock()
RETURNS trigger AS $$
BEGIN
  UPDATE products
  SET stock = NEW.stock_after,
      updated_at = now()
  WHERE id = NEW.product_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_movement_created
  AFTER INSERT ON inventory_movements
  FOR EACH ROW EXECUTE FUNCTION update_product_stock();

-- =====================
-- Row Level Security
-- =====================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;

-- Helper to get current user role
CREATE OR REPLACE FUNCTION current_user_role()
RETURNS text AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Profiles policies
CREATE POLICY "profiles_insert_trigger" ON profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "profiles_select" ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE TO authenticated USING (id = auth.uid());
CREATE POLICY "profiles_update_admin" ON profiles FOR UPDATE TO authenticated
  USING (current_user_role() = 'admin');

-- Categories policies
CREATE POLICY "categories_select" ON categories FOR SELECT TO authenticated USING (true);
CREATE POLICY "categories_insert_admin" ON categories FOR INSERT TO authenticated
  WITH CHECK (current_user_role() = 'admin');
CREATE POLICY "categories_update_admin" ON categories FOR UPDATE TO authenticated
  USING (current_user_role() = 'admin');
CREATE POLICY "categories_delete_admin" ON categories FOR DELETE TO authenticated
  USING (current_user_role() = 'admin');

-- Products policies
CREATE POLICY "products_select" ON products FOR SELECT TO authenticated USING (true);
CREATE POLICY "products_insert_admin" ON products FOR INSERT TO authenticated
  WITH CHECK (current_user_role() = 'admin');
CREATE POLICY "products_update_admin" ON products FOR UPDATE TO authenticated
  USING (current_user_role() = 'admin');
CREATE POLICY "products_delete_admin" ON products FOR DELETE TO authenticated
  USING (current_user_role() = 'admin');

-- Suppliers policies
CREATE POLICY "suppliers_select" ON suppliers FOR SELECT TO authenticated USING (true);
CREATE POLICY "suppliers_insert_admin" ON suppliers FOR INSERT TO authenticated
  WITH CHECK (current_user_role() = 'admin');
CREATE POLICY "suppliers_update_admin" ON suppliers FOR UPDATE TO authenticated
  USING (current_user_role() = 'admin');
CREATE POLICY "suppliers_delete_admin" ON suppliers FOR DELETE TO authenticated
  USING (current_user_role() = 'admin');

-- Movements policies
CREATE POLICY "movements_select" ON inventory_movements FOR SELECT TO authenticated USING (true);
CREATE POLICY "movements_insert_employee" ON inventory_movements FOR INSERT TO authenticated
  WITH CHECK (current_user_role() IN ('admin', 'employee'));
CREATE POLICY "movements_delete_admin" ON inventory_movements FOR DELETE TO authenticated
  USING (current_user_role() = 'admin');

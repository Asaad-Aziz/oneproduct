-- Supabase Orders Table Schema
-- Run this SQL in your Supabase SQL Editor to create the orders table

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Order identification
  order_id TEXT NOT NULL UNIQUE,
  invoice_id TEXT,
  
  -- Customer information
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  
  -- Product information
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  
  -- Payment information
  amount NUMERIC(10, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'SAR',
  country TEXT NOT NULL DEFAULT 'SA',
  
  -- Payment method and status
  payment_method TEXT NOT NULL CHECK (payment_method IN ('myfatoorah', 'tamara', 'tabby')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed', 'cancelled')),
  payment_url TEXT,
  
  -- Additional data
  metadata JSONB
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_orders_order_id ON orders(order_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(customer_email);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_payment_method ON orders(payment_method);
CREATE INDEX IF NOT EXISTS idx_orders_country ON orders(country);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Create policy to allow service role to do everything
CREATE POLICY "Service role can do everything"
  ON orders
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Create policy to allow authenticated users to read their own orders
CREATE POLICY "Users can view their own orders"
  ON orders
  FOR SELECT
  TO authenticated
  USING (customer_email = auth.jwt()->>'email');

-- Create policy to allow anon users to insert orders (for checkout)
CREATE POLICY "Anyone can insert orders"
  ON orders
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Create a view for order analytics
CREATE OR REPLACE VIEW order_analytics AS
SELECT 
  DATE(created_at) as order_date,
  country,
  payment_method,
  payment_status,
  COUNT(*) as total_orders,
  SUM(amount) as total_revenue,
  AVG(amount) as average_order_value,
  currency
FROM orders
GROUP BY DATE(created_at), country, payment_method, payment_status, currency
ORDER BY order_date DESC;

-- Grant access to the view
GRANT SELECT ON order_analytics TO authenticated, service_role;

-- Comments for documentation
COMMENT ON TABLE orders IS 'Stores all customer orders and payment transactions';
COMMENT ON COLUMN orders.order_id IS 'Unique order identifier from payment gateway';
COMMENT ON COLUMN orders.invoice_id IS 'Invoice ID from payment gateway (MyFatoorah)';
COMMENT ON COLUMN orders.payment_status IS 'Current status of the payment: pending, completed, failed, cancelled';
COMMENT ON COLUMN orders.metadata IS 'Additional order data in JSON format (product type, base price, etc.)';


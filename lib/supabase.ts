import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://scyazbrgutrccnxbdnxv.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-service-key';

// Client for frontend (uses anon key)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Admin client for backend (uses service role key with elevated privileges)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

// Database types
export interface Order {
  id?: string;
  created_at?: string;
  order_id: string;
  invoice_id?: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  product_id: string;
  product_name: string;
  amount: number;
  currency: string;
  country: string;
  payment_method: 'myfatoorah' | 'tamara' | 'tabby';
  payment_status: 'pending' | 'completed' | 'failed' | 'cancelled';
  payment_url?: string;
  metadata?: any;
}


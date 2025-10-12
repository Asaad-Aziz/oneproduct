import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      order_id,
      invoice_id,
      customer_name,
      customer_email,
      customer_phone,
      product_id,
      product_name,
      amount,
      currency,
      country,
      payment_method,
      payment_status = 'pending',
      payment_url,
      metadata
    } = body;

    console.log('[Orders] Creating order record:', { order_id, customer_email, product_name, amount, currency });

    // Validate required fields
    if (!order_id || !customer_email || !product_id || !amount) {
      return NextResponse.json({
        error: 'Missing required fields',
        details: 'order_id, customer_email, product_id, and amount are required'
      }, { status: 400 });
    }

    // Insert order into Supabase
    const { data, error } = await supabaseAdmin
      .from('orders')
      .insert([
        {
          order_id,
          invoice_id,
          customer_name,
          customer_email,
          customer_phone,
          product_id,
          product_name,
          amount,
          currency,
          country,
          payment_method,
          payment_status,
          payment_url,
          metadata
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('[Orders] Supabase error:', error);
      return NextResponse.json({
        error: 'Failed to save order',
        details: error.message
      }, { status: 500 });
    }

    console.log('[Orders] Order saved successfully:', data.id);

    return NextResponse.json({
      success: true,
      order: data
    });

  } catch (error: any) {
    console.error('[Orders] Exception:', error);
    return NextResponse.json({
      error: 'Failed to create order',
      details: error.message
    }, { status: 500 });
  }
}


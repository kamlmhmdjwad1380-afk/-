import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/admin';
import { supabaseAdmin } from '@/lib/supabase';

export const runtime = 'nodejs';

const privateHeaders = {
  'Cache-Control': 'private, no-store, max-age=0',
  Pragma: 'no-cache',
  Vary: 'Cookie',
};

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: 'دسترسی غیرمجاز' },
      { status: 401, headers: privateHeaders },
    );
  }

  try {
    const db = supabaseAdmin();
    const { data, error } = await db
      .from('orders')
      .select('id,tracking_code,customer_name,phone,service,description,files,status,price,admin_note,created_at')
      .order('created_at', { ascending: false })
      .limit(200);

    if (error) throw error;

    const orders = await Promise.all((data || []).map(async (order) => {
      const files = await Promise.all((order.files || []).map(async (file: { path: string; name?: string }) => {
        const { data: signed, error: signedError } = await db.storage
          .from('order-files')
          .createSignedUrl(file.path, 300, file.name ? { download: file.name } : { download: true });

        if (signedError) console.error('admin_file_link_failed', signedError);
        return { ...file, url: signed?.signedUrl || null };
      }));

      return { ...order, files };
    }));

    return NextResponse.json({ orders }, { headers: privateHeaders });
  } catch (error) {
    console.error('admin_orders_list_failed', error);
    return NextResponse.json(
      { error: 'دریافت سفارش‌ها با خطا مواجه شد.' },
      { status: 500, headers: privateHeaders },
    );
  }
}

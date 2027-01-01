import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/admin';
import { supabaseAdmin } from '@/lib/supabase';

const statuses = ['ثبت شده', 'در انتظار بررسی', 'در حال انجام', 'منتظر پرداخت', 'تکمیل شده', 'لغو شده'];

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  // Reject cross-origin state-changing requests (CSRF protection).
  const origin = req.headers.get('origin');
  const requestOrigin = new URL(req.url).origin;
  if (!origin || origin !== requestOrigin) {
    return NextResponse.json({ error: 'درخواست نامعتبر است.' }, { status: 403 });
  }

  if (!await isAdmin()) {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await req.json();

    if (!statuses.includes(body.status)) {
      return NextResponse.json({ error: 'وضعیت نامعتبر است.' }, { status: 400 });
    }

    const price = body.price === null ? null : Number(body.price);
    if (price !== null && (!Number.isFinite(price) || price < 0 || price > 100000000000)) {
      return NextResponse.json({ error: 'مبلغ معتبر نیست.' }, { status: 400 });
    }

    const note = String(body.admin_note || '').slice(0, 2000);
    const { error } = await supabaseAdmin()
      .from('orders')
      .update({ status: body.status, price, admin_note: note })
      .eq('id', id);

    if (error) throw error;
    return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: 'ذخیره تغییرات انجام نشد.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

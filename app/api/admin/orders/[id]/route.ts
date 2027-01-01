import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/admin';
import { supabaseAdmin } from '@/lib/supabase';

const statuses = ['ثبت شده', 'در انتظار بررسی', 'در حال انجام', 'منتظر پرداخت', 'تکمیل شده', 'لغو شده'];
const noStore = { 'Cache-Control': 'no-store, max-age=0' };
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const origin = req.headers.get('origin');
  const requestOrigin = new URL(req.url).origin;
  if (!origin || origin !== requestOrigin) {
    return NextResponse.json({ error: 'درخواست نامعتبر است.' }, { status: 403, headers: noStore });
  }

  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 401, headers: noStore });
  }

  try {
    const { id } = await params;
    if (!uuidPattern.test(id)) {
      return NextResponse.json({ error: 'شناسه سفارش معتبر نیست.' }, { status: 400, headers: noStore });
    }

    const body: unknown = await req.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'اطلاعات ارسالی معتبر نیست.' }, { status: 400, headers: noStore });
    }
    const input = body as Record<string, unknown>;

    if (typeof input.status !== 'string' || !statuses.includes(input.status)) {
      return NextResponse.json({ error: 'وضعیت سفارش معتبر نیست.' }, { status: 400, headers: noStore });
    }

    let price: number | null = null;
    if (input.price !== null && input.price !== undefined && input.price !== '') {
      if (typeof input.price !== 'number' || !Number.isSafeInteger(input.price) || input.price < 0 || input.price > 100000000000) {
        return NextResponse.json({ error: 'مبلغ واردشده معتبر نیست.' }, { status: 400, headers: noStore });
      }
      price = input.price;
    }

    if (input.admin_note !== undefined && typeof input.admin_note !== 'string') {
      return NextResponse.json({ error: 'توضیحات باید متن باشد.' }, { status: 400, headers: noStore });
    }
    const note = typeof input.admin_note === 'string' ? input.admin_note.slice(0, 2000) : '';

    const { error } = await supabaseAdmin()
      .from('orders')
      .update({ status: input.status, price, admin_note: note })
      .eq('id', id);

    if (error) throw error;
    return NextResponse.json({ ok: true }, { headers: noStore });
  } catch (error) {
    console.error('admin_order_update_failed', error);
    return NextResponse.json(
      { error: 'به‌روزرسانی سفارش با خطا مواجه شد.' },
      { status: 500, headers: noStore },
    );
  }
}

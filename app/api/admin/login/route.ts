import { NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { createAdminToken, adminCookieName } from '@/lib/admin';
import { supabaseAdmin } from '@/lib/supabase';

export const runtime = 'nodejs';

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function getIpHash(req: Request, secret: string) {
  const realIp = req.headers.get('x-real-ip')?.trim();
  const forwardedIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const ip = (realIp || forwardedIp || 'unknown').slice(0, 128);
  return createHmac('sha256', secret).update(ip).digest('hex');
}

function unavailable() {
  return NextResponse.json(
    { error: 'سرویس ورود مدیر موقتاً در دسترس نیست.' },
    { status: 503, headers: { 'Cache-Control': 'no-store' } }
  );
}

function tooManyAttempts(retryAfter: number) {
  return NextResponse.json(
    { error: 'تعداد تلاش‌های ناموفق بیش از حد مجاز است. ۱۵ دقیقه دیگر دوباره تلاش کنید.' },
    {
      status: 429,
      headers: {
        'Retry-After': String(Math.max(1, retryAfter)),
        'Cache-Control': 'no-store',
      },
    }
  );
}

export async function POST(req: Request) {
  try {
    const secret = process.env.CAFE_ADMIN_SECRET;
    if (
      !process.env.CAFE_ADMIN_USER ||
      !process.env.CAFE_ADMIN_PASS ||
      !secret ||
      secret.length < 32
    ) {
      return NextResponse.json(
        { error: 'تنظیمات ورود مدیر در سرور کامل نیست.' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const ipHash = getIpHash(req, secret);
    const supabase = supabaseAdmin();

    const { data: checkRows, error: checkError } = await supabase.rpc(
      'admin_login_check',
      { p_ip_hash: ipHash }
    );

    if (checkError) return unavailable();

    const check = Array.isArray(checkRows) ? checkRows[0] : checkRows;
    if (check?.blocked) return tooManyAttempts(Number(check.retry_after) || 900);

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: 'درخواست نامعتبر است.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const username =
      body && typeof body === 'object' ? (body as { username?: unknown }).username : undefined;
    const password =
      body && typeof body === 'object' ? (body as { password?: unknown }).password : undefined;

    const valid =
      typeof username === 'string' &&
      typeof password === 'string' &&
      same(username, process.env.CAFE_ADMIN_USER) &&
      same(password, process.env.CAFE_ADMIN_PASS);

    if (!valid) {
      const { data: failureRows, error: failureError } = await supabase.rpc(
        'admin_login_failure',
        { p_ip_hash: ipHash }
      );

      if (failureError) return unavailable();

      const failure = Array.isArray(failureRows) ? failureRows[0] : failureRows;
      if (failure?.blocked) return tooManyAttempts(Number(failure.retry_after) || 900);

      return NextResponse.json(
        { error: 'نام کاربری یا رمز عبور اشتباه است.' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const { error: resetError } = await supabase.rpc('admin_login_success', {
      p_ip_hash: ipHash,
    });
    if (resetError) return unavailable();

    const res = NextResponse.json(
      { ok: true },
      { headers: { 'Cache-Control': 'no-store' } }
    );
    res.cookies.set(adminCookieName, createAdminToken(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 12,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: 'خطای داخلی در ورود مدیر.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

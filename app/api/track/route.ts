import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { checkPublicRateLimit } from "@/lib/public-rate-limit";

export async function GET(req: Request) {
  const rateLimit = await checkPublicRateLimit(req, "track", 30, 5 * 60);

  if (rateLimit.unavailable) {
    return NextResponse.json(
      { error: "سامانه موقتاً در دسترس نیست. لطفاً بعداً تلاش کنید." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "تعداد درخواست‌های پیگیری بیش از حد مجاز است. لطفاً کمی بعد دوباره تلاش کنید." },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(rateLimit.retryAfter),
        },
      }
    );
  }

  const code = new URL(req.url).searchParams.get("code")?.trim().toUpperCase();
  if (!code || code.length > 30) {
    return NextResponse.json(
      { error: "کد پیگیری معتبر نیست." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const { data, error } = await supabaseAdmin()
      .from("orders")
      .select("tracking_code,service,status,admin_note,price,created_at")
      .eq("tracking_code", code)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return NextResponse.json(
        { error: "سفارشی با این کد پیدا نشد." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { order: data },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("order_tracking_failed", error);
    return NextResponse.json(
      { error: "امکان دریافت وضعیت وجود ندارد." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

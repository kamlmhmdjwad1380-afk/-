import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const origin = req.headers.get("origin");
  if (!origin || origin !== new URL(req.url).origin) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403, headers: { "Cache-Control": "no-store" } });
  }
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const { id: rawId } = await params;
    const id = Number(rawId);
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const categoryId = Number(body.category_id);
    const description = String(body.description ?? "").trim().slice(0, 1000);
    const price = body.price === "" || body.price === null || body.price === undefined ? null : Number(body.price);

    if (!Number.isInteger(id) || id < 1 || !Number.isInteger(categoryId) || categoryId < 1 || name.length < 2 || name.length > 150) {
      return NextResponse.json({ error: "اطلاعات خدمت معتبر نیست." }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }
    if (price !== null && (!Number.isSafeInteger(price) || price < 0 || price > 100000000000)) {
      return NextResponse.json({ error: "تعرفه باید عدد صحیح و غیرمنفی باشد." }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }
    if (typeof body.is_active !== "boolean") {
      return NextResponse.json({ error: "وضعیت خدمت معتبر نیست." }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }

    const db = supabaseAdmin();
    const { data: category, error: categoryError } = await db
      .from("service_categories").select("id").eq("id", categoryId).maybeSingle();
    if (categoryError) throw categoryError;
    if (!category) return NextResponse.json({ error: "دسته‌بندی انتخاب‌شده وجود ندارد." }, { status: 400, headers: { "Cache-Control": "no-store" } });

    const { error } = await db.from("services").update({
      category_id: categoryId,
      name,
      description,
      price,
      is_active: body.is_active,
      updated_at: new Date().toISOString(),
    }).eq("id", id);
    if (error) throw error;

    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("admin_service_update_failed", error);
    return NextResponse.json({ error: "ذخیره تغییرات انجام نشد." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}

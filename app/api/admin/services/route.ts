import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

function originAllowed(req: Request) {
  const origin = req.headers.get("origin");
  return Boolean(origin && origin === new URL(req.url).origin);
}

const noStore = { "Cache-Control": "no-store" };

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401, headers: noStore });
  }

  try {
    const db = supabaseAdmin();
    const [{ data: categories, error: categoryError }, { data: services, error: serviceError }] =
      await Promise.all([
        db.from("service_categories").select("id,name,sort_order,is_active").order("sort_order"),
        db.from("services").select("id,category_id,name,description,price,sort_order,is_active").order("sort_order"),
      ]);

    if (categoryError) throw categoryError;
    if (serviceError) throw serviceError;

    return NextResponse.json(
      { categories: categories ?? [], services: services ?? [] },
      { headers: noStore },
    );
  } catch (error) {
    console.error("admin_services_list_failed", error);
    return NextResponse.json({ error: "دریافت فهرست خدمات انجام نشد." }, { status: 500, headers: noStore });
  }
}

export async function POST(req: Request) {
  if (!originAllowed(req)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403, headers: noStore });
  }
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401, headers: noStore });
  }

  try {
    const body = await req.json();
    const db = supabaseAdmin();

    if (body.kind === "category") {
      const name = String(body.name ?? "").trim();
      if (name.length < 2 || name.length > 120) {
        return NextResponse.json({ error: "نام دسته‌بندی باید بین ۲ تا ۱۲۰ حرف باشد." }, { status: 400, headers: noStore });
      }
      const { data, error } = await db
        .from("service_categories")
        .insert({ name, sort_order: Number(body.sort_order) || 0 })
        .select("id,name,sort_order,is_active")
        .single();
      if (error) throw error;
      return NextResponse.json({ category: data }, { status: 201, headers: noStore });
    }

    if (body.kind === "service") {
      const name = String(body.name ?? "").trim();
      const categoryId = Number(body.category_id);
      const description = String(body.description ?? "").trim().slice(0, 1000);
      const price = body.price === "" || body.price === null || body.price === undefined ? null : Number(body.price);
      if (!Number.isInteger(categoryId) || categoryId < 1 || name.length < 2 || name.length > 150) {
        return NextResponse.json({ error: "دسته‌بندی یا نام خدمت معتبر نیست." }, { status: 400, headers: noStore });
      }
      if (price !== null && (!Number.isSafeInteger(price) || price < 0 || price > 100000000000)) {
        return NextResponse.json({ error: "تعرفه باید عدد صحیح و غیرمنفی باشد." }, { status: 400, headers: noStore });
      }
      const { data: category, error: categoryError } = await db
        .from("service_categories").select("id").eq("id", categoryId).eq("is_active", true).maybeSingle();
      if (categoryError) throw categoryError;
      if (!category) return NextResponse.json({ error: "دسته‌بندی فعال پیدا نشد." }, { status: 400, headers: noStore });

      const { data, error } = await db
        .from("services")
        .insert({ category_id: categoryId, name, description, price })
        .select("id,category_id,name,description,price,sort_order,is_active")
        .single();
      if (error) throw error;
      return NextResponse.json({ service: data }, { status: 201, headers: noStore });
    }

    return NextResponse.json({ error: "نوع درخواست معتبر نیست." }, { status: 400, headers: noStore });
  } catch (error) {
    console.error("admin_service_create_failed", error);
    return NextResponse.json({ error: "ثبت اطلاعات انجام نشد. ممکن است نام تکراری باشد." }, { status: 500, headers: noStore });
  }
}

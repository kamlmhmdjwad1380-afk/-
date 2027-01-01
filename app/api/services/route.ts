import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

export async function GET() {
  const noStore = { "Cache-Control": "no-store" };
  try {
    const db = supabaseAdmin();
    const { data: categories, error: categoryError } = await db
      .from("service_categories")
      .select("id,name,sort_order")
      .order("sort_order");

    if (categoryError) throw categoryError;

    const allCategories = categories ?? [];
    if (allCategories.length === 0) {
      return NextResponse.json({ categories: [] }, { headers: noStore });
    }

    const { data: services, error: serviceError } = await db
      .from("services")
      .select("id,category_id,name,description,price,sort_order")
      .eq("is_active", true)
      .in("category_id", allCategories.map((category) => category.id))
      .order("sort_order");

    if (serviceError) throw serviceError;

    const result = allCategories.map((category) => ({
      id: category.id,
      name: category.name,
      services: (services ?? [])
        .filter((service) => service.category_id === category.id)
        .map(({ id, name, description, price }) => ({
          id,
          name,
          description,
          price,
        })),
    }));

    return NextResponse.json({ categories: result }, { headers: noStore });
  } catch (error) {
    console.error("public_services_list_failed", error);
    return NextResponse.json(
      { error: "دریافت فهرست خدمات با خطا مواجه شد." },
      { status: 503, headers: noStore },
    );
  }
}

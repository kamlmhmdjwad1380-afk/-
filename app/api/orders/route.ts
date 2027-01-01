import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 4 * 1024 * 1024;
const MAX_TOTAL_SIZE = 4 * 1024 * 1024;
const allowedExtensions: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};

export async function POST(req: Request) {
  const uploadedPaths: string[] = [];
  let db: ReturnType<typeof supabaseAdmin> | undefined;

  try {
    const form = await req.formData();
    const name = String(form.get("customer_name") || "").trim();
    const phone = String(form.get("phone") || "").trim();
    const service = String(form.get("service") || "").trim();
    const description = String(form.get("description") || "").trim();

    if (
      name.length < 2 || name.length > 100 ||
      !/^0[0-9]{10}$/.test(phone) ||
      service.length < 2 || service.length > 150 ||
      description.length < 5 || description.length > 3000
    ) {
      return NextResponse.json({ error: "اطلاعات واردشده معتبر نیست." }, { status: 400 });
    }

    const files = form.getAll("files").filter((item): item is File => item instanceof File && item.size > 0);
    if (files.length > 5) {
      return NextResponse.json({ error: "حداکثر ۵ فایل مجاز است." }, { status: 400 });
    }

    const totalSize = files.reduce((sum, file) => sum + file.size, 0);
    if (totalSize > MAX_TOTAL_SIZE) {
      return NextResponse.json({ error: "حجم مجموع فایل‌ها نباید بیشتر از ۴ مگابایت باشد." }, { status: 400 });
    }

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE || !allowedExtensions[file.type]) {
        return NextResponse.json({ error: "نوع یا حجم یکی از فایل‌ها مجاز نیست." }, { status: 400 });
      }
    }

    db = supabaseAdmin();
    const trackingCode = "CN-" + randomBytes(5).toString("hex").toUpperCase();
    const uploaded: Array<{ path: string; name: string; type: string; size: number }> = [];

    for (const file of files) {
      const extension = allowedExtensions[file.type];
      const path = `${trackingCode}/${randomBytes(12).toString("hex")}.${extension}`;
      const { error } = await db.storage
        .from("order-files")
        .upload(path, await file.arrayBuffer(), { contentType: file.type, upsert: false });

      if (error) throw error;
      uploadedPaths.push(path);
      uploaded.push({ path, name: file.name.slice(0, 180), type: file.type, size: file.size });
    }

    const { error } = await db.from("orders").insert({
      tracking_code: trackingCode,
      customer_name: name,
      phone,
      service,
      description,
      files: uploaded,
      status: "ثبت شده",
    });

    if (error) throw error;
    return NextResponse.json({ trackingCode });
  } catch (error) {
    if (db && uploadedPaths.length) {
      await db.storage.from("order-files").remove(uploadedPaths).catch(() => undefined);
    }
    console.error("order_create_failed", error);
    return NextResponse.json(
      { error: "ثبت سفارش با مشکل روبه‌رو شد. لطفاً دوباره تلاش کنید یا با پشتیبانی تماس بگیرید." },
      { status: 500 }
    );
  }
}

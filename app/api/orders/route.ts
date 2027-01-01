import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase";
import { checkPublicRateLimit } from "@/lib/public-rate-limit";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 4 * 1024 * 1024;
const MAX_TOTAL_SIZE = 4 * 1024 * 1024;
const allowedTypes: Record<string, { extension: string; signature: (bytes: Buffer) => boolean }> = {
  "application/pdf": {
    extension: "pdf",
    signature: (b) => b.subarray(0, 5).toString("ascii") === "%PDF-",
  },
  "image/jpeg": {
    extension: "jpg",
    signature: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  "image/png": {
    extension: "png",
    signature: (b) =>
      b.length >= 8 &&
      b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  },
  "application/msword": {
    extension: "doc",
    signature: (b) =>
      b.length >= 8 &&
      b.subarray(0, 8).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])),
  },
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
    extension: "docx",
    signature: (b) => b.length >= 4 && b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04,
  },
};

function cleanFileName(name: string) {
  const cleaned = name
    .replace(/[\\/\u0000-\u001f\u007f]/g, "_")
    .replace(/[^\p{L}\p{N}._ -]/gu, "_")
    .slice(0, 120);
  return cleaned || "file";
}

export async function POST(req: Request) {
  const uploadedPaths: string[] = [];
  let db: ReturnType<typeof supabaseAdmin> | undefined;

  const rateLimit = await checkPublicRateLimit(req, "orders", 5, 15 * 60);
  if (rateLimit.unavailable) {
    return NextResponse.json(
      { error: "سامانه موقتاً در دسترس نیست. لطفاً بعداً تلاش کنید." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "تعداد درخواست‌ها بیش از حد مجاز است. لطفاً کمی بعد دوباره تلاش کنید." },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(rateLimit.retryAfter),
        },
      }
    );
  }

  try {
    const form = await req.formData();
    const name = String(form.get("customer_name") || "").trim();
    const phone = String(form.get("phone") || "").trim();
    const serviceId = Number(form.get("service_id"));
    const description = String(form.get("description") || "").trim();

    if (
      name.length < 2 ||
      name.length > 100 ||
      !/^0[0-9]{10}$/.test(phone) ||
      !Number.isSafeInteger(serviceId) ||
      serviceId < 1 ||
      description.length < 5 ||
      description.length > 3000
    ) {
      return NextResponse.json(
        { error: "اطلاعات واردشده معتبر نیست. لطفاً فرم را بررسی کنید." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    db = supabaseAdmin();
    const { data: selectedService, error: selectedServiceError } = await db
      .from("services")
      .select("id,name,category_id")
      .eq("id", serviceId)
      .eq("is_active", true)
      .maybeSingle();
    if (selectedServiceError) throw selectedServiceError;
    if (!selectedService) {
      return NextResponse.json(
        { error: "این خدمت دیگر فعال نیست. لطفاً فهرست خدمات را تازه‌سازی و دوباره انتخاب کنید." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { data: activeCategory, error: activeCategoryError } = await db
      .from("service_categories")
      .select("id")
      .eq("id", selectedService.category_id)
      .eq("is_active", true)
      .maybeSingle();
    if (activeCategoryError) throw activeCategoryError;
    if (!activeCategory) {
      return NextResponse.json(
        { error: "دسته‌بندی این خدمت فعال نیست." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const files = form.getAll("files").filter(
      (item): item is File => item instanceof File && item.size > 0
    );

    if (files.length > 5) {
      return NextResponse.json(
        { error: "حداکثر ۵ فایل قابل ارسال است." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const totalSize = files.reduce((sum, file) => sum + file.size, 0);
    if (totalSize > MAX_TOTAL_SIZE) {
      return NextResponse.json(
        { error: "حجم مجموع فایل‌ها نباید بیشتر از ۴ مگابایت باشد." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    for (const file of files) {
      const typeInfo = allowedTypes[file.type];
      if (!typeInfo || file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: "نوع یا حجم یکی از فایل‌ها مجاز نیست." },
          { status: 400, headers: { "Cache-Control": "no-store" } }
        );
      }

      const header = Buffer.from(await file.slice(0, 16).arrayBuffer());
      if (!typeInfo.signature(header)) {
        return NextResponse.json(
          { error: "محتوای یکی از فایل‌ها با نوع اعلام‌شده مطابقت ندارد." },
          { status: 400, headers: { "Cache-Control": "no-store" } }
        );
      }

      const originalExtension = file.name.split(".").pop()?.toLowerCase();
      const acceptedExtensions: Record<string, string[]> = {
        "application/pdf": ["pdf"],
        "image/jpeg": ["jpg", "jpeg"],
        "image/png": ["png"],
        "application/msword": ["doc"],
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["docx"],
      };
      if (!originalExtension || !acceptedExtensions[file.type]?.includes(originalExtension)) {
        return NextResponse.json(
          { error: "پسوند یکی از فایل‌ها با نوع آن مطابقت ندارد." },
          { status: 400, headers: { "Cache-Control": "no-store" } }
        );
      }
    }

    const trackingCode = "CN-" + randomBytes(5).toString("hex").toUpperCase();
    const uploaded: Array<{ path: string; name: string; type: string; size: number }> = [];

    for (const file of files) {
      const typeInfo = allowedTypes[file.type];
      const path = `${trackingCode}/${randomBytes(12).toString("hex")}.${typeInfo.extension}`;
      const { error } = await db.storage
        .from("order-files")
        .upload(path, await file.arrayBuffer(), {
          contentType: file.type,
          upsert: false,
        });

      if (error) throw error;

      uploadedPaths.push(path);
      uploaded.push({
        path,
        name: cleanFileName(file.name),
        type: file.type,
        size: file.size,
      });
    }

    const { error } = await db.from("orders").insert({
      tracking_code: trackingCode,
      customer_name: name,
      phone,
      service: selectedService.name,
      description,
      files: uploaded,
      status: "ثبت شده",
    });

    if (error) throw error;

    return NextResponse.json(
      { trackingCode },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (db && uploadedPaths.length) {
      await db.storage.from("order-files").remove(uploadedPaths).catch(() => undefined);
    }
    console.error("order_create_failed", error);
    return NextResponse.json(
      { error: "ثبت سفارش انجام نشد. لطفاً دوباره تلاش کنید." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

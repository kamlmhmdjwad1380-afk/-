"use client";

import { useEffect, useState } from "react";
import SiteShell from "../site-shell";

type Service = {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
};
type Category = { id: string; name: string; services: Service[] };

export default function ServicesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/services", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("دریافت فهرست خدمات با خطا مواجه شد.");
        return response.json();
      })
      .then((data) => {
        if (active) setCategories(Array.isArray(data.categories) ? data.categories : []);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "خطا در دریافت اطلاعات.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <SiteShell active="services">
    <main dir="rtl" style={{ minHeight: "70vh", background: "#f5f8fc", padding: "40px 16px", color: "#10233f" }}>
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
        <a href="/" style={{ color: "#1769aa", textDecoration: "none" }}>← بازگشت به صفحه اصلی</a>
        <h1 style={{ fontSize: 30, margin: "22px 0 8px" }}>فهرست خدمات کافی‌نت عصر نوین</h1>
        <p style={{ color: "#52647a", marginBottom: 28 }}>خدمات موردنیازتان را از دسته‌بندی‌های زیر انتخاب کنید.</p>
        {loading && <p>در حال دریافت فهرست خدمات...</p>}
        {error && <p role="alert" style={{ color: "#b42318" }}>{error}</p>}
        {!loading && !error && categories.length === 0 && <p>هنوز دسته‌بندی‌ای ثبت نشده است.</p>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
          {categories.map((category) => (
            <section key={category.id} style={{ background: "#fff", border: "1px solid #e1e8f0", borderRadius: 14, padding: 20 }}>
              <h2 style={{ fontSize: 19, margin: "0 0 14px" }}>{category.name}</h2>
              {category.services.length === 0 ? (
                <p style={{ color: "#607086", fontSize: 14, margin: 0 }}>فعلاً خدمت فعالی در این دسته ثبت نشده است.</p>
              ) : (
                <div style={{ display: "grid", gap: 12 }}>
                  {category.services.map((service) => (
                    <article key={service.id} style={{ borderTop: "1px solid #edf1f6", paddingTop: 12 }}>
                      <h3 style={{ fontSize: 16, margin: "0 0 6px" }}>{service.name}</h3>
                      {service.description && <p style={{ color: "#607086", fontSize: 14, margin: "0 0 8px" }}>{service.description}</p>}
                      <p style={{ fontWeight: 700, margin: "0 0 10px" }}>
                        {service.price == null ? "تعرفه پس از بررسی اعلام می‌شود" : `${new Intl.NumberFormat("fa-IR").format(service.price)} تومان`}
                      </p>
                      <a href="/order" style={{ color: "#1769aa", fontWeight: 700, textDecoration: "none" }}>ثبت سفارش ←</a>
                    </article>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      </div>
    </main>
    </SiteShell>
  );
}

"use client";

import { useEffect, useState } from "react";
import SiteShell from "../../site-shell";

type Category = { id: number; name: string; sort_order: number; is_active: boolean };
type Service = {
  id: number; category_id: number; name: string; description: string | null;
  price: number | null; sort_order: number; is_active: boolean;
};

export default function AdminServicesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [serviceName, setServiceName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    const response = await fetch("/api/admin/services", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "دریافت اطلاعات ناموفق بود.");
    setCategories(data.categories ?? []);
    setServices(data.services ?? []);
    if (!categoryId && data.categories?.length) setCategoryId(String(data.categories[0].id));
  }

  useEffect(() => {
    load().catch((error) => setMessage(error.message));
    // Load once when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/services", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "category", name: categoryName }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "ثبت دسته‌بندی ناموفق بود.");
      setCategoryName(""); setMessage("دسته‌بندی اضافه شد."); await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "خطا در ثبت دسته‌بندی"); }
    finally { setBusy(false); }
  }

  async function createService(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/services", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "service", name: serviceName, description, price, category_id: categoryId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "ثبت خدمت ناموفق بود.");
      setServiceName(""); setDescription(""); setPrice("");
      setMessage("خدمت جدید اضافه شد."); await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "خطا در ثبت خدمت"); }
    finally { setBusy(false); }
  }

  async function saveService(service: Service) {
    setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/admin/services/${service.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(service),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "ذخیره تغییرات ناموفق بود.");
      setMessage("تغییرات خدمت ذخیره شد."); await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "خطا در ذخیره"); }
    finally { setBusy(false); }
  }

  function editService(id: number, patch: Partial<Service>) {
    setServices((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item));
  }

  return (
    <SiteShell active="admin-services">
    <main dir="rtl" className="container center" style={{ maxWidth: 1050, paddingTop: 30, paddingBottom: 60 }}>
      <a href="/admin">← بازگشت به پنل مدیریت</a>
      <h1 style={{ marginTop: 20 }}>مدیریت خدمات و تعرفه‌ها</h1>
      <p className="muted">از این بخش می‌توانی دسته‌بندی‌ها و خدمات قابل سفارش را مدیریت کنی.</p>

      <section className="panel" style={{ marginTop: 22 }}>
        <h2>افزودن دسته‌بندی</h2>
        <form onSubmit={createCategory} className="form">
          <label>نام دسته‌بندی
            <input value={categoryName} onChange={(e) => setCategoryName(e.target.value)} minLength={2} maxLength={120} required />
          </label>
          <button className="btn" type="submit" disabled={busy}>ثبت دسته‌بندی</button>
        </form>
      </section>

      <section className="panel" style={{ marginTop: 18 }}>
        <h2>افزودن خدمت جدید</h2>
        <form onSubmit={createService} className="form">
          <label>دسته‌بندی
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
              {categories.filter((item) => item.is_active).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label>نام خدمت
            <input value={serviceName} onChange={(e) => setServiceName(e.target.value)} minLength={2} maxLength={150} required />
          </label>
          <label>توضیحات
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} rows={2} />
          </label>
          <label>تعرفه (تومان)؛ خالی یعنی نیازمند اعلام هزینه توسط مدیر
            <input type="number" min="0" step="1" value={price} onChange={(e) => setPrice(e.target.value)} />
          </label>
          <button className="btn" type="submit" disabled={busy || !categories.some((item) => item.is_active)}>افزودن خدمت</button>
        </form>
      </section>

      <section className="panel" style={{ marginTop: 18 }}>
        <h2>فهرست خدمات و ویرایش تعرفه‌ها</h2>
        {services.length === 0 ? <p className="muted">هنوز خدمتی ثبت نشده است.</p> : services.map((service) => (
          <article key={service.id} style={{ borderTop: "1px solid var(--border, #ddd)", padding: "18px 0", display: "grid", gap: 10 }}>
            <label>نام خدمت
              <input value={service.name} onChange={(e) => editService(service.id, { name: e.target.value })} />
            </label>
            <label>دسته‌بندی
              <select value={service.category_id} onChange={(e) => editService(service.id, { category_id: Number(e.target.value) })}>
                {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label>توضیحات
              <textarea rows={2} value={service.description ?? ""} onChange={(e) => editService(service.id, { description: e.target.value })} />
            </label>
            <label>تعرفه (تومان)
              <input type="number" min="0" step="1" value={service.price ?? ""} onChange={(e) => editService(service.id, { price: e.target.value === "" ? null : Number(e.target.value) })} />
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input type="checkbox" checked={service.is_active} onChange={(e) => editService(service.id, { is_active: e.target.checked })} />
              نمایش این خدمت در سایت و فرم سفارش
            </label>
            <button className="btn" type="button" disabled={busy} onClick={() => saveService(service)}>ذخیره تغییرات</button>
          </article>
        ))}
      </section>
      {message && <p role="status" className="notice" style={{ marginTop: 16 }}>{message}</p>}
    </main>
    </SiteShell>
  );
}

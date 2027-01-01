"use client";

import { useEffect, useState, type FormEvent } from "react";
import SiteShell from "../site-shell";
import HoverSelect from "../components/hover-select";

type ServiceItem = {
  id: number;
  name: string;
  description: string | null;
  price: number | null;
};
type ServiceCategory = { id: number; name: string; services: ServiceItem[] };

const MAX_TOTAL_SIZE = 4 * 1024 * 1024;

function normalizeServiceLabel(value: string) {
  return value.replace(/[\u200c\u200f\sـ]/g, "").replace(/ي/g, "ی").replace(/ك/g, "ک");
}

export default function OrderPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [trackingCode, setTrackingCode] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/services", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "دریافت فهرست خدمات انجام نشد.");
        return result.categories as ServiceCategory[];
      })
      .then((items) => {
        if (active) {
          setCategories(items);
          const params = new URLSearchParams(window.location.search);
          const serviceTarget = params.get("service");
          const categoryTarget = params.get("category");
          const allServices = items.flatMap((category) => category.services);
          const normalize = normalizeServiceLabel;
          const findCategory = (rawTarget: string) => {
            const target = normalize(rawTarget);
            return items.find((category) => normalize(category.name) === target)
              || items.find((category) => normalize(category.name).includes(target) || target.includes(normalize(category.name)))
              || items.find((category) => {
                const categoryName = normalize(category.name);
                const targetWords = target.split(/(?=خدمات|ثبتنام|نوبتدهی|دانشگاه|کنکور|آزمون|پزشکان|وام|خودرو)/).filter((word) => word.length > 2);
                return targetWords.some((word) => word.length >= 4 && categoryName.includes(word));
              });
          };

          // Exact service links select that exact item. Homepage category shortcuts
          // select the first active service in the matching category automatically.
          if (serviceTarget) {
            const target = normalize(serviceTarget);
            const selectedService = allServices.find((service) => normalize(service.name) === target)
              || allServices.find((service) => normalize(service.name).includes(target) || target.includes(normalize(service.name)));
            if (selectedService) {
              setServiceId(String(selectedService.id));
            } else {
              const matchedCategory = findCategory(serviceTarget);
              if (matchedCategory?.services[0]) setServiceId(String(matchedCategory.services[0].id));
            }
          } else if (categoryTarget) {
            const matchedCategory = findCategory(categoryTarget);
            if (matchedCategory?.services[0]) setServiceId(String(matchedCategory.services[0].id));
          }
        }
      })
      .catch((err) => {
        if (active) setServicesError(err instanceof Error ? err.message : "خطا در دریافت خدمات.");
      })
      .finally(() => {
        if (active) setServicesLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setTrackingCode("");

    if (!/^0[0-9]{10}$/.test(phone.trim())) {
      setError("شماره تماس باید ۱۱ رقم و با صفر شروع شود.");
      return;
    }
    if (!serviceId) {
      setError("لطفاً خدمت موردنظر را انتخاب کنید.");
      return;
    }
    if (files.length > 5) {
      setError("حداکثر ۵ فایل می‌توانید ارسال کنید.");
      return;
    }
    const totalSize = files.reduce((sum, file) => sum + file.size, 0);
    if (totalSize > MAX_TOTAL_SIZE) {
      setError("حجم مجموع فایل‌ها نباید بیشتر از ۴ مگابایت باشد.");
      return;
    }

    const form = event.currentTarget;
    const payload = new FormData();
    payload.append("customer_name", name.trim());
    payload.append("phone", phone.trim());
    payload.append("service_id", serviceId);
    payload.append("description", description.trim());
    files.forEach((file) => payload.append("files", file));

    setBusy(true);
    try {
      const response = await fetch("/api/orders", { method: "POST", body: payload });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "ثبت سفارش انجام نشد.");
      setTrackingCode(result.trackingCode);
      form.reset();
      setName("");
      setPhone("");
      setServiceId("");
      setDescription("");
      setFiles([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ارتباط با سرور.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteShell active="order">
    <main className="container center" style={{ maxWidth: 760, paddingTop: 36, paddingBottom: 64 }}>
      <section className="panel" style={{ padding: 24, borderRadius: 20 }}>
        <span className="small">کافی‌نت عصر نوین</span>
        <h1 style={{ marginTop: 8 }}>ثبت سفارش آنلاین</h1>
        <p className="muted">اطلاعات سفارش و مدارک لازم را وارد کنید. سفارش شما در سامانه ثبت می‌شود و کد پیگیری دریافت می‌کنید.</p>

        <form className="form" onSubmit={submitOrder}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="customer-name">نام و نام خانوادگی *</label>
              <input id="customer-name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} />
            </div>
            <div className="field">
              <label htmlFor="customer-phone">شماره تماس *</label>
              <input id="customer-phone" type="tel" inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value)} required maxLength={11} placeholder="09xxxxxxxxx" />
            </div>
          </div>

          <div className="field">
            <label htmlFor="service">خدمت موردنظر *</label>
            <HoverSelect id="service" value={serviceId} onChange={setServiceId} required disabled={servicesLoading || !!servicesError || categories.length === 0}
              placeholder={servicesLoading ? "در حال دریافت خدمات..." : "انتخاب خدمت"}
              groups={categories.map(category => ({ label: category.name, options: category.services.map(item => ({ value: String(item.id), label: `${item.name}${item.price !== null ? ` — ${item.price.toLocaleString("fa-IR")} تومان` : " — اعلام هزینه توسط مدیر"}` })) }))} />
            {servicesError && <span className="small" role="alert">{servicesError}</span>}
            {!servicesLoading && !servicesError && categories.length === 0 && <span className="small muted">هنوز خدمتی برای سفارش فعال نشده است.</span>}
          </div>

          <div className="field">
            <label htmlFor="description">توضیحات سفارش *</label>
            <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} required minLength={5} maxLength={3000} rows={5} placeholder="لطفاً توضیح دهید چه کاری باید انجام شود..." />
          </div>

          <div className="field">
            <label htmlFor="order-files">مدارک و فایل‌ها (اختیاری)</label>
            <input id="order-files" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onChange={(e) => setFiles(Array.from(e.target.files || []))} />
            <span className="small muted">حداکثر ۵ فایل با مجموع حجم ۴ مگابایت؛ فرمت‌های PDF، JPG، PNG و Word پذیرفته می‌شوند.</span>
          </div>

          <button className="btn" type="submit" disabled={busy || servicesLoading || !!servicesError || categories.length === 0}>
            {busy ? "در حال ثبت سفارش..." : "ثبت سفارش"}
          </button>
        </form>

        {error && <div className="notice error" role="alert" style={{ marginTop: 16 }}>{error}</div>}
        {trackingCode && (
          <div className="notice success" role="status" style={{ marginTop: 20 }}>
            <h2 style={{ fontSize: 20 }}>سفارش شما با موفقیت ثبت شد.</h2>
            <p>کد پیگیری خود را یادداشت کنید:</p>
            <strong dir="ltr" style={{ display: "inline-block", fontSize: 24, letterSpacing: 1 }}>{trackingCode}</strong>
            <p className="small">برای مشاهده وضعیت سفارش، از صفحه پیگیری استفاده کنید.</p>
            <div className="app-shell-result-actions">
              <a className="btn" href="/track">پیگیری سفارش</a>
              <button className="btn secondary" type="button" onClick={() => setTrackingCode("")}>ثبت سفارش جدید</button>
              <a className="app-shell-text-link" href="/">بازگشت به صفحه اصلی</a>
            </div>
          </div>
        )}
      </section>
      <p className="muted small" style={{ textAlign: "center", marginTop: 18 }}>
        پشتیبانی: <a href="tel:09903014996">09903014996</a>
      </p>
    </main>
    </SiteShell>
  );
}

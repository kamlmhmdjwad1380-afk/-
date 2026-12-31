"use client";

import { useMemo, useState } from "react";

const services = [
  "ثبت‌نام دانشگاه و کنکور",
  "ثبت‌نام خودرو و طرح‌های فروش",
  "خدمات تأمین اجتماعی",
  "نوبت‌دهی اینترنتی پزشکان",
  "خدمات بانکی و دولتی",
  "ثبت‌نام آزمون‌ها",
  "خدمات نظام وظیفه",
  "خدمات مالیاتی",
  "ثبت‌نام وام",
  "تایپ و ویرایش",
  "پرینت و اسکن",
  "ترجمه و تبدیل PDF و Word",
  "طراحی رزومه",
  "سایر خدمات اینترنتی",
];

const contacts = {
  telegram: "https://t.me/mmmm88774411",
  eitaa: "https://eitaa.com/Mm123344",
  bale: "https://ble.ir/mmm14054",
  whatsapp: "https://wa.me/989903014996",
};

export default function OrderPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const orderText = useMemo(() => {
    const fileNames = files ? Array.from(files).map((file) => file.name).join("، ") : "ندارد";
    return [
      "سلام، برای ثبت سفارش در کافی‌نت عصر نوین پیام می‌دهم.",
      "",
      `نام و نام خانوادگی: ${name}`,
      `شماره تماس: ${phone}`,
      `خدمت درخواستی: ${service}`,
      `توضیحات: ${description}`,
      `نام فایل‌های انتخاب‌شده: ${fileNames}`,
      "",
      "لطفاً سفارش من را بررسی کنید.",
    ].join("\n");
  }, [name, phone, service, description, files]);

  const encodedText = encodeURIComponent(orderText);
  const telegramUrl = `${contacts.telegram}?text=${encodedText}`;
  const whatsappUrl = `${contacts.whatsapp}?text=${encodedText}`;

  function prepareOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !phone.trim() || !service || description.trim().length < 5) {
      setError("لطفاً همه موارد ضروری را کامل کنید و توضیحات را حداقل ۵ حرف بنویسید.");
      setMessage("");
      return;
    }
    if (!/^0[0-9]{10}$/.test(phone.trim())) {
      setError("شماره تماس باید ۱۱ رقم و با صفر شروع شود.");
      setMessage("");
      return;
    }
    setError("");
    setMessage("اطلاعات سفارش آماده شد. پیام‌رسان موردنظر را انتخاب کنید و پس از باز شدن برنامه، پیام را ارسال کنید.");
  }

  async function copyOrder() {
    try {
      await navigator.clipboard.writeText(orderText);
      setMessage("متن سفارش کپی شد. حالا وارد پیام‌رسان شوید و آن را ارسال کنید.");
    } catch {
      setError("کپی خودکار در این مرورگر در دسترس نیست؛ از دکمه تلگرام یا واتساپ استفاده کنید.");
    }
  }

  return (
    <main className="container center" style={{ maxWidth: 760, paddingTop: 36, paddingBottom: 64 }}>
      <a href="/" style={{ display: "inline-block", marginBottom: 18 }}>← بازگشت به صفحه اصلی</a>
      <section className="panel" style={{ padding: 24, borderRadius: 20 }}>
        <span className="small">کافی‌نت عصر نوین</span>
        <h1 style={{ marginTop: 8 }}>ثبت سفارش آنلاین</h1>
        <p className="muted">اطلاعات سفارش را وارد کنید؛ سپس آن را از طریق پیام‌رسان دلخواه برای ما بفرستید.</p>

        <form className="form" onSubmit={prepareOrder}>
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
            <select id="service" value={service} onChange={(e) => setService(e.target.value)} required>
              <option value="">انتخاب خدمت</option>
              {services.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>

          <div className="field">
            <label htmlFor="description">توضیحات سفارش *</label>
            <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} required minLength={5} maxLength={3000} rows={5} placeholder="لطفاً توضیح دهید چه کاری باید انجام شود..." />
          </div>

          <div className="field">
            <label htmlFor="order-files">مدارک و فایل‌ها (اختیاری)</label>
            <input id="order-files" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onChange={(e) => setFiles(e.target.files)} />
            <span className="small muted">فایل‌ها به‌صورت خودکار به پیام‌رسان منتقل نمی‌شوند. پس از باز شدن پیام‌رسان، آن‌ها را دستی به پیام پیوست کنید. حداکثر حجم هر فایل را مطابق محدودیت همان پیام‌رسان انتخاب کنید.</span>
          </div>

          <button className="btn" type="submit">آماده‌سازی سفارش</button>
        </form>

        {error && <div className="notice error" role="alert" style={{ marginTop: 16 }}>{error}</div>}
        {message && <div className="notice success" role="status" style={{ marginTop: 16 }}>{message}</div>}

        {message && !error && (
          <div style={{ marginTop: 20 }}>
            <h2 style={{ fontSize: 20 }}>ارسال سفارش با پیام‌رسان</h2>
            <p className="muted small">برای تلگرام و واتساپ متن سفارش در پنجره پیام آماده می‌شود. در ایتا و بله، متن را کپی و در گفت‌وگو جای‌گذاری کنید.</p>
            <div className="actions" style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <a className="btn" href={telegramUrl} target="_blank" rel="noreferrer">ارسال با تلگرام</a>
              <a className="btn" href={contacts.eitaa} target="_blank" rel="noreferrer">بازکردن ایتا</a>
              <a className="btn" href={contacts.bale} target="_blank" rel="noreferrer">بازکردن بله</a>
              <a className="btn" href={whatsappUrl} target="_blank" rel="noreferrer">ارسال با واتساپ</a>
              <button className="btn secondary" type="button" onClick={copyOrder}>کپی متن سفارش</button>
            </div>
            <p className="small muted" style={{ marginTop: 14 }}>توجه: سفارش فقط پس از فشردن دکمه ارسال در پیام‌رسان به دست ما می‌رسد. این صفحه فعلاً سفارش را در پایگاه داده ذخیره نمی‌کند. رمز عبور و اطلاعات محرمانه سامانه‌ها را در توضیحات ارسال نکنید.</p>
          </div>
        )}
      </section>
      <p className="muted small" style={{ textAlign: "center", marginTop: 18 }}>پشتیبانی: <a href="tel:09903014996">09903014996</a></p>
    </main>
  );
}

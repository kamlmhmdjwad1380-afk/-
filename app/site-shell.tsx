"use client";
import type { ReactNode } from "react";
type Props = { children: ReactNode; active?: "order" | "services" | "track" | "admin" | "admin-services" };
export default function SiteShell({ children, active }: Props) {
  const links = [{ href: "/", label: "صفحه اصلی" }, { href: "/services", label: "خدمات" }, { href: "/order", label: "ثبت سفارش" }, { href: "/track", label: "پیگیری سفارش" }];
  return <div className="app-shell">
    <div className="app-shell-top"><div className="app-shell-inner"><span>خدمات کافی‌نت، بدون نیاز به مراجعه حضوری</span><a href="tel:09903014996">پشتیبانی: ۰۹۹۰۳۰۱۴۹۹۶</a></div></div>
    <header className="app-shell-header"><div className="app-shell-inner app-shell-head">
      <a className="brand-lockup" href="/" aria-label="کافی‌نت عصر نوین"><span className="brand-mark">۳۱۵</span><span className="brand-copy"><strong>کافی‌نت عصر نوین</strong><small>خدمات آنلاین و غیرحضوری</small></span></a>
      <nav className="app-shell-nav" aria-label="منوی اصلی">{links.map(link => <a key={link.href} href={link.href} className={(active === "order" && link.href === "/order") || (active === "services" && link.href === "/services") || (active === "track" && link.href === "/track") ? "active" : ""}>{link.label}</a>)}</nav>
      <div className="app-shell-actions"><a className="app-shell-admin" href="/admin">مدیریت</a><a className="btn" href="/order">ثبت سفارش آنلاین</a></div>
    </div></header>
    {active && <div className="app-shell-inner app-shell-back-wrap"><a className="app-shell-back" href={active === "order" ? "/services" : active === "admin-services" ? "/admin" : "/"} aria-label="بازگشت به صفحه قبلی"><span aria-hidden="true">→</span><span>{active === "order" ? "بازگشت به فهرست خدمات" : active === "admin-services" ? "بازگشت به پنل مدیریت" : "بازگشت به صفحه اصلی"}</span></a></div>}
    {children}
    <footer className="app-shell-footer"><div className="app-shell-inner app-shell-footer-grid">
      <div><a className="brand-lockup" href="/"><span className="brand-mark">۳۱۵</span><span className="brand-copy"><strong>کافی‌نت عصر نوین</strong><small>تمام خدمات کافی‌نت، آنلاین و آسان</small></span></a><p>درخواست خود را آنلاین ثبت کنید و با کد اختصاصی، وضعیت آن را پیگیری کنید.</p></div>
      <div><strong>دسترسی سریع</strong><a href="/">صفحه اصلی</a><a href="/services">فهرست خدمات</a><a href="/order">ثبت سفارش</a><a href="/track">پیگیری سفارش</a></div>
      <div><strong>ارتباط با ما</strong><a href="tel:09903014996">۰۹۹۰۳۰۱۴۹۹۶</a><a href="https://wa.me/989903014996">واتساپ</a><a href="https://t.me/mmmm88774411">تلگرام</a></div>
    </div><div className="app-shell-inner app-shell-copy">© کافی‌نت عصر نوین — تمام حقوق محفوظ است.</div></footer>
    <nav className="app-shell-mobile"><a href="/services">خدمات</a><a href="/track">پیگیری</a><a href="/order">ثبت سفارش</a></nav>
  </div>;
}

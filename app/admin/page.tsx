'use client';

import { useState } from 'react';
import SiteShell from "../site-shell";
import HoverSelect from "../components/hover-select";

const statuses = ['ثبت شده', 'در انتظار بررسی', 'در حال انجام', 'منتظر پرداخت', 'تکمیل شده', 'لغو شده'];

type OrderFile = { path: string; name: string; type?: string; size?: number; url?: string | null };
type Order = {
  id: string;
  tracking_code: string;
  customer_name: string;
  phone: string;
  service: string;
  description?: string;
  files?: OrderFile[];
  status: string;
  price: number | null;
  admin_note: string | null;
};

export default function AdminPage() {
  const [logged, setLogged] = useState(false);
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [msg, setMsg] = useState('');

  async function login(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: user, password: pass }),
    });
    const j = await r.json();
    if (!r.ok) {
      setMsg(j.error);
      return;
    }
    setLogged(true);
    await load();
  }

  async function load() {
    const r = await fetch('/api/admin/orders', { cache: 'no-store' });
    const j = await r.json();
    if (r.ok) setOrders(j.orders || []);
    else setMsg(j.error || 'خطا در دریافت سفارش‌ها');
  }

  async function update(id: string, status: string, price: string, note: string) {
    const r = await fetch('/api/admin/orders/' + id, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status,
        price: price === '' ? null : Number(price),
        admin_note: note,
      }),
    });
    const j = await r.json();
    setMsg(r.ok ? 'تغییرات ذخیره شد' : j.error);
    if (r.ok) await load();
  }

  return (
    <SiteShell active="admin">
    <main className="container center">
      <h1>پنل مدیریت</h1>
      {!logged ? (
        <form className="panel form" onSubmit={login}>
          <div className="field">
            <label>نام کاربری مدیر</label>
            <input value={user} onChange={e => setUser(e.target.value)} required autoComplete="username" />
          </div>
          <div className="field">
            <label>رمز عبور</label>
            <input type="password" value={pass} onChange={e => setPass(e.target.value)} required autoComplete="current-password" />
          </div>
          <button className="btn">ورود امن</button>
          {msg && <div className="notice error">{msg}</div>}
        </form>
      ) : (
        <>
          <div className="row">
            <h3>سفارش‌ها</h3>
            <div className="app-shell-result-actions">
              <a className="btn secondary" href="/admin/services">مدیریت خدمات و تعرفه‌ها</a>
              <button className="btn secondary" onClick={load}>به‌روزرسانی</button>
            </div>
          </div>
          <div className="table-wrap admin-orders-wrap">
            <table className="admin-orders-table">
              <thead>
                <tr>
                  <th>کد</th><th>مشتری</th><th>تماس</th><th>خدمت</th><th>مدارک</th>
                  <th>وضعیت</th><th>هزینه (تومان)</th><th>پیام به مشتری</th><th>ذخیره</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => <AdminRow key={order.id} order={order} onSave={update} />)}
              </tbody>
            </table>
          </div>
          {msg && <p className="notice">{msg}</p>}
        </>
      )}
    </main>
    </SiteShell>
  );
}

function AdminRow({ order, onSave }: {
  order: Order;
  onSave: (id: string, status: string, price: string, note: string) => void;
}) {
  const [status, setStatus] = useState(order.status);
  const [price, setPrice] = useState(order.price?.toString() || '');
  const [note, setNote] = useState(order.admin_note || '');

  return (
    <tr>
      <td dir="ltr" data-label="کد پیگیری">{order.tracking_code}</td>
      <td data-label="مشتری">{order.customer_name}</td>
      <td data-label="شماره تماس">{order.phone}</td>
      <td data-label="خدمت">{order.service}</td>
      <td data-label="مدارک">
        {order.files?.length ? (
          <div className="file-links">
            {order.files.map((file, index) => file.url ? (
              <div key={file.path || index}>
                <a href={file.url} target="_blank" rel="noopener noreferrer" download>
                  دانلود {file.name || `فایل ${index + 1}`}
                </a>
              </div>
            ) : <div key={file.path || index}>{file.name}: لینک در دسترس نیست</div>)}
          </div>
        ) : 'بدون فایل'}
      </td>
      <td data-label="وضعیت سفارش">
        <HoverSelect value={status} onChange={setStatus} ariaLabel="وضعیت سفارش" options={statuses.map(s => ({ value: s, label: s }))} />
      </td>
      <td data-label="هزینه (تومان)"><input value={price} onChange={e => setPrice(e.target.value)} type="number" min="0" style={{ width: 110 }} /></td>
      <td data-label="پیام به مشتری"><input value={note} onChange={e => setNote(e.target.value)} style={{ width: 170 }} /></td>
      <td data-label="عملیات"><button className="btn" onClick={() => onSave(order.id, status, price, note)}>ذخیره</button></td>
    </tr>
  );
}

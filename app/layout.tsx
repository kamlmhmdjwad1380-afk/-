import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'کافی‌نت عصر نوین | خدمات آنلاین', description: 'ثبت سفارش آنلاین خدمات کافی‌نت عصر نوین و پیگیری وضعیت سفارش' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="fa" dir="rtl"><body>{children}</body></html>; }

import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
const COOKIE = 'asr_admin_session';
function sign(value: string) { const secret = process.env.ADMIN_SESSION_SECRET; if (!secret || secret.length < 32) throw new Error('ADMIN_SESSION_SECRET باید حداقل ۳۲ نویسه باشد.'); return createHmac('sha256', secret).update(value).digest('hex'); }
export function createAdminToken() { const value = `${process.env.ADMIN_USERNAME}:${Date.now()}`; return `${value}.${sign(value)}`; }
export async function isAdmin() { const token = (await cookies()).get(COOKIE)?.value; if (!token) return false; const parts = token.split('.'); if (parts.length !== 3) return false; const value = `${parts[0]}.${parts[1]}`; const age = Date.now() - Number(parts[1]); if (!Number.isFinite(age) || age < 0 || age > 1000 * 60 * 60 * 12) return false; try { const expected = sign(value); const a = Buffer.from(expected); const b = Buffer.from(parts[2]); return a.length === b.length && timingSafeEqual(a, b) && parts[0] === process.env.ADMIN_USERNAME; } catch { return false; } }
export const adminCookieName = COOKIE;

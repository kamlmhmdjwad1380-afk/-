import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
const COOKIE = 'asr_admin_session';
function sign(value: string) { const secret = process.env.ADMIN_SESSION_SECRET; if (!secret || secret.length < 32) throw new Error('ADMIN_SESSION_SECRET باید حداقل ۳۲ نویسه باشد.'); return createHmac('sha256', secret).update(value).digest('hex'); }
export function createAdminToken() { const username = process.env.ADMIN_USERNAME || ''; const timestamp = String(Date.now()); const value = `${username}:${timestamp}`; return `${username}.${timestamp}.${sign(value)}`; }
export async function isAdmin() { const token = (await cookies()).get(COOKIE)?.value; if (!token) return false; const parts = token.split('.'); if (parts.length !== 3) return false; const [username, timestamp, signature] = parts; const age = Date.now() - Number(timestamp); if (!Number.isFinite(age) || age < 0 || age > 1000 * 60 * 60 * 12 || username !== process.env.ADMIN_USERNAME) return false; try { const expected = sign(`${username}:${timestamp}`); const a = Buffer.from(expected); const b = Buffer.from(signature); return a.length === b.length && timingSafeEqual(a, b); } catch { return false; } }
export const adminCookieName = COOKIE;

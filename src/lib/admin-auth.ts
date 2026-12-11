/** @format */

import 'server-only';

import crypto from 'crypto';
import { io } from 'next/cache';
import { cookies } from 'next/headers';

const SESSION_COOKIE = 'dummi_vault_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 days

function getSessionSecret(): string {
	const secret = process.env.ADMIN_SESSION_SECRET;
	if (!secret || secret.length < 16) {
		throw new Error('ADMIN_SESSION_SECRET must be set (at least 16 chars).');
	}
	return secret;
}

function sha256(value: string): Buffer {
	return crypto.createHash('sha256').update(value, 'utf8').digest();
}

export function verifyAdminPassword(candidate: string): boolean {
	const expected = process.env.ADMIN_PASSWORD;
	if (!expected || !candidate) return false;
	return crypto.timingSafeEqual(sha256(candidate), sha256(expected));
}

function signToken(payload: string): string {
	return crypto
		.createHmac('sha256', getSessionSecret())
		.update(payload, 'utf8')
		.digest('base64url');
}

function createSignedCookieValue(): string {
	const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
	const nonce = crypto.randomBytes(8).toString('hex');
	const payload = `admin.${exp}.${nonce}`;
	const sig = signToken(payload);
	return `${payload}.${sig}`;
}

function verifySignedCookieValue(token: string): boolean {
	const parts = token.split('.');
	if (parts.length !== 4) return false;
	const [role, expRaw, nonce, sig] = parts;
	if (role !== 'admin' || !expRaw || !nonce || !sig) return false;

	const exp = Number(expRaw);
	if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
		return false;
	}

	const payload = `${role}.${expRaw}.${nonce}`;
	const expectedSig = signToken(payload);
	const a = Buffer.from(sig, 'utf8');
	const b = Buffer.from(expectedSig, 'utf8');
	if (a.length !== b.length) return false;
	return crypto.timingSafeEqual(a, b);
}

export async function isAdminAuthenticated(): Promise<boolean> {
	await io();
	const cookieStore = await cookies();
	const token = cookieStore.get(SESSION_COOKIE)?.value;
	if (!token) return false;
	try {
		return verifySignedCookieValue(token);
	} catch {
		return false;
	}
}

export async function createAdminSession(): Promise<void> {
	const cookieStore = await cookies();
	cookieStore.set(SESSION_COOKIE, createSignedCookieValue(), {
		httpOnly: true,
		sameSite: 'lax',
		secure: process.env.NODE_ENV === 'production',
		path: '/',
		maxAge: SESSION_TTL_SECONDS,
	});
}

export async function clearAdminSession(): Promise<void> {
	const cookieStore = await cookies();
	cookieStore.set(SESSION_COOKIE, '', {
		httpOnly: true,
		sameSite: 'lax',
		secure: process.env.NODE_ENV === 'production',
		path: '/',
		maxAge: 0,
	});
}

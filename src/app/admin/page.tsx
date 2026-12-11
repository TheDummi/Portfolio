/** @format */

import AdminDashboardClient from '@/components/AdminDashboardClient';
import AdminLoginForm from '@/components/AdminLoginForm';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { hasSteamGridDbKey } from '@/lib/game-lookup';
import { getUncachedAdminGames } from '@/lib/games-db';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
	title: 'Admin — Game Vault',
	robots: {
		index: false,
		follow: false,
	},
};

function AdminSkeleton() {
	return (
		<div className='mx-auto flex min-h-[70dvh] w-full max-w-6xl items-center justify-center px-5 py-16'>
			<div className='h-10 w-48 animate-pulse rounded-full bg-surface' />
		</div>
	);
}

async function AdminGate() {
	const authed = await isAdminAuthenticated();
	if (!authed) {
		return <AdminLoginForm />;
	}

	const games = await getUncachedAdminGames();
	const todayIso = new Date().toISOString().slice(0, 10);
	return (
		<AdminDashboardClient
			initialGames={games}
			todayIso={todayIso}
			hasSteamGridDb={hasSteamGridDbKey()}
		/>
	);
}

export default function AdminPage() {
	return (
		<Suspense fallback={<AdminSkeleton />}>
			<AdminGate />
		</Suspense>
	);
}

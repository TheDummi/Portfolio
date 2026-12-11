/** @format */

import 'server-only';

import type { GameEntry } from '@/data/games';
import { connectToDatabase } from '@/lib/mongodb';
import { GameModel, serializeGameDoc, type GameDoc } from '@/models/Game';
import { cacheLife, cacheTag } from 'next/cache';

export const GAMES_CACHE_TAG = 'games';

export function gameCacheTag(slug: string): string {
	return `game-${slug}`;
}

export async function getCachedGames(): Promise<GameEntry[]> {
	'use cache';
	cacheTag(GAMES_CACHE_TAG);
	cacheLife('vault');

	if (!process.env.MONGODB_URI) {
		return [];
	}

	await connectToDatabase();
	const docs = await GameModel.find()
		.sort({ playedDate: -1, createdAt: -1 })
		.lean<GameDoc[]>();

	return docs.map(serializeGameDoc);
}

export async function getCachedGameBySlug(
	slug: string,
): Promise<GameEntry | null> {
	'use cache';
	const normalized = slug.trim().toLowerCase();
	cacheTag(GAMES_CACHE_TAG, gameCacheTag(normalized));

	if (!normalized) {
		cacheLife('minutes');
		return null;
	}

	// Derive from the hard-cached vault list so opening any review page incurs 0 extra DB reads
	const games = await getCachedGames();
	const found = games.find((g) => g.slug === normalized) ?? null;

	if (!found) {
		cacheLife('minutes');
		return null;
	}

	cacheLife('vault');
	return found;
}

export async function getUncachedAdminGames(): Promise<GameEntry[]> {
	await connectToDatabase();
	const docs = await GameModel.find()
		.sort({ playedDate: -1, createdAt: -1 })
		.lean<GameDoc[]>();
	return docs.map(serializeGameDoc);
}

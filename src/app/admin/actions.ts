/** @format */

'use server';

import {
	calculateOverallScore,
	GAME_SCORE_CATEGORIES,
	type CoverMotif,
	type GameEntry,
	type GameScores,
	type GameStatus,
} from '@/data/games';
import {
	clearAdminSession,
	createAdminSession,
	isAdminAuthenticated,
	verifyAdminPassword,
} from '@/lib/admin-auth';
import {
	fetchExternalGameDetails,
	searchExternalGames,
	type ExternalGameDetails,
	type ExternalGameSearchItem,
	type LookupSource,
} from '@/lib/game-lookup';
import { gameCacheTag, GAMES_CACHE_TAG } from '@/lib/games-db';
import { connectToDatabase } from '@/lib/mongodb';
import { GameModel, serializeGameDoc, type GameDoc } from '@/models/Game';
import { revalidatePath, updateTag } from 'next/cache';

export interface AuthActionState {
	error?: string;
}

export interface SaveGameActionState {
	ok?: boolean;
	message?: string;
	error?: string;
	savedSlug?: string;
	game?: GameEntry;
}

const VALID_STATUSES: ReadonlySet<GameStatus> = new Set([
	'playing',
	'finished',
	'replaying',
	'dropped',
]);

const VALID_MOTIFS: ReadonlySet<CoverMotif> = new Set([
	'orbit',
	'spire',
	'laurel',
	'mountain',
	'ring',
	'prism',
]);

const MONTHS = [
	'Jan',
	'Feb',
	'Mar',
	'Apr',
	'May',
	'Jun',
	'Jul',
	'Aug',
	'Sep',
	'Oct',
	'Nov',
	'Dec',
] as const;

function slugify(value: string): string {
	return value
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 80);
}

function formatPlayedLabel(isoDate: string): string {
	const match = /^(\d{4})-(\d{2})/.exec(isoDate);
	if (!match) return isoDate;
	const year = match[1];
	const monthIdx = Number(match[2]) - 1;
	const month = MONTHS[monthIdx];
	return month ? `${month} ${year}` : year;
}

function sanitizeImageUrl(raw: string): string | undefined {
	const trimmed = raw.trim();
	if (!trimmed) return undefined;
	if (
		trimmed.startsWith('/') ||
		trimmed.startsWith('https://') ||
		trimmed.startsWith('http://')
	) {
		return trimmed;
	}
	return undefined;
}

function parseHexColor(raw: string, fallback: string): string {
	const trimmed = raw.trim();
	return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : fallback;
}

function parseLines(raw: string): string[] {
	return raw
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter(Boolean);
}

function parseTags(raw: string): string[] {
	return raw
		.split(',')
		.map((tag) => tag.trim())
		.filter(Boolean);
}

export async function loginAdminAction(
	_prevState: AuthActionState,
	formData: FormData,
): Promise<AuthActionState> {
	const password = String(formData.get('password') ?? '');
	if (!password.trim()) {
		return { error: 'Enter your admin password to unlock the vault.' };
	}

	if (!verifyAdminPassword(password)) {
		return { error: 'Incorrect password. Double-check ADMIN_PASSWORD in .env.local.' };
	}

	await createAdminSession();
	revalidatePath('/admin');
	return {};
}

export async function logoutAdminAction(): Promise<void> {
	await clearAdminSession();
	revalidatePath('/admin');
}

export async function saveGameAction(
	_prevState: SaveGameActionState,
	formData: FormData,
): Promise<SaveGameActionState> {
	if (!(await isAdminAuthenticated())) {
		return { error: 'Session expired. Please sign in again.' };
	}

	const title = String(formData.get('title') ?? '').trim();
	const studio = String(formData.get('studio') ?? '').trim();
	const oneLiner = String(formData.get('oneLiner') ?? '').trim();
	const rawSlug = String(formData.get('slug') ?? '').trim();
	const originalSlug = String(formData.get('originalSlug') ?? '')
		.trim()
		.toLowerCase();

	if (!title || !studio) {
		return {
			error: 'Title and studio are required.',
		};
	}

	const slug = slugify(rawSlug || title);
	if (!slug) {
		return { error: 'Could not generate a valid URL slug from the title.' };
	}

	const releaseYear = Number(formData.get('releaseYear'));
	if (
		!Number.isInteger(releaseYear) ||
		releaseYear < 1970 ||
		releaseYear > 2100
	) {
		return { error: 'Release year must be a 4-digit year between 1970 and 2100.' };
	}

	const playedDate = String(formData.get('playedDate') ?? '').trim();
	if (!/^\d{4}-\d{2}-\d{2}$/.test(playedDate)) {
		return { error: 'Played date must be a valid YYYY-MM-DD date.' };
	}

	const customPlayedLabel = String(formData.get('playedLabel') ?? '').trim();
	const playedLabel = customPlayedLabel || formatPlayedLabel(playedDate);
	const platform = String(formData.get('platform') ?? 'PC').trim() || 'PC';

	const rawStatus = String(formData.get('status') ?? 'finished') as GameStatus;
	const status: GameStatus = VALID_STATUSES.has(rawStatus)
		? rawStatus
		: 'finished';

	const rawMotif = String(formData.get('motif') ?? 'orbit') as CoverMotif;
	const motif: CoverMotif = VALID_MOTIFS.has(rawMotif) ? rawMotif : 'orbit';

	const hoursRaw = Number(formData.get('hours') ?? 0);
	const hours = Number.isFinite(hoursRaw) && hoursRaw >= 0 ? Math.round(hoursRaw * 10) / 10 : 0;

	const scores: GameScores = {
		story: null,
		music: null,
		gameplay: null,
		mechanics: null,
		lore: null,
		immersion: null,
		pacing: null,
		replayability: null,
	};

	let gradedCount = 0;
	for (const cat of GAME_SCORE_CATEGORIES) {
		const isNa = formData.get(`score_${cat.key}_na`) === 'on';
		if (isNa) {
			scores[cat.key] = null;
			continue;
		}
		const rawVal = String(formData.get(`score_${cat.key}`) ?? '').trim();
		if (!rawVal) {
			scores[cat.key] = null;
			continue;
		}
		const num = Number(rawVal);
		if (!Number.isFinite(num) || num < 0 || num > 10) {
			return { error: `${cat.label} score must be between 0 and 10.` };
		}
		scores[cat.key] = Math.round(num * 10) / 10;
		gradedCount += 1;
	}

	if (gradedCount === 0) {
		return { error: 'Grade at least one section (0–10) to calculate a score.' };
	}

	const rating = calculateOverallScore(scores);
	const accent = parseHexColor(String(formData.get('accent') ?? ''), '#f22c46');
	const secondaryAccent = parseHexColor(
		String(formData.get('secondaryAccent') ?? ''),
		'#1f2433',
	);

	const coverImage = sanitizeImageUrl(String(formData.get('coverImage') ?? ''));
	const backgroundImage = sanitizeImageUrl(
		String(formData.get('backgroundImage') ?? ''),
	);
	const soundtrackPick = String(formData.get('soundtrackPick') ?? '').trim();
	const vibeTags = parseTags(String(formData.get('vibeTags') ?? ''));
	const review = parseLines(String(formData.get('review') ?? ''));
	const standoutMoments = parseLines(
		String(formData.get('standoutMoments') ?? ''),
	);

	try {
		await connectToDatabase();

		// Prevent accidental slug collision when creating a new game or renaming a slug
		if (!originalSlug || originalSlug !== slug) {
			const existing = await GameModel.findOne({ slug }).lean();
			if (existing) {
				return {
					error: `A game with slug "${slug}" already exists. Choose a different slug or edit that entry.`,
				};
			}
		}

		const docPayload: GameDoc = {
			slug,
			title,
			studio,
			releaseYear,
			playedDate,
			playedLabel,
			platform,
			status,
			scores,
			rating,
			hours,
			accent,
			secondaryAccent,
			motif,
			coverImage,
			backgroundImage,
			oneLiner,
			vibeTags,
			soundtrackPick,
			review,
			standoutMoments,
		};

		const filterSlug = originalSlug || slug;
		const saved = await GameModel.findOneAndUpdate(
			{ slug: filterSlug },
			{ $set: docPayload },
			{ upsert: true, new: true, runValidators: true },
		).lean<GameDoc | null>();

		updateTag(GAMES_CACHE_TAG);
		updateTag(gameCacheTag(slug));
		if (originalSlug && originalSlug !== slug) {
			updateTag(gameCacheTag(originalSlug));
		}
		revalidatePath('/admin');

		return {
			ok: true,
			savedSlug: slug,
			game: saved ? serializeGameDoc(saved) : undefined,
			message: originalSlug
				? `Saved changes to "${title}" (Overall ${rating.toFixed(1)}).`
				: `Added "${title}" to your Game Vault (Overall ${rating.toFixed(1)}).`,
		};
	} catch (err) {
		return {
			error:
				err instanceof Error ? err.message : 'Failed to save game to MongoDB.',
		};
	}
}

export async function deleteGameAction(
	slug: string,
): Promise<{ ok: boolean; error?: string }> {
	if (!(await isAdminAuthenticated())) {
		return { ok: false, error: 'Session expired. Please sign in again.' };
	}

	const normalized = slug.trim().toLowerCase();
	if (!normalized) {
		return { ok: false, error: 'Missing game slug.' };
	}

	try {
		await connectToDatabase();
		await GameModel.deleteOne({ slug: normalized });
		updateTag(GAMES_CACHE_TAG);
		updateTag(gameCacheTag(normalized));
		revalidatePath('/admin');
		return { ok: true };
	} catch (err) {
		return {
			ok: false,
			error:
				err instanceof Error ? err.message : 'Failed to delete game entry.',
		};
	}
}

export async function searchGamesLookupAction(query: string): Promise<{
	ok: boolean;
	source?: LookupSource;
	results?: ExternalGameSearchItem[];
	error?: string;
}> {
	if (!(await isAdminAuthenticated())) {
		return { ok: false, error: 'Session expired. Please sign in again.' };
	}

	const trimmed = query.trim();
	if (trimmed.length < 2) {
		return { ok: true, results: [] };
	}

	try {
		const { source, results } = await searchExternalGames(trimmed);
		return { ok: true, source, results };
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : 'Game search failed.',
		};
	}
}

export async function fetchGameLookupDetailsAction(input: {
	source: LookupSource;
	id: number;
	name?: string;
}): Promise<{
	ok: boolean;
	details?: ExternalGameDetails;
	error?: string;
}> {
	if (!(await isAdminAuthenticated())) {
		return { ok: false, error: 'Session expired. Please sign in again.' };
	}

	if (!Number.isFinite(input.id) || input.id <= 0) {
		return { ok: false, error: 'Invalid game ID.' };
	}

	try {
		const details = await fetchExternalGameDetails(input);
		if (!details) {
			return {
				ok: false,
				error: 'Could not load metadata or artwork for that title.',
			};
		}
		return { ok: true, details };
	} catch (err) {
		return {
			ok: false,
			error:
				err instanceof Error ? err.message : 'Failed to fetch game details.',
		};
	}
}

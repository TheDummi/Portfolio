/** @format */

import 'server-only';

export type LookupSource = 'steamgriddb' | 'steam';

export interface ExternalGameSearchItem {
	id: number;
	source: LookupSource;
	name: string;
	releaseYear?: number;
	types: string[];
	verified?: boolean;
	thumbnail?: string;
}

export interface ArtworkOption {
	id: string;
	url: string;
	thumb: string;
	width?: number;
	height?: number;
	label?: string;
}

export interface ExternalGameDetails {
	source: LookupSource;
	id: number;
	title: string;
	studio?: string;
	releaseYear?: number;
	vibeTags: string[];
	summary?: string;
	platforms: string[];
	covers: ArtworkOption[];
	banners: ArtworkOption[];
}

const SGDB_BASE = 'https://www.steamgriddb.com/api/v2';

export function hasSteamGridDbKey(): boolean {
	return Boolean(process.env.STEAMGRIDDB_API_KEY?.trim());
}

function getSgdbHeaders(): HeadersInit {
	const key = process.env.STEAMGRIDDB_API_KEY?.trim();
	if (!key) {
		throw new Error('STEAMGRIDDB_API_KEY is not configured.');
	}
	return {
		Authorization: `Bearer ${key}`,
		Accept: 'application/json',
	};
}

function normalizeTitle(value: string): string {
	return value
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, ' ')
		.trim();
}

function stripHtml(raw: string): string {
	return raw
		.replace(/<[^>]+>/g, ' ')
		.replace(/&quot;/g, '"')
		.replace(/&#39;|&apos;/g, "'")
		.replace(/&amp;/g, '&')
		.replace(/&nbsp;/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

function parseYearFromDateString(value?: string): number | undefined {
	if (!value) return undefined;
	const match = value.match(/\b(19[7-9]\d|20\d{2})\b/);
	return match ? Number(match[1]) : undefined;
}

function yearFromUnixSeconds(ts?: number | null): number | undefined {
	if (typeof ts !== 'number' || !Number.isFinite(ts) || ts <= 0) {
		return undefined;
	}
	const year = new Date(ts * 1000).getUTCFullYear();
	return year >= 1970 && year <= 2100 ? year : undefined;
}

async function fetchJson<T>(
	url: string,
	init?: RequestInit,
	timeoutMs = 7000,
	revalidateSeconds = 86400,
): Promise<T | null> {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);
	try {
		const res = await fetch(url, {
			...init,
			signal: controller.signal,
			next: { revalidate: revalidateSeconds },
		});
		if (!res.ok) return null;
		return (await res.json()) as T;
	} catch {
		return null;
	} finally {
		clearTimeout(timer);
	}
}

async function urlExists(url: string, timeoutMs = 2500): Promise<boolean> {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);
	try {
		const res = await fetch(url, {
			method: 'HEAD',
			signal: controller.signal,
			next: { revalidate: 86400 },
		});
		return res.ok;
	} catch {
		return false;
	} finally {
		clearTimeout(timer);
	}
}

// --- Steam Store public API (zero-key fallback + metadata enricher) ---

interface SteamStoreSearchResponse {
	items?: Array<{
		id: number;
		name: string;
		tiny_image?: string;
	}>;
}

interface SteamAppDetailsEntry {
	success: boolean;
	data?: {
		name?: string;
		short_description?: string;
		developers?: string[];
		publishers?: string[];
		header_image?: string;
		background?: string;
		background_raw?: string;
		genres?: Array<{ description?: string }>;
		release_date?: { date?: string };
		screenshots?: Array<{
			id?: number;
			path_thumbnail?: string;
			path_full?: string;
		}>;
		platforms?: {
			windows?: boolean;
			mac?: boolean;
			linux?: boolean;
		};
	};
}

async function searchSteamStore(term: string): Promise<ExternalGameSearchItem[]> {
	const data = await fetchJson<SteamStoreSearchResponse>(
		`https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(term)}&l=english&cc=US`,
		{ headers: { Accept: 'application/json' } },
	);

	return (data?.items ?? []).slice(0, 10).map((item) => ({
		id: item.id,
		source: 'steam' as const,
		name: item.name,
		types: ['steam'],
		thumbnail: item.tiny_image,
	}));
}

async function fetchSteamAppDetails(
	appId: number,
): Promise<ExternalGameDetails | null> {
	const raw = await fetchJson<Record<string, SteamAppDetailsEntry>>(
		`https://store.steampowered.com/api/appdetails?appids=${appId}&l=english&cc=US`,
		{ headers: { Accept: 'application/json' } },
	);

	const entry = raw?.[String(appId)];
	if (!entry?.success || !entry.data) return null;

	const d = entry.data;
	const baseCdn = `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appId}`;
	const candidateCovers: ArtworkOption[] = [
		{
			id: `steam-cover-2x-${appId}`,
			url: `${baseCdn}/library_600x900_2x.jpg`,
			thumb: `${baseCdn}/library_600x900.jpg`,
			width: 600,
			height: 900,
			label: 'Steam 600×900 HD',
		},
		{
			id: `steam-cover-1x-${appId}`,
			url: `${baseCdn}/library_600x900.jpg`,
			thumb: `${baseCdn}/library_600x900.jpg`,
			width: 600,
			height: 900,
			label: 'Steam 600×900',
		},
	];

	const candidateBanners: ArtworkOption[] = [
		{
			id: `steam-hero-2x-${appId}`,
			url: `${baseCdn}/library_hero_2x.jpg`,
			thumb: `${baseCdn}/library_hero.jpg`,
			width: 3840,
			height: 1240,
			label: 'Steam Hero HD',
		},
		{
			id: `steam-hero-${appId}`,
			url: `${baseCdn}/library_hero.jpg`,
			thumb: `${baseCdn}/library_hero.jpg`,
			width: 1920,
			height: 620,
			label: 'Steam Hero',
		},
	];

	// Probe Steam library cover/hero URLs in parallel so we never offer a 404
	const [coverChecks, bannerChecks] = await Promise.all([
		Promise.all(candidateCovers.map((c) => urlExists(c.url))),
		Promise.all(candidateBanners.map((b) => urlExists(b.url))),
	]);

	const covers: ArtworkOption[] = [];
	for (let i = 0; i < candidateCovers.length; i++) {
		if (coverChecks[i]) {
			covers.push(candidateCovers[i]);
			break; // Keep the sharpest available Steam vertical box cover
		}
	}
	if (covers.length === 0 && d.header_image) {
		covers.push({
			id: `steam-header-${appId}`,
			url: d.header_image,
			thumb: d.header_image,
			label: 'Steam Header',
		});
	}

	const banners: ArtworkOption[] = [];
	for (let i = 0; i < candidateBanners.length; i++) {
		if (bannerChecks[i]) {
			banners.push(candidateBanners[i]);
			break;
		}
	}
	if (d.background_raw) {
		banners.push({
			id: `steam-bg-raw-${appId}`,
			url: d.background_raw,
			thumb: d.background ?? d.background_raw,
			label: 'Steam Backdrop',
		});
	}
	for (const shot of (d.screenshots ?? []).slice(0, 4)) {
		if (shot.path_full) {
			banners.push({
				id: `steam-shot-${shot.id ?? banners.length}`,
				url: shot.path_full,
				thumb: shot.path_thumbnail ?? shot.path_full,
				label: 'Screenshot',
			});
		}
	}

	const platforms: string[] = [];
	if (d.platforms?.windows) platforms.push('PC');
	if (d.platforms?.mac) platforms.push('macOS');
	if (d.platforms?.linux) platforms.push('Linux');

	return {
		source: 'steam',
		id: appId,
		title: d.name ?? '',
		studio: d.developers?.[0] ?? d.publishers?.[0],
		releaseYear: parseYearFromDateString(d.release_date?.date),
		vibeTags: (d.genres ?? [])
			.map((g) => g.description?.trim())
			.filter((g): g is string => Boolean(g))
			.slice(0, 4),
		summary: d.short_description ? stripHtml(d.short_description) : undefined,
		platforms: platforms.length > 0 ? platforms : ['PC'],
		covers,
		banners,
	};
}

// --- SteamGridDB API v2 (PlayStation, Nintendo, Xbox, PC covers & banners) ---

interface SgdbGameRecord {
	id: number;
	name: string;
	types?: string[];
	verified?: boolean;
	release_date?: number | null;
}

interface SgdbAssetRecord {
	id: number;
	score?: number;
	style?: string;
	width?: number;
	height?: number;
	url: string;
	thumb: string;
}

interface SgdbResponse<T> {
	success: boolean;
	data?: T;
}

function mapSgdbTypesToPlatforms(types: string[] = []): string[] {
	const map: Record<string, string> = {
		steam: 'PC (Steam)',
		epic: 'PC (Epic)',
		gog: 'PC (GOG)',
		origin: 'PC (EA)',
		uplay: 'PC (Ubisoft)',
		bnet: 'PC (Battle.net)',
		psn: 'PlayStation',
		ps4: 'PS4',
		ps5: 'PS5',
		xbox: 'Xbox',
		switch: 'Switch',
		nintendo: 'Nintendo',
	};
	const labels = types
		.map((t) => map[t.toLowerCase()] ?? t.toUpperCase())
		.filter(Boolean);
	return Array.from(new Set(labels));
}

export async function searchExternalGames(rawQuery: string): Promise<{
	source: LookupSource;
	results: ExternalGameSearchItem[];
}> {
	const query = rawQuery.trim();
	if (query.length < 2) {
		return {
			source: hasSteamGridDbKey() ? 'steamgriddb' : 'steam',
			results: [],
		};
	}

	if (hasSteamGridDbKey()) {
		const sgdb = await fetchJson<SgdbResponse<SgdbGameRecord[]>>(
			`${SGDB_BASE}/search/autocomplete/${encodeURIComponent(query)}`,
			{ headers: getSgdbHeaders() },
		);

		if (sgdb?.success && Array.isArray(sgdb.data)) {
			return {
				source: 'steamgriddb',
				results: sgdb.data.slice(0, 10).map((item) => ({
					id: item.id,
					source: 'steamgriddb' as const,
					name: item.name,
					releaseYear: yearFromUnixSeconds(item.release_date),
					types: item.types ?? [],
					verified: item.verified,
				})),
			};
		}
	}

	const steamResults = await searchSteamStore(query);
	return { source: 'steam', results: steamResults };
}

export async function fetchExternalGameDetails(params: {
	source: LookupSource;
	id: number;
	name?: string;
}): Promise<ExternalGameDetails | null> {
	if (params.source === 'steam') {
		return fetchSteamAppDetails(params.id);
	}

	if (!hasSteamGridDbKey()) {
		return null;
	}

	const headers = getSgdbHeaders();

	const [gameRes, portraitGridsRes, heroesRes] = await Promise.all([
		fetchJson<SgdbResponse<SgdbGameRecord>>(
			`${SGDB_BASE}/games/id/${params.id}`,
			{ headers },
		),
		fetchJson<SgdbResponse<SgdbAssetRecord[]>>(
			`${SGDB_BASE}/grids/game/${params.id}?dimensions=600x900&types=static&nsfw=false&epilepsy=false&limit=12`,
			{ headers },
		),
		fetchJson<SgdbResponse<SgdbAssetRecord[]>>(
			`${SGDB_BASE}/heroes/game/${params.id}?types=static&nsfw=false&epilepsy=false&limit=8`,
			{ headers },
		),
	]);

	const title = gameRes?.data?.name ?? params.name ?? '';
	if (!title) return null;

	let rawGrids = portraitGridsRes?.data ?? [];
	if (rawGrids.length === 0) {
		// Broaden to any static grid if no exact 600x900 cover exists
		const fallbackGrids = await fetchJson<SgdbResponse<SgdbAssetRecord[]>>(
			`${SGDB_BASE}/grids/game/${params.id}?types=static&nsfw=false&epilepsy=false&limit=8`,
			{ headers },
		);
		rawGrids = fallbackGrids?.data ?? [];
	}

	const covers: ArtworkOption[] = rawGrids.map((g) => ({
		id: `sgdb-grid-${g.id}`,
		url: g.url,
		thumb: g.thumb || g.url,
		width: g.width,
		height: g.height,
		label: g.style ? `SGDB · ${g.style}` : 'SteamGridDB',
	}));

	const banners: ArtworkOption[] = (heroesRes?.data ?? []).map((h) => ({
		id: `sgdb-hero-${h.id}`,
		url: h.url,
		thumb: h.thumb || h.url,
		width: h.width,
		height: h.height,
		label: h.style ? `Hero · ${h.style}` : 'Hero',
	}));

	let studio: string | undefined;
	let releaseYear = yearFromUnixSeconds(gameRes?.data?.release_date);
	let vibeTags: string[] = [];
	let summary: string | undefined;

	// Best-effort zero-key Steam metadata enrichment (studio, genres, description) if title matches on Steam
	const steamMatches = await searchSteamStore(title);
	const exactSteam = steamMatches.find(
		(m) => normalizeTitle(m.name) === normalizeTitle(title),
	);
	if (exactSteam) {
		const steamDetails = await fetchSteamAppDetails(exactSteam.id);
		if (steamDetails) {
			studio = steamDetails.studio;
			releaseYear = releaseYear ?? steamDetails.releaseYear;
			vibeTags = steamDetails.vibeTags;
			summary = steamDetails.summary;
			if (covers.length === 0) covers.push(...steamDetails.covers);
			if (banners.length === 0) banners.push(...steamDetails.banners);
		}
	}

	return {
		source: 'steamgriddb',
		id: params.id,
		title,
		studio,
		releaseYear,
		vibeTags,
		summary,
		platforms: mapSgdbTypesToPlatforms(gameRes?.data?.types),
		covers,
		banners,
	};
}

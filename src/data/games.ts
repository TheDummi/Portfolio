/** @format */

export type GameStatus = 'playing' | 'finished' | 'replaying' | 'dropped';

export type CoverMotif =
	| 'orbit'
	| 'spire'
	| 'laurel'
	| 'mountain'
	| 'ring'
	| 'prism';

export type GameScoreCategory =
	| 'story'
	| 'music'
	| 'gameplay'
	| 'mechanics'
	| 'lore'
	| 'immersion'
	| 'pacing'
	| 'replayability';

/** Grade each section from 0–10, or set to `null` if a category does not apply to the game. */
export type GameScores = Record<GameScoreCategory, number | null>;

export const GAME_SCORE_CATEGORIES: ReadonlyArray<{
	key: GameScoreCategory;
	label: string;
	shortLabel: string;
}> = [
	{ key: 'story', label: 'Story', shortLabel: 'Story' },
	{ key: 'music', label: 'Music', shortLabel: 'Music' },
	{ key: 'gameplay', label: 'Gameplay', shortLabel: 'Gameplay' },
	{ key: 'mechanics', label: 'Mechanics', shortLabel: 'Mechanics' },
	{ key: 'lore', label: 'Lore', shortLabel: 'Lore' },
	{ key: 'immersion', label: 'Immersion', shortLabel: 'Immersion' },
	{ key: 'pacing', label: 'Pacing', shortLabel: 'Pacing' },
	{ key: 'replayability', label: 'Replayability', shortLabel: 'Replay' },
];

export interface GameInput {
	slug: string;
	title: string;
	studio: string;
	releaseYear: number;
	playedDate: string;
	playedLabel: string;
	platform: string;
	status: GameStatus;
	/** Per-section grades (0–10, or null if N/A). Overall `rating` is automatically calculated from these. */
	scores: GameScores;
	verdict?: string;
	hours: number;
	accent: string;
	secondaryAccent: string;
	motif: CoverMotif;
	/** Optional: drop an image in /public/games/ or paste a URL */
	coverImage?: string;
	/** Optional: wide background artwork URL for the review page hero */
	backgroundImage?: string;
	oneLiner: string;
	vibeTags: string[];
	soundtrackPick: string;
	review: string[];
	standoutMoments: string[];
}

export interface GameEntry extends GameInput {
	/** Automatically computed average (0–10, 1 decimal) of all graded `scores` sections. */
	rating: number;
}

export function calculateOverallScore(scores: GameScores): number {
	const graded = Object.values(scores).filter(
		(value): value is number => typeof value === 'number' && Number.isFinite(value),
	);
	if (graded.length === 0) return 0;
	const average = graded.reduce((sum, n) => sum + n, 0) / graded.length;
	return Math.round(average * 10) / 10;
}

export function formatScore(value: number | null): string {
	if (value === null || !Number.isFinite(value)) return '—';
	return value.toFixed(1);
}

export const GAME_STATUS_META: Record<
	GameStatus,
	{ label: string; dotClass: string; badgeClass: string }
> = {
	playing: {
		label: 'Playing',
		dotClass: 'bg-accent',
		badgeClass: 'status-playing',
	},
	finished: {
		label: 'Finished',
		dotClass: 'bg-emerald-500',
		badgeClass: 'status-finished',
	},
	replaying: {
		label: 'Replaying',
		dotClass: 'bg-sky-500',
		badgeClass: 'status-replaying',
	},
	dropped: {
		label: 'Dropped',
		dotClass: 'bg-muted',
		badgeClass: 'status-dropped',
	},
};

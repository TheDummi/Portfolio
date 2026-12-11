/** @format */

'use client';

import {
	deleteGameAction,
	fetchGameLookupDetailsAction,
	logoutAdminAction,
	saveGameAction,
	searchGamesLookupAction,
	type SaveGameActionState,
} from '@/app/admin/actions';
import {
	calculateOverallScore,
	GAME_SCORE_CATEGORIES,
	GAME_STATUS_META,
	type GameEntry,
	type GameScoreCategory,
	type GameScores,
	type GameStatus,
} from '@/data/games';
import type {
	ArtworkOption,
	ExternalGameSearchItem,
	LookupSource,
} from '@/lib/game-lookup';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
	useActionState,
	useCallback,
	useEffect,
	useId,
	useRef,
	useState,
	useTransition,
	type CSSProperties,
} from 'react';
import GameCoverArt from './GameCoverArt';
import {
	ArrowLeftIcon,
	ArrowUpRightIcon,
	CloseIcon,
	GamepadIcon,
	SearchIcon,
} from './Icons';
import LocaleNumber from './LocaleNumber';

const STATUS_OPTIONS: { value: GameStatus; label: string }[] = [
	{ value: 'playing', label: 'Playing' },
	{ value: 'finished', label: 'Finished' },
	{ value: 'replaying', label: 'Replaying' },
	{ value: 'dropped', label: 'Dropped' },
];

const QUICK_PLATFORMS = [
	'PC',
	'PS5',
	'PS4',
	'PS3',
	'PS2',
	'Switch',
	'Xbox',
	'Steam Deck',
];

type StudioTab = 'details' | 'artwork' | 'notes';
type AdminView = 'library' | 'editor';

interface DraftForm {
	originalSlug: string;
	slug: string;
	title: string;
	studio: string;
	releaseYear: string;
	playedDate: string;
	playedLabel: string;
	platform: string;
	status: GameStatus;
	hours: string;
	coverImage: string;
	backgroundImage: string;
	oneLiner: string;
	vibeTags: string;
	soundtrackPick: string;
	review: string;
	standoutMoments: string;
	scores: GameScores;
}

function toSlug(value: string): string {
	return value
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 80);
}

function createEmptyDraft(todayIso: string): DraftForm {
	return {
		originalSlug: '',
		slug: '',
		title: '',
		studio: '',
		releaseYear: todayIso.slice(0, 4),
		playedDate: todayIso,
		playedLabel: '',
		platform: 'PC',
		status: 'finished',
		hours: '0',
		coverImage: '',
		backgroundImage: '',
		oneLiner: '',
		vibeTags: '',
		soundtrackPick: '',
		review: '',
		standoutMoments: '',
		scores: {
			story: 8.5,
			music: 8.5,
			gameplay: 8.5,
			mechanics: 8.5,
			lore: 8.5,
			immersion: 8.5,
			pacing: 8.5,
			replayability: 8.0,
		},
	};
}

function draftFromGame(game: GameEntry): DraftForm {
	return {
		originalSlug: game.slug,
		slug: game.slug,
		title: game.title,
		studio: game.studio,
		releaseYear: String(game.releaseYear),
		playedDate: game.playedDate,
		playedLabel: game.playedLabel,
		platform: game.platform,
		status: game.status,
		hours: String(game.hours),
		coverImage: game.coverImage ?? '',
		backgroundImage: game.backgroundImage ?? '',
		oneLiner: game.oneLiner,
		vibeTags: game.vibeTags.join(', '),
		soundtrackPick: game.soundtrackPick,
		review: game.review.join('\n'),
		standoutMoments: game.standoutMoments.join('\n'),
		scores: { ...game.scores },
	};
}

const INITIAL_SAVE_STATE: SaveGameActionState = {};

const STUDIO_TABS: { id: StudioTab; label: string }[] = [
	{ id: 'details', label: 'Details & Grades' },
	{ id: 'artwork', label: 'Artwork' },
	{ id: 'notes', label: 'Review & Notes' },
];

export default function AdminDashboardClient({
	initialGames,
	todayIso,
	hasSteamGridDb,
}: {
	initialGames: GameEntry[];
	todayIso: string;
	hasSteamGridDb: boolean;
}) {
	const router = useRouter();
	const [view, setView] = useState<AdminView>('library');
	const [activeTab, setActiveTab] = useState<StudioTab>('details');
	const [draft, setDraft] = useState<DraftForm>(() =>
		createEmptyDraft(todayIso),
	);
	const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
	const [libraryQuery, setLibraryQuery] = useState('');
	const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(
		null,
	);
	const [toast, setToast] = useState<{
		id: number;
		message: string;
		tone: 'success' | 'error';
	} | null>(null);
	const [srAnnouncement, setSrAnnouncement] = useState('');
	const [isMutating, startTransition] = useTransition();

	const toastId = useId();
	const toastRef = useRef<HTMLDivElement>(null);
	const toastTimerRef = useRef<number | null>(null);
	const toastPausedRef = useRef(false);
	const toastSeqRef = useRef(0);
	const lastFocusBeforeToastRef = useRef<HTMLElement | null>(null);

	// External SteamGridDB / Steam Store lookup state
	const [lookupQuery, setLookupQuery] = useState('');
	const [lookupResults, setLookupResults] = useState<ExternalGameSearchItem[]>(
		[],
	);
	const [lookupSource, setLookupSource] = useState<LookupSource>(
		hasSteamGridDb ? 'steamgriddb' : 'steam',
	);
	const [lookupError, setLookupError] = useState<string | null>(null);
	const [lookupMessage, setLookupMessage] = useState<string | null>(null);
	const [isSearchingLookup, setIsSearchingLookup] = useState(false);
	const [loadingDetailsId, setLoadingDetailsId] = useState<number | null>(null);
	const [coverOptions, setCoverOptions] = useState<ArtworkOption[]>([]);
	const [bannerOptions, setBannerOptions] = useState<ArtworkOption[]>([]);

	const tabRefs = useRef<Record<StudioTab, HTMLButtonElement | null>>({
		details: null,
		artwork: null,
		notes: null,
	});
	const titleInputRef = useRef<HTMLInputElement>(null);
	const studioInputRef = useRef<HTMLInputElement>(null);

	const [saveState, saveFormAction, isSaving] = useActionState(
		saveGameAction,
		INITIAL_SAVE_STATE,
	);

	const hideToast = useCallback((returnFocus = false) => {
		if (toastTimerRef.current !== null) {
			window.clearTimeout(toastTimerRef.current);
			toastTimerRef.current = null;
		}
		const el = toastRef.current;
		if (el && typeof el.hidePopover === 'function') {
			try {
				if (el.matches(':popover-open')) el.hidePopover();
			} catch {
				// Ignore if already closed
			}
		}
		setToast(null);
		if (returnFocus) {
			lastFocusBeforeToastRef.current?.focus();
		}
	}, []);

	const scheduleToastDismiss = useCallback(
		(tone: 'success' | 'error') => {
			if (toastTimerRef.current !== null) {
				window.clearTimeout(toastTimerRef.current);
				toastTimerRef.current = null;
			}
			// Keep errors visible until dismissed; auto-dismiss success toasts when not hovered/focused
			if (tone !== 'success') return;
			toastTimerRef.current = window.setTimeout(() => {
				const el = toastRef.current;
				const hasFocus =
					Boolean(el) && Boolean(el?.contains(document.activeElement));
				if (toastPausedRef.current || hasFocus) return;
				hideToast(false);
			}, 4200);
		},
		[hideToast],
	);

	const showToast = useCallback(
		(message: string, tone: 'success' | 'error' = 'success') => {
			if (document.activeElement instanceof HTMLElement) {
				lastFocusBeforeToastRef.current = document.activeElement;
			}
			toastSeqRef.current += 1;
			setToast({ id: toastSeqRef.current, message, tone });

			// Announce visible message text via ariaNotify() with live-region fallback
			const docWithNotify = document as Document & {
				ariaNotify?: (text: string) => void;
			};
			if (typeof docWithNotify.ariaNotify === 'function') {
				docWithNotify.ariaNotify(message);
			} else {
				setSrAnnouncement('');
				window.setTimeout(() => setSrAnnouncement(message), 16);
			}

			window.requestAnimationFrame(() => {
				const el = toastRef.current;
				if (el && typeof el.showPopover === 'function') {
					try {
						if (!el.matches(':popover-open')) el.showPopover();
					} catch {
						// Ignore if already open
					}
				}
			});
			scheduleToastDismiss(tone);
		},
		[scheduleToastDismiss],
	);

	useEffect(() => {
		return () => {
			if (toastTimerRef.current !== null) {
				window.clearTimeout(toastTimerRef.current);
			}
		};
	}, []);

	// After a save completes, sync form state and display a non-intrusive toast
	useEffect(() => {
		if (!saveState.ok && !saveState.error) return;
		const saved = saveState.ok ? saveState.game : undefined;
		const timer = window.setTimeout(() => {
			if (saveState.error) {
				showToast(saveState.error, 'error');
				return;
			}
			if (saved) {
				setDraft(draftFromGame(saved));
				setSlugManuallyEdited(true);
				showToast(saveState.message ?? 'Saved.', 'success');
				router.refresh();
			}
		}, 0);
		return () => window.clearTimeout(timer);
	}, [saveState, router, showToast]);

	const liveOverall = calculateOverallScore(draft.scores);
	const gradedCount = GAME_SCORE_CATEGORIES.filter(
		(cat) => draft.scores[cat.key] !== null,
	).length;

	const filteredGames = initialGames.filter((g) => {
		const q = libraryQuery.trim().toLowerCase();
		if (!q) return true;
		return `${g.title} ${g.studio} ${g.platform} ${g.slug}`
			.toLowerCase()
			.includes(q);
	});

	const openEditorForGame = (game: GameEntry) => {
		setDraft(draftFromGame(game));
		setSlugManuallyEdited(true);
		setConfirmDeleteSlug(null);
		setLookupQuery(game.title);
		setLookupResults([]);
		setLookupError(null);
		setLookupMessage(null);
		setCoverOptions([]);
		setBannerOptions([]);
		setActiveTab('details');
		setView('editor');
	};

	const openBlankEditor = () => {
		setDraft(createEmptyDraft(todayIso));
		setSlugManuallyEdited(false);
		setConfirmDeleteSlug(null);
		setLookupQuery('');
		setLookupResults([]);
		setLookupError(null);
		setLookupMessage(null);
		setCoverOptions([]);
		setBannerOptions([]);
		setActiveTab('details');
		setView('editor');
	};

	const backToLibrary = () => {
		setView('library');
		setConfirmDeleteSlug(null);
		setLookupResults([]);
		setLookupError(null);
		setLookupMessage(null);
	};

	const runLookupSearch = async (rawTerm: string) => {
		const term = rawTerm.trim();
		if (term.length < 2) {
			setLookupError('Type at least 2 characters to search.');
			setLookupResults([]);
			return;
		}
		setIsSearchingLookup(true);
		setLookupError(null);
		setLookupMessage(null);
		try {
			const res = await searchGamesLookupAction(term);
			if (!res.ok) {
				setLookupError(res.error ?? 'Search failed.');
				setLookupResults([]);
				return;
			}
			const list = res.results ?? [];
			if (res.source) setLookupSource(res.source);
			setLookupResults(list);
			if (list.length === 0) {
				setLookupMessage(`No matches found for "${term}".`);
			}
		} finally {
			setIsSearchingLookup(false);
		}
	};

	const handleApplyLookupItem = async (
		item: ExternalGameSearchItem,
		mode: 'new-from-library' | 'enrich-current',
	) => {
		setLoadingDetailsId(item.id);
		setLookupError(null);
		setLookupMessage(null);
		try {
			const res = await fetchGameLookupDetailsAction({
				source: item.source,
				id: item.id,
				name: item.name,
			});
			if (!res.ok || !res.details) {
				setLookupError(res.error ?? 'Could not load game details.');
				return;
			}

			const d = res.details;
			setCoverOptions(d.covers);
			setBannerOptions(d.banners);
			setLookupResults([]);

			if (mode === 'new-from-library') {
				const fresh = createEmptyDraft(todayIso);
				const nextTitle = d.title || item.name;
				setDraft({
					...fresh,
					title: nextTitle,
					slug: toSlug(nextTitle),
					studio: d.studio ?? '',
					releaseYear: d.releaseYear ? String(d.releaseYear) : fresh.releaseYear,
					vibeTags: d.vibeTags.join(', '),
					oneLiner: d.summary ?? '',
					coverImage: d.covers[0]?.url ?? '',
					backgroundImage: d.banners[0]?.url ?? '',
				});
				setSlugManuallyEdited(false);
				setConfirmDeleteSlug(null);
				setActiveTab('details');
				setView('editor');
			} else {
				setDraft((prev) => {
					const isNew = !prev.originalSlug;
					const nextTitle = isNew
						? d.title || prev.title
						: prev.title || d.title;
					const nextSlug =
						isNew && !slugManuallyEdited ? toSlug(nextTitle) : prev.slug;

					return {
						...prev,
						title: nextTitle,
						slug: nextSlug,
						studio:
							d.studio && (isNew || !prev.studio) ? d.studio : prev.studio,
						releaseYear:
							d.releaseYear && isNew
								? String(d.releaseYear)
								: prev.releaseYear,
						vibeTags:
							d.vibeTags.length > 0 && !prev.vibeTags.trim()
								? d.vibeTags.join(', ')
								: prev.vibeTags,
						oneLiner:
							d.summary && !prev.oneLiner.trim() ? d.summary : prev.oneLiner,
						coverImage: d.covers[0]?.url ?? prev.coverImage,
						backgroundImage: d.banners[0]?.url ?? prev.backgroundImage,
					};
				});
			}

			const artSummary = `${d.covers.length} cover${d.covers.length === 1 ? '' : 's'} · ${d.banners.length} banner${d.banners.length === 1 ? '' : 's'}`;
			setLookupMessage(`Loaded "${d.title}" (${artSummary}).`);
		} finally {
			setLoadingDetailsId(null);
		}
	};

	const handleScoreChange = (key: GameScoreCategory, raw: string) => {
		const num = Number(raw);
		setDraft((prev) => ({
			...prev,
			scores: {
				...prev.scores,
				[key]: Number.isFinite(num)
					? Math.max(0, Math.min(10, Math.round(num * 10) / 10))
					: null,
			},
		}));
	};

	const handleToggleNa = (key: GameScoreCategory, checked: boolean) => {
		setDraft((prev) => ({
			...prev,
			scores: {
				...prev.scores,
				[key]: checked ? null : 8.5,
			},
		}));
	};

	const handleDelete = (slug: string) => {
		startTransition(async () => {
			const res = await deleteGameAction(slug);
			if (res.ok) {
				setConfirmDeleteSlug(null);
				showToast(`Deleted "${slug}" from your Game Vault.`, 'success');
				setView('library');
				router.refresh();
			} else {
				showToast(res.error ?? 'Failed to delete game.', 'error');
			}
		});
	};

	const handleLogout = () => {
		startTransition(async () => {
			await logoutAdminAction();
			router.refresh();
		});
	};

	const handleTabKeyDown = (
		e: React.KeyboardEvent<HTMLButtonElement>,
		index: number,
	) => {
		let nextIndex = index;
		if (e.key === 'ArrowRight') nextIndex = (index + 1) % STUDIO_TABS.length;
		else if (e.key === 'ArrowLeft')
			nextIndex = (index - 1 + STUDIO_TABS.length) % STUDIO_TABS.length;
		else if (e.key === 'Home') nextIndex = 0;
		else if (e.key === 'End') nextIndex = STUDIO_TABS.length - 1;
		else return;

		e.preventDefault();
		const nextTab = STUDIO_TABS[nextIndex].id;
		setActiveTab(nextTab);
		tabRefs.current[nextTab]?.focus();
	};

	// Route focus to the first missing required field even if user submits from Artwork/Notes tab
	const handleBeforeSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		if (!draft.title.trim()) {
			e.preventDefault();
			setActiveTab('details');
			window.setTimeout(() => titleInputRef.current?.focus(), 0);
			return;
		}
		if (!draft.studio.trim()) {
			e.preventDefault();
			setActiveTab('details');
			window.setTimeout(() => studioInputRef.current?.focus(), 0);
		}
	};

	const previewGame: GameEntry = {
		slug: draft.slug || 'preview',
		title: draft.title || 'Untitled Game',
		studio: draft.studio || 'Studio',
		releaseYear: Number(draft.releaseYear) || 2026,
		playedDate: draft.playedDate,
		playedLabel: draft.playedLabel || draft.playedDate,
		platform: draft.platform || 'PC',
		status: draft.status,
		scores: draft.scores,
		rating: liveOverall,
		hours: Number(draft.hours) || 0,
		accent: '#f22c46',
		secondaryAccent: '#1f2433',
		motif: 'orbit',
		coverImage: draft.coverImage.trim() || undefined,
		backgroundImage: draft.backgroundImage.trim() || undefined,
		oneLiner: draft.oneLiner,
		vibeTags: [],
		soundtrackPick: draft.soundtrackPick,
		review: [],
		standoutMoments: [],
	};

	const activeStatusMeta = GAME_STATUS_META[draft.status];

	return (
		<div className='mx-auto w-full max-w-4xl px-5 pt-7 pb-16 sm:px-8 sm:pt-10'>
			{/* Clean, minimal top studio bar */}
			<header className='mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4'>
				<div className='flex items-center gap-3'>
					<Link
						href='/'
						className='inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/75 px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-border-strong hover:text-foreground'
					>
						<ArrowLeftIcon className='h-3.5 w-3.5' />
						<span>dummi.me</span>
					</Link>
					<div className='flex items-center gap-2'>
						<GamepadIcon className='h-4 w-4 text-accent' />
						<h1 className='font-display text-lg font-bold tracking-tight text-foreground sm:text-xl'>
							Vault Studio
						</h1>
						<span className='rounded-full border border-border bg-surface px-2 py-0.5 font-mono text-[11px] text-subtle'>
							<LocaleNumber value={initialGames.length} />
						</span>
					</div>
				</div>

				<div className='flex items-center gap-2'>
					{view === 'library' ? (
						<button
							type='button'
							onClick={openBlankEditor}
							className='cursor-pointer rounded-full bg-accent px-3.5 py-1.5 text-xs font-semibold text-on-accent transition-opacity hover:opacity-90'
						>
							+ Manual Entry
						</button>
					) : (
						<button
							type='button'
							onClick={backToLibrary}
							className='inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface/75 px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong'
						>
							<ArrowLeftIcon className='h-3.5 w-3.5' />
							<span>All Games</span>
						</button>
					)}
					<Link
						href='/games'
						className='inline-flex items-center gap-1 rounded-full border border-border bg-surface/75 px-3.5 py-1.5 text-xs font-medium text-muted transition-colors hover:border-border-strong hover:text-foreground'
					>
						<span>Live Vault</span>
						<ArrowUpRightIcon className='h-3.5 w-3.5' />
					</Link>
					<button
						type='button'
						onClick={handleLogout}
						disabled={isMutating}
						className='cursor-pointer rounded-full border border-transparent px-3 py-1.5 text-xs font-medium text-subtle transition-colors hover:text-accent disabled:opacity-50'
					>
						Sign Out
					</button>
				</div>
			</header>

			{/* Top-layer toast notification region (persistent-toast-notifications) */}
			<div role='region' aria-label='Notifications'>
				<p className='sr-only'>Vault Studio notifications</p>
				<div aria-live='polite' className='sr-only'>
					{srAnnouncement}
				</div>

				<div
					id={toastId}
					ref={toastRef}
					popover='manual'
					onMouseEnter={() => {
						toastPausedRef.current = true;
					}}
					onMouseLeave={() => {
						toastPausedRef.current = false;
						if (toast) scheduleToastDismiss(toast.tone);
					}}
					onFocusCapture={() => {
						toastPausedRef.current = true;
					}}
					onBlurCapture={(e) => {
						if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
							toastPausedRef.current = false;
							if (toast) scheduleToastDismiss(toast.tone);
						}
					}}
					onToggle={(e) => {
						if (
							(e.nativeEvent as ToggleEvent).newState === 'closed' &&
							toast !== null
						) {
							hideToast(false);
						}
					}}
					className='vault-toast'
				>
					{toast ? (
						<div
							className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-[0_18px_50px_rgba(0,0,0,0.38)] backdrop-blur-xl ${
								toast.tone === 'error'
									? 'border-accent/55 bg-surface/95 text-accent'
									: 'border-emerald-500/45 bg-surface/95 text-foreground'
							}`}
						>
							<span
								aria-hidden='true'
								className={`h-2 w-2 shrink-0 rounded-full ${
									toast.tone === 'error' ? 'bg-accent' : 'bg-emerald-400'
								}`}
							/>
							<span className='min-w-0 flex-1 leading-snug'>
								{toast.tone === 'error' ? `Error: ${toast.message}` : toast.message}
							</span>
							<button
								type='button'
								popoverTarget={toastId}
								popoverTargetAction='hide'
								onClick={() => hideToast(true)}
								aria-label='Dismiss notification'
								className='inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-subtle transition-colors hover:bg-hover-tint hover:text-foreground'
							>
								<CloseIcon className='h-3.5 w-3.5' />
							</button>
						</div>
					) : null}
				</div>
			</div>

			{view === 'library' ? (
				/* ---------------- VIEW 1: LIBRARY STAGE ---------------- */
				<div className='flex flex-col gap-10'>
					{/* Spotlight quick-log search */}
					<section aria-label='Search and log a new game'>
						<search className='flex gap-2'>
							<label className='relative flex-1'>
								<span className='sr-only'>
									Search PlayStation, PC, Switch, or Xbox games
								</span>
								<SearchIcon className='pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-subtle' />
								<input
									type='search'
									enterKeyHint='search'
									value={lookupQuery}
									onChange={(e) => setLookupQuery(e.target.value)}
									onKeyDown={(e) => {
										if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
											e.preventDefault();
											void runLookupSearch(lookupQuery);
										}
									}}
									placeholder={
										hasSteamGridDb
											? 'Search PlayStation, PC, Switch, or Xbox titles...'
											: 'Search Steam titles...'
									}
									className='min-h-[50px] w-full rounded-2xl border border-border-strong bg-surface/90 py-2.5 pr-4 pl-11 text-base text-foreground placeholder:text-subtle transition-colors focus:border-accent focus:outline-none'
								/>
							</label>
							<button
								type='button'
								disabled={isSearchingLookup}
								onClick={() => void runLookupSearch(lookupQuery)}
								className='min-h-[50px] shrink-0 cursor-pointer rounded-2xl bg-accent px-6 text-sm font-semibold text-on-accent transition-opacity hover:opacity-90 disabled:opacity-50'
							>
								{isSearchingLookup ? 'Searching...' : 'Search'}
							</button>
						</search>

						<div role='status' aria-live='polite' className='mt-2 min-h-0'>
							{lookupError ? (
								<p className='text-xs font-medium text-accent'>
									Error: {lookupError}
								</p>
							) : lookupMessage ? (
								<p className='text-xs text-muted'>{lookupMessage}</p>
							) : null}
						</div>

						{lookupResults.length > 0 ? (
							<ul className='mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2'>
								{lookupResults.map((item) => {
									const isLoading = loadingDetailsId === item.id;
									return (
										<li key={`${item.source}-${item.id}`}>
											<button
												type='button'
												disabled={loadingDetailsId !== null}
												onClick={() =>
													void handleApplyLookupItem(item, 'new-from-library')
												}
												className='flex w-full cursor-pointer items-center gap-3 rounded-xl border border-border bg-surface/80 p-2.5 text-left transition-all hover:border-accent hover:bg-surface-elevated disabled:opacity-50'
											>
												{item.thumbnail ? (
													// eslint-disable-next-line @next/next/no-img-element
													<img
														src={item.thumbnail}
														alt=''
														className='h-10 w-20 shrink-0 rounded-md object-cover'
													/>
												) : (
													<div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-background font-mono text-[11px] font-semibold text-subtle uppercase'>
														{lookupSource === 'steamgriddb' ? 'SG' : 'ST'}
													</div>
												)}
												<div className='min-w-0 flex-1'>
													<div className='truncate text-sm font-semibold text-foreground'>
														{item.name}
													</div>
													<div className='mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-subtle'>
														{item.releaseYear ? (
															<span>{item.releaseYear}</span>
														) : null}
														{item.types.slice(0, 3).map((t) => (
															<span
																key={t}
																className='rounded bg-background px-1.5 py-0 text-[10px] uppercase'
															>
																{t}
															</span>
														))}
														{isLoading ? (
															<span className='font-medium text-accent'>
																Loading...
															</span>
														) : null}
													</div>
												</div>
											</button>
										</li>
									);
								})}
							</ul>
						) : null}
					</section>

					{/* Visual Vault Poster Grid */}
					<section aria-label='Saved games in vault'>
						<div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
							<h2 className='text-xs font-semibold tracking-[0.14em] text-subtle uppercase'>
								Your Vault (<LocaleNumber value={initialGames.length} />)
							</h2>

							{initialGames.length > 4 ? (
								<search>
									<label className='relative block'>
										<span className='sr-only'>Filter saved games</span>
										<SearchIcon className='pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-subtle' />
										<input
											type='search'
											value={libraryQuery}
											onChange={(e) => setLibraryQuery(e.target.value)}
											placeholder='Filter vault...'
											className='min-h-[36px] w-48 rounded-full border border-border bg-surface/80 py-1 pr-3 pl-8 text-xs text-foreground placeholder:text-subtle focus:border-accent focus:outline-none'
										/>
									</label>
								</search>
							) : null}
						</div>

						{initialGames.length === 0 ? (
							<p className='py-6 text-sm text-subtle'>
								No games logged yet — search a title above to pull its cover art
								and hero banner automatically, or click{' '}
								<button
									type='button'
									onClick={openBlankEditor}
									className='cursor-pointer text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent'
								>
									Manual Entry
								</button>
								.
							</p>
						) : filteredGames.length === 0 ? (
							<p className='py-6 text-sm text-subtle'>
								No saved games match “{libraryQuery}”.
							</p>
						) : (
							<div className='grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4'>
								{filteredGames.map((game) => {
									const status = GAME_STATUS_META[game.status];
									return (
										<button
											key={game.slug}
											type='button'
											onClick={() => openEditorForGame(game)}
											className='group flex cursor-pointer flex-col gap-2 text-left focus-visible:rounded-2xl'
										>
											<div className='transition-transform duration-200 group-hover:-translate-y-1'>
												<GameCoverArt
													game={game}
													compact
													disableImageOptimization
												/>
											</div>
											<div className='flex items-center justify-between gap-2 px-0.5 text-[11px] text-subtle'>
												<span className='inline-flex items-center gap-1.5 truncate'>
													<span
														className={`h-1.5 w-1.5 shrink-0 rounded-full ${status.dotClass}`}
													/>
													<span className='truncate'>{game.platform}</span>
												</span>
												<span className='shrink-0 font-mono'>
													<LocaleNumber value={game.hours} />h
												</span>
											</div>
										</button>
									);
								})}
							</div>
						)}
					</section>
				</div>
			) : (
				/* ---------------- VIEW 2: VISUAL GAME STUDIO ---------------- */
				<form
					action={saveFormAction}
					onSubmit={handleBeforeSubmit}
					aria-labelledby='studio-game-heading'
					className='flex flex-col overflow-hidden rounded-3xl border border-border bg-surface/80 backdrop-blur-sm'
				>
					<input
						type='hidden'
						name='originalSlug'
						value={draft.originalSlug}
					/>
					<input type='hidden' name='status' value={draft.status} />

					{/* Cinematic Hero Header with live backdrop + 3:4 collector cover + live Overall */}
					<div className='relative overflow-hidden border-b border-border px-5 py-6 sm:px-7'>
						{draft.backgroundImage ? (
							<div
								aria-hidden='true'
								className='pointer-events-none absolute inset-0 overflow-hidden opacity-28'
								style={{
									maskImage:
										'linear-gradient(to bottom, black 0%, rgba(0,0,0,0.4) 70%, transparent 100%)',
									WebkitMaskImage:
										'linear-gradient(to bottom, black 0%, rgba(0,0,0,0.4) 70%, transparent 100%)',
								}}
							>
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src={draft.backgroundImage}
									alt=''
									className='h-full w-full object-cover'
								/>
							</div>
						) : null}

						<div className='relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center'>
							<button
								type='button'
								onClick={() => setActiveTab('artwork')}
								title='Change cover art'
								className='w-[104px] shrink-0 cursor-pointer transition-transform hover:scale-[1.02] sm:w-[118px]'
							>
								<GameCoverArt
									game={previewGame}
									compact
									disableImageOptimization
									artworkOnly
								/>
							</button>

							<div className='min-w-0 flex-1'>
								<div className='flex flex-wrap items-center gap-2'>
									<span
										className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-medium tracking-wider uppercase ${activeStatusMeta.badgeClass}`}
									>
										<span
											className={`h-1.5 w-1.5 rounded-full ${activeStatusMeta.dotClass}`}
										/>
										{activeStatusMeta.label}
									</span>
									{draft.originalSlug ? (
										<Link
											href={`/games/${draft.originalSlug}`}
											className='inline-flex items-center gap-1 text-[11px] font-medium text-muted transition-colors hover:text-accent'
										>
											<span>/games/{draft.originalSlug}</span>
											<ArrowUpRightIcon className='h-3 w-3' />
										</Link>
									) : (
										<span className='text-[11px] text-subtle'>New entry</span>
									)}
								</div>

								<h2
									id='studio-game-heading'
									className='mt-2 truncate font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl'
								>
									{draft.title.trim() || 'Untitled Game'}
								</h2>
								<p className='mt-0.5 truncate text-xs text-muted'>
									{[
										draft.studio.trim() || 'Studio',
										draft.releaseYear || 'Year',
										draft.platform || 'PC',
									].join(' · ')}
								</p>
							</div>

							{/* Live Overall Score Pill */}
							<div className='flex shrink-0 items-baseline gap-1.5 self-start rounded-2xl border border-accent/40 bg-background/85 px-4 py-2.5 backdrop-blur-md sm:self-center'>
								<span className='mr-1 text-[10px] font-semibold tracking-[0.14em] text-accent uppercase'>
									Overall
								</span>
								<span className='font-mono text-2xl font-bold text-foreground tabular-nums'>
									<LocaleNumber value={liveOverall} decimals={1} />
								</span>
								<span className='font-mono text-xs text-subtle'>/10</span>
							</div>
						</div>
					</div>

					{/* Clean 3-tab switcher with aria-selected border underline */}
					<div
						role='tablist'
						aria-label='Game editor sections'
						className='flex items-center gap-1 overflow-x-auto overflow-y-hidden border-b border-border px-5 sm:px-7'
					>
						{STUDIO_TABS.map((tab, idx) => {
							const selected = activeTab === tab.id;
							return (
								<button
									key={tab.id}
									ref={(el) => {
										tabRefs.current[tab.id] = el;
									}}
									id={`studio-tab-${tab.id}`}
									type='button'
									role='tab'
									aria-selected={selected}
									tabIndex={selected ? 0 : -1}
									onClick={() => setActiveTab(tab.id)}
									onKeyDown={(e) => handleTabKeyDown(e, idx)}
									className='studio-tab shrink-0 cursor-pointer px-3.5 py-3 text-xs font-semibold tracking-wide text-muted transition-colors hover:text-foreground'
								>
									{tab.label}
									{tab.id === 'artwork' &&
									(coverOptions.length > 0 || bannerOptions.length > 0) ? (
										<span className='ml-1.5 rounded-full bg-accent/15 px-1.5 py-0.5 font-mono text-[10px] text-accent'>
											{coverOptions.length + bannerOptions.length}
										</span>
									) : null}
								</button>
							);
						})}
					</div>

					{/* TAB 1: DETAILS (horizontal Label - Input property sheet) & GRADES */}
					<div
						role='tabpanel'
						aria-labelledby='studio-tab-details'
						hidden={activeTab !== 'details'}
					>
						<div className='flex flex-col gap-8 px-5 py-6 sm:px-7'>
							{/* Property Sheet: horizontal Label - Input rows */}
							<fieldset className='min-w-0'>
								<legend className='mb-3 text-[11px] font-semibold tracking-[0.14em] text-accent uppercase'>
									Properties
								</legend>

								<div className='divide-y divide-border/70 border-y border-border/70'>
									{/* Title */}
									<div className='grid grid-cols-1 items-center gap-1.5 py-2.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-4'>
										<label
											htmlFor='game-title'
											className='text-xs font-medium text-muted'
										>
											Title <span aria-hidden='true'>*</span>
										</label>
										<input
											ref={titleInputRef}
											id='game-title'
											name='title'
											type='text'
											required
											value={draft.title}
											onChange={(e) => {
												const nextTitle = e.target.value;
												setDraft((prev) => ({
													...prev,
													title: nextTitle,
													slug: slugManuallyEdited
														? prev.slug
														: toSlug(nextTitle),
												}));
											}}
											placeholder='Game title'
											className='admin-input min-h-[40px] w-full rounded-lg border border-transparent bg-transparent px-2.5 text-sm font-medium text-foreground placeholder:text-subtle/70 transition-colors hover:bg-background/50 focus:border-border-strong focus:bg-background/90 focus:outline-none'
										/>
									</div>

									{/* URL Slug */}
									<div className='grid grid-cols-1 items-center gap-1.5 py-2.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-4'>
										<label
											htmlFor='game-slug'
											className='text-xs font-medium text-muted'
										>
											URL Slug <span aria-hidden='true'>*</span>
										</label>
										<input
											id='game-slug'
											name='slug'
											type='text'
											required
											autoCorrect='off'
											autoCapitalize='none'
											spellCheck={false}
											value={draft.slug}
											onChange={(e) => {
												setSlugManuallyEdited(true);
												setDraft((prev) => ({ ...prev, slug: e.target.value }));
											}}
											placeholder='game-slug'
											className='admin-input min-h-[40px] w-full rounded-lg border border-transparent bg-transparent px-2.5 font-mono text-sm text-foreground placeholder:text-subtle/70 transition-colors hover:bg-background/50 focus:border-border-strong focus:bg-background/90 focus:outline-none'
										/>
									</div>

									{/* Studio */}
									<div className='grid grid-cols-1 items-center gap-1.5 py-2.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-4'>
										<label
											htmlFor='game-studio'
											className='text-xs font-medium text-muted'
										>
											Studio <span aria-hidden='true'>*</span>
										</label>
										<input
											ref={studioInputRef}
											id='game-studio'
											name='studio'
											type='text'
											required
											value={draft.studio}
											onChange={(e) =>
												setDraft((prev) => ({
													...prev,
													studio: e.target.value,
												}))
											}
											placeholder='Developer or studio'
											className='admin-input min-h-[40px] w-full rounded-lg border border-transparent bg-transparent px-2.5 text-sm text-foreground placeholder:text-subtle/70 transition-colors hover:bg-background/50 focus:border-border-strong focus:bg-background/90 focus:outline-none'
										/>
									</div>

									{/* Release Year */}
									<div className='grid grid-cols-1 items-center gap-1.5 py-2.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-4'>
										<label
											htmlFor='game-release-year'
											className='text-xs font-medium text-muted'
										>
											Release Year <span aria-hidden='true'>*</span>
										</label>
										<input
											id='game-release-year'
											name='releaseYear'
											type='number'
											min={1970}
											max={2100}
											required
											value={draft.releaseYear}
											onChange={(e) =>
												setDraft((prev) => ({
													...prev,
													releaseYear: e.target.value,
												}))
											}
											className='admin-input min-h-[40px] w-32 rounded-lg border border-transparent bg-transparent px-2.5 font-mono text-sm text-foreground transition-colors hover:bg-background/50 focus:border-border-strong focus:bg-background/90 focus:outline-none'
										/>
									</div>

									{/* Platform (inline input + quick picks) */}
									<div className='grid grid-cols-1 items-center gap-2 py-2.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-4'>
										<label
											htmlFor='game-platform'
											className='text-xs font-medium text-muted'
										>
											Platform
										</label>
										<div className='flex flex-wrap items-center gap-2'>
											<input
												id='game-platform'
												name='platform'
												type='text'
												value={draft.platform}
												onChange={(e) =>
													setDraft((prev) => ({
														...prev,
														platform: e.target.value,
													}))
												}
												placeholder='Custom platform...'
												className='admin-input min-h-[38px] w-32 rounded-lg border border-border/70 bg-background/55 px-2.5 text-sm text-foreground placeholder:text-subtle/70 transition-colors hover:border-border-strong focus:border-accent focus:bg-background/95 focus:outline-none'
											/>
											<div className='flex flex-wrap items-center gap-1'>
												{QUICK_PLATFORMS.map((plat) => {
													const active = draft.platform === plat;
													return (
														<button
															key={plat}
															type='button'
															onClick={() =>
																setDraft((prev) => ({
																	...prev,
																	platform: plat,
																}))
															}
															className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
																active
																	? 'bg-foreground text-on-foreground'
																	: 'bg-background/70 text-subtle hover:text-foreground'
															}`}
														>
															{plat}
														</button>
													);
												})}
											</div>
										</div>
									</div>

									{/* Status (segmented buttons instead of dropdown) */}
									<div className='grid grid-cols-1 items-center gap-2 py-2.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-4'>
										<span className='text-xs font-medium text-muted'>
											Status
										</span>
										<div
											role='radiogroup'
											aria-label='Play status'
											className='flex flex-wrap items-center gap-1.5'
										>
											{STATUS_OPTIONS.map((opt) => {
												const active = draft.status === opt.value;
												return (
													<button
														key={opt.value}
														type='button'
														role='radio'
														aria-checked={active}
														onClick={() =>
															setDraft((prev) => ({
																...prev,
																status: opt.value,
															}))
														}
														className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
															active
																? 'border-accent bg-accent text-on-accent'
																: 'border-border bg-background/70 text-muted hover:border-border-strong hover:text-foreground'
														}`}
													>
														{opt.label}
													</button>
												);
											})}
										</div>
									</div>

									{/* Played Date */}
									<div className='grid grid-cols-1 items-center gap-1.5 py-2.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-4'>
										<label
											htmlFor='game-played-date'
											className='text-xs font-medium text-muted'
										>
											Played Date <span aria-hidden='true'>*</span>
										</label>
										<input
											id='game-played-date'
											name='playedDate'
											type='date'
											required
											value={draft.playedDate}
											onChange={(e) =>
												setDraft((prev) => ({
													...prev,
													playedDate: e.target.value,
												}))
											}
											className='admin-input min-h-[40px] w-48 rounded-lg border border-transparent bg-transparent px-2.5 text-sm text-foreground transition-colors hover:bg-background/50 focus:border-border-strong focus:bg-background/90 focus:outline-none'
										/>
									</div>

									{/* Hours Played */}
									<div className='grid grid-cols-1 items-center gap-1.5 py-2.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-4'>
										<label
											htmlFor='game-hours'
											className='text-xs font-medium text-muted'
										>
											Hours Played
										</label>
										<input
											id='game-hours'
											name='hours'
											type='number'
											min={0}
											step='0.5'
											value={draft.hours}
											onChange={(e) =>
												setDraft((prev) => ({
													...prev,
													hours: e.target.value,
												}))
											}
											className='admin-input min-h-[40px] w-32 rounded-lg border border-transparent bg-transparent px-2.5 font-mono text-sm text-foreground transition-colors hover:bg-background/50 focus:border-border-strong focus:bg-background/90 focus:outline-none'
										/>
									</div>
								</div>
							</fieldset>

							{/* 8 Horizontal Grade Rows (Label - Custom Slider - Number - N/A) */}
							<fieldset className='min-w-0'>
								<div className='mb-3 flex items-center justify-between gap-2'>
									<legend className='text-[11px] font-semibold tracking-[0.14em] text-accent uppercase'>
										Section Grades (0–10)
									</legend>
									<span className='font-mono text-xs text-subtle'>
										{gradedCount}/{GAME_SCORE_CATEGORIES.length} graded · avg{' '}
										<strong className='text-foreground'>
											<LocaleNumber value={liveOverall} decimals={1} />
										</strong>
									</span>
								</div>

								<div className='divide-y divide-border/70 border-y border-border/70'>
									{GAME_SCORE_CATEGORIES.map((cat) => {
										const value = draft.scores[cat.key];
										const isNa = value === null;
										const sliderStyle = {
											'--control-value': isNa ? 0 : value,
										} as CSSProperties;

										return (
											<div
												key={cat.key}
												className='grid grid-cols-[112px_minmax(0,1fr)_auto] items-center gap-3 py-1.5 sm:grid-cols-[148px_minmax(0,1fr)_auto] sm:gap-4'
											>
												<label
													htmlFor={`score-${cat.key}`}
													className={`text-xs font-medium transition-colors ${
														isNa ? 'text-subtle line-through' : 'text-foreground'
													}`}
												>
													{cat.label}
												</label>

												<input
													type='range'
													min={0}
													max={10}
													step='0.1'
													disabled={isNa}
													aria-label={`${cat.label} score`}
													aria-valuetext={
														isNa ? 'Not applicable' : `${value} out of 10`
													}
													value={isNa ? 0 : value}
													style={sliderStyle}
													onChange={(e) =>
														handleScoreChange(cat.key, e.target.value)
													}
													className='vault-slider'
												/>

												<div className='flex items-center gap-2'>
													<input
														id={`score-${cat.key}`}
														name={`score_${cat.key}`}
														type='number'
														min={0}
														max={10}
														step='0.1'
														disabled={isNa}
														value={isNa ? '' : value}
														onChange={(e) =>
															handleScoreChange(cat.key, e.target.value)
														}
														className='h-9 w-14 rounded-lg border border-border bg-background/80 px-2 text-right font-mono text-xs font-semibold text-foreground tabular-nums focus:border-accent focus:outline-none disabled:opacity-35'
													/>

													<label
														className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium transition-colors select-none has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${
															isNa
																? 'border-border-strong bg-surface-elevated text-foreground'
																: 'border-transparent text-subtle hover:bg-background/60 hover:text-muted'
														}`}
													>
														<input
															type='checkbox'
															name={`score_${cat.key}_na`}
															checked={isNa}
															onChange={(e) =>
																handleToggleNa(cat.key, e.target.checked)
															}
															className='sr-only'
														/>
														<span>N/A</span>
													</label>
												</div>
											</div>
										);
									})}
								</div>
							</fieldset>
						</div>
					</div>

					{/* TAB 2: ARTWORK (Visual SteamGridDB / Steam galleries + horizontal URL rows) */}
					<div
						role='tabpanel'
						aria-labelledby='studio-tab-artwork'
						hidden={activeTab !== 'artwork'}
					>
						<div className='flex flex-col gap-6 px-5 py-6 sm:px-7'>
							{/* Inline Artwork Finder */}
							<div>
								<div className='mb-2 flex items-center justify-between gap-2'>
									<span className='text-[11px] font-semibold tracking-[0.14em] text-accent uppercase'>
										Fetch from {hasSteamGridDb ? 'SteamGridDB' : 'Steam'}
									</span>
									{lookupMessage ? (
										<span className='text-xs text-muted'>{lookupMessage}</span>
									) : null}
								</div>

								<search className='flex gap-2'>
									<label className='relative flex-1'>
										<span className='sr-only'>Search game artwork</span>
										<SearchIcon className='pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-subtle' />
										<input
											type='search'
											enterKeyHint='search'
											value={lookupQuery}
											onChange={(e) => setLookupQuery(e.target.value)}
											onKeyDown={(e) => {
												if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
													e.preventDefault();
													void runLookupSearch(
														lookupQuery || draft.title.trim(),
													);
												}
											}}
											placeholder='Search title for vertical covers & hero banners...'
											className='min-h-[42px] w-full rounded-xl border border-border-strong bg-background/85 py-1.5 pr-3 pl-9 text-sm text-foreground placeholder:text-subtle focus:border-accent focus:outline-none'
										/>
									</label>
									<button
										type='button'
										disabled={isSearchingLookup}
										onClick={() =>
											void runLookupSearch(lookupQuery || draft.title.trim())
										}
										className='min-h-[42px] shrink-0 cursor-pointer rounded-xl border border-accent/50 bg-accent/15 px-4 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-on-accent disabled:opacity-50'
									>
										{isSearchingLookup ? 'Searching...' : 'Find Art'}
									</button>
								</search>

								{lookupError ? (
									<p className='mt-2 text-xs font-medium text-accent'>
										Error: {lookupError}
									</p>
								) : null}

								{lookupResults.length > 0 ? (
									<ul className='mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2'>
										{lookupResults.map((item) => (
											<li key={`${item.source}-${item.id}`}>
												<button
													type='button'
													disabled={loadingDetailsId !== null}
													onClick={() =>
														void handleApplyLookupItem(item, 'enrich-current')
													}
													className='flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-border bg-background/80 px-3 py-2 text-left text-xs transition-colors hover:border-accent disabled:opacity-50'
												>
													<span className='truncate font-semibold text-foreground'>
														{item.name}
													</span>
													<span className='shrink-0 text-[11px] text-subtle'>
														{loadingDetailsId === item.id
															? 'Loading...'
															: (item.releaseYear ?? item.source)}
													</span>
												</button>
											</li>
										))}
									</ul>
								) : null}
							</div>

							{/* Vertical Cover Picker Grid */}
							{coverOptions.length > 0 ? (
								<div>
									<div className='mb-2.5 text-xs font-medium text-muted'>
										Vertical Covers ({coverOptions.length})
									</div>
									<div className='grid grid-cols-4 gap-2.5 sm:grid-cols-6'>
										{coverOptions.map((opt) => {
											const active = draft.coverImage === opt.url;
											return (
												<button
													key={opt.id}
													type='button'
													onClick={() =>
														setDraft((prev) => ({
															...prev,
															coverImage: opt.url,
														}))
													}
													aria-pressed={active}
													className={`aspect-[2/3] cursor-pointer overflow-hidden rounded-xl border-2 transition-all ${
														active
															? 'border-accent ring-2 ring-accent/35'
															: 'border-border hover:border-border-strong'
													}`}
												>
													{/* eslint-disable-next-line @next/next/no-img-element */}
													<img
														src={opt.thumb}
														alt={opt.label ?? 'Cover option'}
														className='h-full w-full object-cover'
													/>
												</button>
											);
										})}
									</div>
								</div>
							) : null}

							{/* Wide Hero Banner Picker Grid */}
							{bannerOptions.length > 0 ? (
								<div>
									<div className='mb-2.5 text-xs font-medium text-muted'>
										Hero Banners ({bannerOptions.length})
									</div>
									<div className='grid grid-cols-2 gap-2.5 sm:grid-cols-4'>
										{bannerOptions.map((opt) => {
											const active = draft.backgroundImage === opt.url;
											return (
												<button
													key={opt.id}
													type='button'
													onClick={() =>
														setDraft((prev) => ({
															...prev,
															backgroundImage: opt.url,
														}))
													}
													aria-pressed={active}
													className={`aspect-[16/6] cursor-pointer overflow-hidden rounded-xl border-2 transition-all ${
														active
															? 'border-accent ring-2 ring-accent/35'
															: 'border-border hover:border-border-strong'
													}`}
												>
													{/* eslint-disable-next-line @next/next/no-img-element */}
													<img
														src={opt.thumb}
														alt={opt.label ?? 'Hero banner option'}
														className='h-full w-full object-cover'
													/>
												</button>
											);
										})}
									</div>
								</div>
							) : null}

							{/* Horizontal Label - Input URL rows */}
							<div className='divide-y divide-border/70 border-y border-border/70'>
								<div className='grid grid-cols-1 items-center gap-1.5 py-2.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-4'>
									<label
										htmlFor='game-cover'
										className='text-xs font-medium text-muted'
									>
										Cover URL
									</label>
									<div className='flex items-center gap-2'>
										<input
											id='game-cover'
											name='coverImage'
											type='text'
											autoCorrect='off'
											autoCapitalize='none'
											spellCheck={false}
											value={draft.coverImage}
											onChange={(e) =>
												setDraft((prev) => ({
													...prev,
													coverImage: e.target.value,
												}))
											}
											placeholder='https://... or /games/cover.jpg'
											className='min-h-[40px] min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2.5 font-mono text-xs text-foreground placeholder:text-subtle/70 transition-colors hover:bg-background/50 focus:border-border-strong focus:bg-background/90 focus:outline-none'
										/>
										{draft.coverImage ? (
											<button
												type='button'
												onClick={() =>
													setDraft((prev) => ({ ...prev, coverImage: '' }))
												}
												className='shrink-0 cursor-pointer text-[11px] font-medium text-subtle hover:text-accent'
											>
												Clear
											</button>
										) : null}
									</div>
								</div>

								<div className='grid grid-cols-1 items-center gap-1.5 py-2.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-4'>
									<label
										htmlFor='game-bg'
										className='text-xs font-medium text-muted'
									>
										Banner URL
									</label>
									<div className='flex items-center gap-2'>
										<input
											id='game-bg'
											name='backgroundImage'
											type='text'
											autoCorrect='off'
											autoCapitalize='none'
											spellCheck={false}
											value={draft.backgroundImage}
											onChange={(e) =>
												setDraft((prev) => ({
													...prev,
													backgroundImage: e.target.value,
												}))
											}
											placeholder='https://... or /games/banner.jpg'
											className='min-h-[40px] min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2.5 font-mono text-xs text-foreground placeholder:text-subtle/70 transition-colors hover:bg-background/50 focus:border-border-strong focus:bg-background/90 focus:outline-none'
										/>
										{draft.backgroundImage ? (
											<button
												type='button'
												onClick={() =>
													setDraft((prev) => ({
														...prev,
														backgroundImage: '',
													}))
												}
												className='shrink-0 cursor-pointer text-[11px] font-medium text-subtle hover:text-accent'
											>
												Clear
											</button>
										) : null}
									</div>
								</div>
							</div>
						</div>
					</div>

					{/* TAB 3: REVIEW & NOTES (horizontal Label - Input rows) */}
					<div
						role='tabpanel'
						aria-labelledby='studio-tab-notes'
						hidden={activeTab !== 'notes'}
					>
						<div className='px-5 py-6 sm:px-7'>
							<div className='divide-y divide-border/70 border-y border-border/70'>
								<div className='grid grid-cols-1 items-start gap-1.5 py-3 sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-4'>
									<label
										htmlFor='game-oneliner'
										className='pt-2 text-xs font-medium text-muted'
									>
										One-Liner
									</label>
									<textarea
										id='game-oneliner'
										name='oneLiner'
										rows={3}
										value={draft.oneLiner}
										onChange={(e) =>
											setDraft((prev) => ({
												...prev,
												oneLiner: e.target.value,
											}))
										}
										placeholder='One sentence capturing how the game felt...'
										className='min-h-[84px] w-full [field-sizing:content] rounded-lg border border-transparent bg-transparent px-2.5 py-2 text-sm text-foreground placeholder:text-subtle/70 transition-colors hover:bg-background/50 focus:border-border-strong focus:bg-background/90 focus:outline-none'
									/>
								</div>

								<div className='grid grid-cols-1 items-center gap-1.5 py-2.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-4'>
									<label
										htmlFor='game-vibes'
										className='text-xs font-medium text-muted'
									>
										Vibe Tags
									</label>
									<input
										id='game-vibes'
										name='vibeTags'
										type='text'
										value={draft.vibeTags}
										onChange={(e) =>
											setDraft((prev) => ({
												...prev,
												vibeTags: e.target.value,
											}))
										}
										placeholder='Atmospheric, Story-driven, Cozy (comma-separated)'
										className='min-h-[40px] w-full rounded-lg border border-transparent bg-transparent px-2.5 text-sm text-foreground placeholder:text-subtle/70 transition-colors hover:bg-background/50 focus:border-border-strong focus:bg-background/90 focus:outline-none'
									/>
								</div>

								<div className='grid grid-cols-1 items-center gap-1.5 py-2.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-4'>
									<label
										htmlFor='game-soundtrack'
										className='text-xs font-medium text-muted'
									>
										Soundtrack
									</label>
									<input
										id='game-soundtrack'
										name='soundtrackPick'
										type='text'
										value={draft.soundtrackPick}
										onChange={(e) =>
											setDraft((prev) => ({
												...prev,
												soundtrackPick: e.target.value,
											}))
										}
										placeholder='Favorite track — Composer'
										className='min-h-[40px] w-full rounded-lg border border-transparent bg-transparent px-2.5 text-sm text-foreground placeholder:text-subtle/70 transition-colors hover:bg-background/50 focus:border-border-strong focus:bg-background/90 focus:outline-none'
									/>
								</div>

								<div className='grid grid-cols-1 items-start gap-1.5 py-3 sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-4'>
									<label
										htmlFor='game-review'
										className='pt-2 text-xs font-medium text-muted'
									>
										Review
									</label>
									<textarea
										id='game-review'
										name='review'
										rows={5}
										value={draft.review}
										onChange={(e) =>
											setDraft((prev) => ({ ...prev, review: e.target.value }))
										}
										placeholder='Write your personal review (one paragraph per line)...'
										className='w-full rounded-lg border border-transparent bg-transparent px-2.5 py-2 text-sm text-foreground placeholder:text-subtle/70 transition-colors hover:bg-background/50 focus:border-border-strong focus:bg-background/90 focus:outline-none'
									/>
								</div>

								<div className='grid grid-cols-1 items-start gap-1.5 py-3 sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-4'>
									<label
										htmlFor='game-moments'
										className='pt-2 text-xs font-medium text-muted'
									>
										Moments
									</label>
									<textarea
										id='game-moments'
										name='standoutMoments'
										rows={3}
										value={draft.standoutMoments}
										onChange={(e) =>
											setDraft((prev) => ({
												...prev,
												standoutMoments: e.target.value,
											}))
										}
										placeholder='Standout moments you want to remember (one per line)...'
										className='w-full rounded-lg border border-transparent bg-transparent px-2.5 py-2 text-sm text-foreground placeholder:text-subtle/70 transition-colors hover:bg-background/50 focus:border-border-strong focus:bg-background/90 focus:outline-none'
									/>
								</div>
							</div>
						</div>
					</div>

					{/* Clean footer action bar */}
					<div className='flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/40 px-5 py-4 sm:px-7'>
						<div className='flex items-center gap-2'>
							{draft.originalSlug ? (
								confirmDeleteSlug === draft.originalSlug ? (
									<>
										<button
											type='button'
											disabled={isMutating}
											onClick={() => handleDelete(draft.originalSlug)}
											className='cursor-pointer rounded-full bg-accent px-4 py-2 text-xs font-semibold text-on-accent'
										>
											Confirm Delete
										</button>
										<button
											type='button'
											onClick={() => setConfirmDeleteSlug(null)}
											className='cursor-pointer rounded-full border border-border px-3.5 py-2 text-xs font-medium text-muted hover:text-foreground'
										>
											Cancel
										</button>
									</>
								) : (
									<button
										type='button'
										onClick={() => setConfirmDeleteSlug(draft.originalSlug)}
										className='cursor-pointer rounded-full px-3 py-2 text-xs font-medium text-subtle transition-colors hover:text-accent'
									>
										Delete Game
									</button>
								)
							) : (
								<button
									type='button'
									onClick={backToLibrary}
									className='cursor-pointer rounded-full px-3 py-2 text-xs font-medium text-subtle transition-colors hover:text-foreground'
								>
									Cancel
								</button>
							)}
						</div>

						<button
							type='submit'
							disabled={isSaving}
							className='min-h-[42px] cursor-pointer rounded-full bg-accent px-6 text-sm font-semibold text-on-accent shadow-sm transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60'
						>
							{isSaving
								? 'Saving...'
								: draft.originalSlug
									? 'Save Changes'
									: 'Save to Vault'}
						</button>
					</div>
				</form>
			)}
		</div>
	);
}

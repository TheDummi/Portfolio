/** @format */

'use client';

import {
	formatScore,
	GAME_SCORE_CATEGORIES,
	GAME_STATUS_META,
	type GameEntry,
	type GameScoreCategory,
	type GameStatus,
} from '@/data/games';
import { isOptimizedImageSrc } from '@/lib/image-hosts';
import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import {
	ArrowUpRightIcon,
	GridIcon,
	ListIcon,
	SearchIcon,
	TrophyIcon,
} from './Icons';
import TiltGameCard from './TiltGameCard';

type StatusFilter = 'all' | GameStatus;
type ViewMode = 'shelf' | 'leaderboard' | 'index';
type SortKey = 'recent' | 'rating' | 'hours' | 'title' | GameScoreCategory;

function isCategorySort(key: SortKey): key is GameScoreCategory {
	return GAME_SCORE_CATEGORIES.some((c) => c.key === key);
}

function getRankStyle(rank: number): {
	badgeClass: string;
	accentColor?: string;
} {
	if (rank === 1) {
		return {
			badgeClass:
				'border-amber-400/50 bg-amber-400/15 text-amber-500 dark:text-amber-300',
			accentColor: '#f59e0b',
		};
	}
	if (rank === 2) {
		return {
			badgeClass:
				'border-slate-400/45 bg-slate-400/15 text-slate-600 dark:text-slate-300',
			accentColor: '#94a3b8',
		};
	}
	if (rank === 3) {
		return {
			badgeClass:
				'border-orange-500/45 bg-orange-500/15 text-orange-600 dark:text-orange-300',
			accentColor: '#d97706',
		};
	}
	return {
		badgeClass: 'border-border bg-background/80 text-subtle',
	};
}

export default function GameVaultClient({ games }: { games: GameEntry[] }) {
	const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
	const [sortBy, setSortBy] = useState<SortKey>('recent');
	const [query, setQuery] = useState('');
	const [viewMode, setViewMode] = useState<ViewMode>('shelf');
	const leaderboardFrameRef = useRef<HTMLDivElement>(null);
	const [hoveredRow, setHoveredRow] = useState<{
		slug: string;
		bgUrl: string;
		accent: string;
		top: number;
		height: number;
	} | null>(null);
	const [rowBackdropVisible, setRowBackdropVisible] = useState(false);

	const handleRowHighlight = (
		game: GameEntry,
		rowEl: HTMLTableRowElement | null,
	) => {
		const bgUrl = game.backgroundImage || game.coverImage;
		const frameEl = leaderboardFrameRef.current;
		if (!bgUrl || !rowEl || !frameEl) {
			setRowBackdropVisible(false);
			return;
		}
		const frameRect = frameEl.getBoundingClientRect();
		const rowRect = rowEl.getBoundingClientRect();
		setHoveredRow({
			slug: game.slug,
			bgUrl,
			accent: game.accent,
			top: rowRect.top - frameRect.top + frameEl.scrollTop,
			height: rowRect.height,
		});
		setRowBackdropVisible(true);
	};

	const normalizedQuery = query.trim().toLowerCase();

	const handleSwitchView = (nextView: ViewMode) => {
		setViewMode(nextView);
		// Switching into Leaderboard naturally defaults to Overall ranking unless already sorting by a score
		if (
			nextView === 'leaderboard' &&
			sortBy !== 'rating' &&
			!isCategorySort(sortBy)
		) {
			setSortBy('rating');
		}
	};

	const filtered = games
		.filter((game) => {
			if (statusFilter !== 'all' && game.status !== statusFilter) return false;
			if (!normalizedQuery) return true;
			const haystack = [
				game.title,
				game.studio,
				game.oneLiner,
				...game.vibeTags,
			]
				.join(' ')
				.toLowerCase();
			return haystack.includes(normalizedQuery);
		})
		.toSorted((a, b) => {
			if (sortBy === 'rating') {
				return (
					b.rating - a.rating || b.playedDate.localeCompare(a.playedDate)
				);
			}
			if (sortBy === 'hours') {
				return b.hours - a.hours || b.rating - a.rating;
			}
			if (sortBy === 'title') {
				return a.title.localeCompare(b.title);
			}
			if (isCategorySort(sortBy)) {
				const aScore = a.scores[sortBy] ?? -1;
				const bScore = b.scores[sortBy] ?? -1;
				return bScore - aScore || b.rating - a.rating;
			}
			return b.playedDate.localeCompare(a.playedDate);
		});

	const counts = {
		all: games.length,
		playing: games.filter((g) => g.status === 'playing').length,
		finished: games.filter((g) => g.status === 'finished').length,
		replaying: games.filter((g) => g.status === 'replaying').length,
		dropped: games.filter((g) => g.status === 'dropped').length,
	};

	const avgScore =
		games.length > 0
			? (games.reduce((acc, g) => acc + g.rating, 0) / games.length).toFixed(1)
			: '—';

	const totalHours = games.reduce((acc, g) => acc + g.hours, 0);

	const filterOptions: { key: StatusFilter; label: string }[] = [
		{ key: 'all', label: 'All' },
		{ key: 'playing', label: 'Playing' },
		{ key: 'finished', label: 'Finished' },
		{ key: 'replaying', label: 'Replaying' },
		{ key: 'dropped', label: 'Dropped' },
	];

	const activeLeaderboardSort: 'rating' | GameScoreCategory = isCategorySort(
		sortBy,
	)
		? sortBy
		: 'rating';

	return (
		<div className='flex flex-col gap-10'>
			{/* Vault telemetry strip */}
			<div className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
				<div className='rounded-2xl border border-border bg-surface/70 p-4'>
					<div className='text-[11px] font-medium tracking-[0.14em] text-subtle uppercase'>
						Logged
					</div>
					<div className='mt-1 font-display text-2xl font-bold text-foreground sm:text-3xl'>
						{games.length}
					</div>
				</div>
				<div className='rounded-2xl border border-border bg-surface/70 p-4'>
					<div className='text-[11px] font-medium tracking-[0.14em] text-subtle uppercase'>
						Finished
					</div>
					<div className='mt-1 font-display text-2xl font-bold text-foreground sm:text-3xl'>
						{counts.finished}
					</div>
				</div>
				<div className='rounded-2xl border border-border bg-surface/70 p-4'>
					<div className='text-[11px] font-medium tracking-[0.14em] text-subtle uppercase'>
						Avg Score
					</div>
					<div className='mt-1 font-display text-2xl font-bold text-accent sm:text-3xl'>
						{avgScore}
					</div>
				</div>
				<div className='rounded-2xl border border-border bg-surface/70 p-4'>
					<div className='text-[11px] font-medium tracking-[0.14em] text-subtle uppercase'>
						Logged Time
					</div>
					<div className='mt-1 font-display text-2xl font-bold text-foreground sm:text-3xl'>
						{totalHours}h
					</div>
				</div>
			</div>

			{/* Controls bar */}
			<div className='flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface/60 p-4 lg:flex-row lg:items-center'>
				<div className='flex flex-wrap items-center gap-2'>
					{filterOptions.map((opt) => {
						const active = statusFilter === opt.key;
						const count = counts[opt.key];
						if (opt.key === 'dropped' && count === 0) return null;
						return (
							<button
								key={opt.key}
								type='button'
								onClick={() => setStatusFilter(opt.key)}
								className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
									active
										? 'border-accent bg-accent font-semibold text-on-accent'
										: 'border-border bg-background/80 text-muted hover:border-border-strong hover:text-foreground'
								}`}
							>
								<span>{opt.label}</span>
								<span className={active ? 'opacity-75' : 'text-subtle'}>
									{count}
								</span>
							</button>
						);
					})}
				</div>

				<div className='flex flex-wrap items-center gap-3'>
					<label className='relative flex-1 sm:w-52 sm:flex-none'>
						<span className='sr-only'>Search games</span>
						<SearchIcon className='pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-subtle' />
						<input
							type='search'
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							placeholder='Filter title or vibe...'
							className='w-full rounded-full border border-border bg-background/90 py-1.5 pr-3 pl-9 text-xs text-foreground placeholder:text-subtle focus:border-accent focus:outline-none focus-visible:outline-none'
						/>
					</label>

					<label className='inline-flex items-center gap-2 text-xs font-medium text-muted'>
						<span className='sr-only'>Sort games</span>
						<select
							value={sortBy}
							onChange={(e) => setSortBy(e.target.value as SortKey)}
							className='cursor-pointer rounded-full border border-border bg-background/90 px-3 py-1.5 text-xs font-medium text-foreground focus:border-accent focus:outline-none'
						>
							<option value='recent'>Recent</option>
							<option value='rating'>Overall Score</option>
							<optgroup label='By Category'>
								{GAME_SCORE_CATEGORIES.map((cat) => (
									<option key={cat.key} value={cat.key}>
										{cat.label}
									</option>
								))}
							</optgroup>
							<option value='hours'>Most Played</option>
							<option value='title'>Title A–Z</option>
						</select>
					</label>

					{/* Multi-view display switcher: Shelf (default) / Leaderboard / Compact List */}
					<div
						role='group'
						aria-label='Display mode'
						className='inline-flex items-center rounded-full border border-border bg-background/90 p-0.5'
					>
						<button
							type='button'
							onClick={() => handleSwitchView('shelf')}
							aria-label='3D Shelf View'
							aria-pressed={viewMode === 'shelf'}
							title='Shelf View'
							className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors ${
								viewMode === 'shelf'
									? 'bg-surface-elevated text-foreground shadow-xs'
									: 'text-subtle hover:text-foreground'
							}`}
						>
							<GridIcon className='h-3.5 w-3.5' />
							<span className='hidden sm:inline'>Shelf</span>
						</button>
						<button
							type='button'
							onClick={() => handleSwitchView('leaderboard')}
							aria-label='Ranked Leaderboard View'
							aria-pressed={viewMode === 'leaderboard'}
							title='Leaderboard View'
							className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors ${
								viewMode === 'leaderboard'
									? 'bg-surface-elevated text-foreground shadow-xs'
									: 'text-subtle hover:text-foreground'
							}`}
						>
							<TrophyIcon className='h-3.5 w-3.5' />
							<span className='hidden sm:inline'>Leaderboard</span>
						</button>
						<button
							type='button'
							onClick={() => handleSwitchView('index')}
							aria-label='Compact List View'
							aria-pressed={viewMode === 'index'}
							title='Compact List View'
							className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors ${
								viewMode === 'index'
									? 'bg-surface-elevated text-foreground shadow-xs'
									: 'text-subtle hover:text-foreground'
							}`}
						>
							<ListIcon className='h-3.5 w-3.5' />
							<span className='hidden sm:inline'>List</span>
						</button>
					</div>
				</div>
			</div>

			{/* Results */}
			{games.length === 0 ? (
				<div className='rounded-3xl border border-border bg-surface/50 px-6 py-16 text-center'>
					<p className='font-display text-lg font-semibold text-foreground'>
						The vault is empty for now.
					</p>
					<p className='mt-2 text-sm text-muted'>
						First reviews, grades, and rankings will land here soon.
					</p>
				</div>
			) : filtered.length === 0 ? (
				<div className='rounded-3xl border border-border bg-surface/50 px-6 py-16 text-center'>
					<p className='font-display text-lg font-semibold text-foreground'>
						No matching entries in the vault.
					</p>
					<p className='mt-2 text-sm text-muted'>
						Try clearing your filter or search query.
					</p>
					<button
						type='button'
						onClick={() => {
							setStatusFilter('all');
							setQuery('');
						}}
						className='mt-5 cursor-pointer rounded-full border border-border-strong bg-surface px-4 py-2 text-xs font-medium text-foreground hover:border-accent'
					>
						Reset filters
					</button>
				</div>
			) : viewMode === 'shelf' ? (
				/* Existing 3D Collector Shelf view — kept untouched */
				<div className='grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3'>
					{filtered.map((game) => (
						<TiltGameCard key={game.slug} game={game} />
					))}
				</div>
			) : viewMode === 'leaderboard' ? (
				/* Ranked Leaderboard View with interactive per-category grading columns */
				<div className='flex flex-col gap-3'>
					{/* Quick mobile/desktop category rank pills */}
					<div className='flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted'>
						<div className='flex flex-wrap items-center gap-1.5'>
							<span className='mr-1 text-[11px] font-medium tracking-[0.12em] text-subtle uppercase'>
								Rank by:
							</span>
							<button
								type='button'
								onClick={() => setSortBy('rating')}
								aria-pressed={activeLeaderboardSort === 'rating'}
								className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
									activeLeaderboardSort === 'rating'
										? 'border-accent bg-accent text-on-accent'
										: 'border-border bg-surface/70 text-muted hover:border-border-strong hover:text-foreground'
								}`}
							>
								Overall
							</button>
							{GAME_SCORE_CATEGORIES.map((cat) => {
								const isActive = activeLeaderboardSort === cat.key;
								return (
									<button
										key={cat.key}
										type='button'
										onClick={() => setSortBy(cat.key)}
										aria-pressed={isActive}
										className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
											isActive
												? 'border-accent bg-accent text-on-accent'
												: 'border-border bg-surface/70 text-muted hover:border-border-strong hover:text-foreground'
										}`}
									>
										{cat.label}
									</button>
								);
							})}
						</div>
					</div>

					<div className='leaderboard-wrapper'>
						<div
							ref={leaderboardFrameRef}
							tabIndex={0}
							role='region'
							aria-labelledby='leaderboard-caption'
							onMouseLeave={() => setRowBackdropVisible(false)}
							className='leaderboard-frame'
						>
							{/* Continuous edge-to-edge hovered game hero banner backdrop */}
							{hoveredRow ? (
								<div
									aria-hidden='true'
									className={`leaderboard-row-backdrop pointer-events-none absolute inset-x-0 z-0 overflow-hidden transition-[top,height,opacity] duration-220 ease-out motion-reduce:transition-none ${
										rowBackdropVisible ? 'opacity-100' : 'opacity-0'
									}`}
									style={{
										top: `${hoveredRow.top}px`,
										height: `${hoveredRow.height}px`,
									}}
								>
									{isOptimizedImageSrc(hoveredRow.bgUrl) ? (
										<Image
											key={hoveredRow.bgUrl}
											src={hoveredRow.bgUrl}
											alt=''
											fill
											sizes='1200px'
											quality={75}
											className='scale-[1.03] object-cover object-center'
										/>
									) : (
										// eslint-disable-next-line @next/next/no-img-element
										<img
											key={hoveredRow.bgUrl}
											src={hoveredRow.bgUrl}
											alt=''
											decoding='async'
											className='h-full w-full scale-[1.03] object-cover object-center'
										/>
									)}
									<div className='leaderboard-row-scrim absolute inset-0' />
									<div
										className='absolute inset-y-0 left-0 w-1 opacity-85'
										style={{ backgroundColor: hoveredRow.accent }}
									/>
								</div>
							) : null}

							<table className='leaderboard-table relative z-10 text-left'>
							<caption id='leaderboard-caption' className='sr-only'>
								Game Vault leaderboard ranked by overall and section grades
							</caption>
							<thead>
								<tr className='border-b border-border bg-surface-elevated/95 text-[10px] font-semibold tracking-[0.06em] text-subtle uppercase backdrop-blur-md'>
									<th scope='col' className='py-3 pr-3 pl-4'>
										Rank &amp; Game
									</th>
									{GAME_SCORE_CATEGORIES.map((cat) => {
										const isSorted = activeLeaderboardSort === cat.key;
										return (
											<th
												key={cat.key}
												scope='col'
												aria-sort={isSorted ? 'descending' : 'none'}
												className='px-1.5 py-3 text-center whitespace-nowrap'
											>
												<button
													type='button'
													onClick={() => setSortBy(cat.key)}
													className={`inline-flex cursor-pointer items-center gap-0.5 rounded-md px-1 py-0.5 uppercase transition-colors ${
														isSorted
															? 'text-accent'
															: 'text-subtle hover:text-foreground'
													}`}
												>
													<span>{cat.shortLabel}</span>
													{isSorted ? (
														<span aria-hidden='true'>↓</span>
													) : null}
												</button>
											</th>
										);
									})}
									<th
										scope='col'
										aria-sort={
											activeLeaderboardSort === 'rating'
												? 'descending'
												: 'none'
										}
										className='py-3 pr-4 pl-2 text-right whitespace-nowrap'
									>
										<button
											type='button'
											onClick={() => setSortBy('rating')}
											className={`inline-flex cursor-pointer items-center gap-0.5 rounded-md px-1 py-0.5 uppercase transition-colors ${
												activeLeaderboardSort === 'rating'
													? 'text-accent'
													: 'text-subtle hover:text-foreground'
											}`}
										>
											<span>Overall</span>
											{activeLeaderboardSort === 'rating' ? (
												<span aria-hidden='true'>↓</span>
											) : null}
										</button>
									</th>
								</tr>
							</thead>
							<tbody className='divide-y divide-border'>
								{filtered.map((game, idx) => {
									const rank = idx + 1;
									const rankStyle = getRankStyle(rank);
									const status = GAME_STATUS_META[game.status];

									const hasRowArt = Boolean(
										game.backgroundImage || game.coverImage,
									);

									return (
										<tr
											key={game.slug}
											onMouseEnter={(e) =>
												handleRowHighlight(game, e.currentTarget)
											}
											onFocus={(e) => handleRowHighlight(game, e.currentTarget)}
											onBlur={(e) => {
												if (
													!e.currentTarget.parentElement?.contains(
														e.relatedTarget as Node | null,
													)
												) {
													setRowBackdropVisible(false);
												}
											}}
											className={`group transition-colors ${
												hasRowArt ? '' : 'hover:bg-surface-elevated/70'
											}`}
										>
											{/* Row header: Rank medal + Game identity link */}
											<th
												scope='row'
												className={`py-3.5 pr-3 pl-4 font-normal transition-colors ${
													hasRowArt
														? 'bg-transparent'
														: 'bg-surface/95 group-hover:bg-surface-elevated/95'
												}`}
											>
												<Link
													href={`/games/${game.slug}`}
													title={game.title}
													className='flex max-w-[260px] items-center gap-2.5 focus-visible:rounded-xl'
												>
													<span
														className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] font-bold tabular-nums ${rankStyle.badgeClass}`}
													>
														#{String(rank).padStart(2, '0')}
													</span>

													<span
														aria-hidden='true'
														className='h-7 w-1 shrink-0 rounded-full'
														style={{ backgroundColor: game.accent }}
													/>

													<div className='min-w-0 flex-1'>
														<div className='flex items-center gap-1.5'>
															<span className='truncate font-display text-sm font-bold text-foreground transition-colors group-hover:text-accent sm:text-[15px]'>
																{game.title}
															</span>
															<ArrowUpRightIcon className='h-3 w-3 shrink-0 text-subtle opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent group-hover:opacity-100' />
														</div>
														<div className='mt-0.5 flex items-center gap-1.5 text-[11px] text-subtle'>
															<span className='truncate'>{game.studio}</span>
															<span aria-hidden='true'>·</span>
															<span className='shrink-0'>{game.hours}h</span>
															<span
																className={`ml-0.5 inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-0 text-[9px] font-medium uppercase ${status.badgeClass}`}
															>
																{status.label}
															</span>
														</div>
													</div>
												</Link>
											</th>

											{/* 8 graded section score cells */}
											{GAME_SCORE_CATEGORIES.map((cat) => {
												const val = game.scores[cat.key];
												const isHighlighted =
													activeLeaderboardSort === cat.key;
												const pct =
													val !== null
														? Math.max(0, Math.min(100, val * 10))
														: 0;

												return (
													<td
														key={cat.key}
														className={`px-1.5 py-3.5 text-center align-middle ${
															isHighlighted ? 'bg-accent/[0.05]' : ''
														}`}
													>
														<div className='inline-flex flex-col items-end gap-1 sm:items-center'>
															<span
																className={`font-mono text-xs tabular-nums transition-colors ${
																	val === null
																		? 'text-subtle group-hover:text-muted'
																		: isHighlighted
																			? 'font-bold text-accent'
																			: val >= 9.5
																				? 'font-semibold text-foreground'
																				: 'font-medium text-muted group-hover:text-foreground'
																}`}
															>
																{formatScore(val)}
															</span>
															<span
																aria-hidden='true'
																className='hidden h-1 w-8 overflow-hidden rounded-full bg-border sm:block'
															>
																{val !== null ? (
																	<span
																		className='block h-full rounded-full'
																		style={{
																			width: `${pct}%`,
																			backgroundColor: isHighlighted
																				? 'var(--accent)'
																				: game.accent,
																		}}
																	/>
																) : null}
															</span>
														</div>
													</td>
												);
											})}

											{/* Auto-calculated Overall Score cell */}
											<td
												className={`py-3.5 pr-4 pl-2 text-right align-middle whitespace-nowrap ${
													activeLeaderboardSort === 'rating'
														? 'bg-accent/[0.05]'
														: ''
												}`}
											>
												<span
													className={`inline-flex items-baseline gap-0.5 rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums ${
														rank === 1
															? 'border-accent/55 bg-accent/12 text-accent'
															: 'border-border-strong bg-background/85 text-foreground'
													}`}
												>
													<span>{game.rating.toFixed(1)}</span>
													<span className='text-[10px] font-normal text-subtle'>
														/10
													</span>
												</span>
											</td>
										</tr>
									);
								})}
								</tbody>
							</table>
						</div>
					</div>
				</div>
			) : (
				/* Compact List View */
				<div className='divide-y divide-border overflow-hidden rounded-3xl border border-border bg-surface/60'>
					{filtered.map((game) => {
						const status = GAME_STATUS_META[game.status];
						const rowBg = game.backgroundImage || game.coverImage;
						return (
							<Link
								key={game.slug}
								href={`/games/${game.slug}`}
								className='group relative grid grid-cols-1 gap-3 overflow-hidden px-5 py-4 transition-colors hover:bg-surface-elevated/80 sm:grid-cols-[72px_1.1fr_1.4fr_auto] sm:items-center sm:gap-6'
							>
								{rowBg ? (
									<div
										aria-hidden='true'
										className='pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-250 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none'
									>
										{isOptimizedImageSrc(rowBg) ? (
											<Image
												src={rowBg}
												alt=''
												fill
												sizes='1200px'
												quality={75}
												className='scale-[1.03] object-cover object-center'
											/>
										) : (
											// eslint-disable-next-line @next/next/no-img-element
											<img
												src={rowBg}
												alt=''
												loading='lazy'
												decoding='async'
												className='h-full w-full scale-[1.03] object-cover object-center'
											/>
										)}
										<div className='leaderboard-row-scrim absolute inset-0' />
									</div>
								) : null}

								<div className='relative z-10 flex items-center gap-2 font-mono text-xs font-medium tabular-nums'>
									<span
										className='inline-block h-2.5 w-2.5 rounded-full'
										style={{ backgroundColor: game.accent }}
									/>
									<span className='font-semibold text-foreground'>
										{game.rating.toFixed(1)}
									</span>
								</div>

								<div className='relative z-10'>
									<div className='font-display text-base font-bold text-foreground transition-colors group-hover:text-accent'>
										{game.title}
									</div>
									<div className='text-xs text-subtle'>
										{game.studio} · {game.playedLabel} · {game.hours}h
									</div>
								</div>

								<p className='relative z-10 line-clamp-1 text-sm text-muted transition-colors group-hover:text-foreground/90'>
									{game.oneLiner}
								</p>

								<div className='relative z-10 flex items-center justify-between gap-3 sm:justify-end'>
									<span
										className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium uppercase ${status.badgeClass}`}
									>
										{status.label}
									</span>
									<ArrowUpRightIcon className='h-4 w-4 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent' />
								</div>
							</Link>
						);
					})}
				</div>
			)}
		</div>
	);
}

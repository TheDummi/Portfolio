/** @format */

import GameCoverArt from '@/components/GameCoverArt';
import {
	ArrowLeftIcon,
	ArrowRightIcon,
	MusicIcon,
} from '@/components/Icons';
import LocaleNumber from '@/components/LocaleNumber';
import {
	GAME_SCORE_CATEGORIES,
	GAME_STATUS_META,
} from '@/data/games';
import { getCachedGameBySlug, getCachedGames } from '@/lib/games-db';
import { isOptimizedImageSrc } from '@/lib/image-hosts';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

export async function generateMetadata({
	params,
}: {
	params: Promise<{ slug: string }>;
}): Promise<Metadata> {
	const { slug } = await params;
	const game = await getCachedGameBySlug(slug);
	if (!game) {
		return { title: 'Game Not Found' };
	}

	return {
		title: `${game.title} — Game Vault`,
		description: game.oneLiner,
	};
}

function ReviewSkeleton() {
	return (
		<div className='mx-auto w-full max-w-5xl px-5 pt-14 pb-24 sm:px-10'>
			<div className='h-6 w-32 rounded-full bg-surface' />
			<div className='mt-10 grid grid-cols-1 gap-10 md:grid-cols-[270px_1fr] md:gap-14'>
				<div className='aspect-[3/4] w-full max-w-[270px] rounded-2xl bg-surface' />
				<div className='space-y-4'>
					<div className='h-4 w-40 rounded bg-surface' />
					<div className='h-12 w-3/4 rounded bg-surface' />
					<div className='h-28 w-full rounded-2xl bg-surface' />
				</div>
			</div>
		</div>
	);
}

async function GameReviewContent({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { slug } = await params;
	const [game, sorted] = await Promise.all([
		getCachedGameBySlug(slug),
		getCachedGames(),
	]);
	if (!game) notFound();

	const ranked = sorted.toSorted(
		(a, b) => b.rating - a.rating || b.playedDate.localeCompare(a.playedDate),
	);
	const leaderboardRank = ranked.findIndex((g) => g.slug === game.slug) + 1;
	const currentIndex = sorted.findIndex((g) => g.slug === game.slug);
	const prevGame = currentIndex > 0 ? sorted[currentIndex - 1] : null;
	const nextGame =
		currentIndex >= 0 && currentIndex < sorted.length - 1
			? sorted[currentIndex + 1]
			: null;

	const status = GAME_STATUS_META[game.status];

	return (
		<article data-section data-section-label='Review' className='relative overflow-hidden'>
			{/* Optional wide game background artwork masked smoothly into the canvas */}
			{game.backgroundImage ? (
				<div
					aria-hidden='true'
					className='pointer-events-none absolute inset-x-0 top-0 h-[420px] overflow-hidden opacity-22'
					style={{
						maskImage:
							'linear-gradient(to bottom, black 0%, rgba(0,0,0,0.45) 55%, transparent 100%)',
						WebkitMaskImage:
							'linear-gradient(to bottom, black 0%, rgba(0,0,0,0.45) 55%, transparent 100%)',
					}}
				>
					{isOptimizedImageSrc(game.backgroundImage) ? (
						<Image
							src={game.backgroundImage}
							alt=''
							fill
							preload
							sizes='100vw'
							quality={75}
							className='scale-105 object-cover blur-[2px]'
						/>
					) : (
						// eslint-disable-next-line @next/next/no-img-element
						<img
							src={game.backgroundImage}
							alt=''
							decoding='async'
							className='h-full w-full scale-105 object-cover blur-[2px]'
						/>
					)}
				</div>
			) : null}

			{/* Atmospheric ambient glow tinted to the game's palette */}
			<div
				aria-hidden='true'
				className='pointer-events-none absolute top-0 left-1/2 h-[440px] w-[820px] -translate-x-1/2 rounded-full opacity-25 blur-[140px]'
				style={{
					background: `radial-gradient(circle, ${game.accent} 0%, transparent 72%)`,
				}}
			/>

			<div className='relative z-10 mx-auto w-full max-w-5xl px-5 pt-10 pb-24 sm:px-10 sm:pt-14'>
				{/* Breadcrumb strip */}
				<div className='mb-10 flex items-center justify-between gap-4 text-xs font-medium text-muted'>
					<Link
						href='/games'
						className='inline-flex items-center gap-2 rounded-full border border-border bg-surface/75 px-3.5 py-1.5 transition-colors hover:border-border-strong hover:text-foreground'
					>
						<ArrowLeftIcon className='h-3.5 w-3.5' />
						<span>All Games</span>
					</Link>

					<span className='truncate tracking-[0.12em] text-subtle uppercase'>
						dummi.me / games / {game.slug}
					</span>
				</div>

				{/* Editorial review layout */}
				<div className='grid grid-cols-1 gap-10 md:grid-cols-[270px_1fr] md:gap-14'>
					{/* Left collector rail */}
					<aside className='flex flex-col gap-5'>
						<div className='mx-auto w-full max-w-[270px]'>
							<GameCoverArt game={game} />
						</div>

						<div className='rounded-2xl border border-border bg-surface/75 p-4 text-xs'>
							<dl className='divide-y divide-border'>
								<div className='flex items-center justify-between py-2.5 first:pt-0'>
									<dt className='text-subtle uppercase'>Status</dt>
									<dd>
										<span
											className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] uppercase ${status.badgeClass}`}
										>
											<span
												className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`}
											/>
											{status.label}
										</span>
									</dd>
								</div>
								<div className='flex items-center justify-between py-2.5'>
									<dt className='text-subtle uppercase'>Overall</dt>
									<dd className='font-mono font-semibold text-foreground tabular-nums'>
										<LocaleNumber value={game.rating} decimals={1} /> / 10
									</dd>
								</div>
								<div className='flex items-center justify-between py-2.5'>
									<dt className='text-subtle uppercase'>Vault Rank</dt>
									<dd className='font-mono font-semibold text-accent tabular-nums'>
										#<LocaleNumber value={leaderboardRank} /> of{' '}
										<LocaleNumber value={ranked.length} />
									</dd>
								</div>
								<div className='flex items-center justify-between py-2.5'>
									<dt className='text-subtle uppercase'>Played</dt>
									<dd className='text-foreground'>{game.playedLabel}</dd>
								</div>
								<div className='flex items-center justify-between py-2.5'>
									<dt className='text-subtle uppercase'>Platform</dt>
									<dd className='text-foreground'>{game.platform}</dd>
								</div>
								<div className='flex items-center justify-between py-2.5 last:pb-0'>
									<dt className='text-subtle uppercase'>Time</dt>
									<dd className='text-foreground'>
										<LocaleNumber value={game.hours} /> hours
									</dd>
								</div>
							</dl>
						</div>

						{game.soundtrackPick ? (
							<div className='rounded-2xl border border-border bg-surface/65 p-4'>
								<div className='mb-1.5 flex items-center gap-2 text-[11px] font-medium tracking-[0.12em] text-subtle uppercase'>
									<MusicIcon className='h-3.5 w-3.5 text-accent' />
									<span>Soundtrack Memory</span>
								</div>
								<p className='text-xs leading-relaxed text-foreground/90'>
									{game.soundtrackPick}
								</p>
							</div>
						) : null}
					</aside>

					{/* Right journal prose */}
					<div className='flex flex-col gap-8'>
						<header>
							<div className='text-xs font-medium tracking-[0.14em] text-muted uppercase'>
								{game.studio} · {game.releaseYear}
							</div>
							<h1 className='mt-2 font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl'>
								{game.title}
							</h1>

							{game.vibeTags.length > 0 ? (
								<div className='mt-5 flex flex-wrap gap-2'>
									{game.vibeTags.map((tag) => (
										<span
											key={tag}
											className='rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted'
										>
											#{tag}
										</span>
									))}
								</div>
							) : null}
						</header>

						{/* Memory takeaway callout */}
						{game.oneLiner ? (
							<blockquote
								className='rounded-2xl border bg-surface/70 p-5 text-base leading-relaxed text-foreground/95 sm:p-6 sm:text-lg'
								style={{ borderColor: `${game.accent}44` }}
							>
								{game.oneLiner}
							</blockquote>
						) : null}

						{/* Section-by-section grade breakdown (auto-calculates overall score) */}
						<section
							aria-label='Section score breakdown'
							className='rounded-3xl border border-border bg-surface/65 p-5 sm:p-6'
						>
							<div className='mb-5 flex flex-wrap items-baseline justify-between gap-3'>
								<h2 className='text-xs font-semibold tracking-[0.16em] text-accent uppercase'>
									Score Breakdown
								</h2>
								<div className='flex items-baseline gap-2'>
									<span className='text-xs text-subtle'>Overall</span>
									<span className='font-mono text-2xl font-bold text-foreground tabular-nums'>
										<LocaleNumber value={game.rating} decimals={1} />
									</span>
									<span className='font-mono text-xs text-subtle'>/ 10</span>
								</div>
							</div>

							<dl className='grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2'>
								{GAME_SCORE_CATEGORIES.map((cat) => {
									const value = game.scores[cat.key];
									const pct =
										value !== null
											? Math.max(0, Math.min(100, value * 10))
											: 0;
									return (
										<div key={cat.key} className='flex flex-col gap-1.5'>
											<div className='flex items-baseline justify-between gap-2 text-xs'>
												<dt className='font-medium text-foreground/90'>
													{cat.label}
												</dt>
												<dd className='font-mono font-semibold text-foreground tabular-nums'>
													{value !== null ? (
														<LocaleNumber value={value} decimals={1} />
													) : (
														'—'
													)}
												</dd>
											</div>
											<div
												aria-hidden='true'
												className='h-1.5 w-full overflow-hidden rounded-full bg-border'
											>
												{value !== null ? (
													<div
														className='h-full rounded-full transition-all duration-500'
														style={{
															width: `${pct}%`,
															backgroundColor: game.accent,
														}}
													/>
												) : null}
											</div>
										</div>
									);
								})}
							</dl>
						</section>

						{/* Full personal notes */}
						{game.review.length > 0 ? (
							<div className='space-y-5 text-base leading-relaxed text-muted'>
								{game.review.map((paragraph, idx) => (
									<p key={idx}>{paragraph}</p>
								))}
							</div>
						) : null}

						{/* Standout moments */}
						{game.standoutMoments.length > 0 ? (
							<section className='rounded-3xl border border-border bg-surface/65 p-6'>
								<h2 className='mb-4 text-xs font-semibold tracking-[0.16em] text-accent uppercase'>
									Moments I Don’t Want to Forget
								</h2>
								<ol className='space-y-3.5'>
									{game.standoutMoments.map((moment, idx) => (
										<li
											key={idx}
											className='flex items-start gap-3.5 text-sm leading-relaxed text-foreground/90'
										>
											<span className='mt-0.5 text-xs font-medium text-subtle'>
												0{idx + 1}
											</span>
											<span>{moment}</span>
										</li>
									))}
								</ol>
							</section>
						) : null}

						{/* Prev / Next vault entries */}
						<nav
							aria-label='Adjacent game logs'
							className='grid grid-cols-1 gap-3 border-t border-border pt-8 sm:grid-cols-2'
						>
							{prevGame ? (
								<Link
									href={`/games/${prevGame.slug}`}
									className='group rounded-2xl border border-border bg-surface/60 p-4 transition-colors hover:border-border-strong hover:bg-surface-elevated'
								>
									<div className='flex items-center gap-1.5 text-[11px] font-medium tracking-[0.12em] text-subtle uppercase'>
										<ArrowLeftIcon className='h-3 w-3 transition-transform group-hover:-translate-x-0.5' />
										<span>Newer Log</span>
									</div>
									<div className='mt-1.5 font-display text-base font-bold text-foreground group-hover:text-accent'>
										{prevGame.title}
									</div>
								</Link>
							) : (
								<div />
							)}

							{nextGame ? (
								<Link
									href={`/games/${nextGame.slug}`}
									className='group rounded-2xl border border-border bg-surface/60 p-4 text-right transition-colors hover:border-border-strong hover:bg-surface-elevated'
								>
									<div className='flex items-center justify-end gap-1.5 text-[11px] font-medium tracking-[0.12em] text-subtle uppercase'>
										<span>Older Log</span>
										<ArrowRightIcon className='h-3 w-3 transition-transform group-hover:translate-x-0.5' />
									</div>
									<div className='mt-1.5 font-display text-base font-bold text-foreground group-hover:text-accent'>
										{nextGame.title}
									</div>
								</Link>
							) : null}
						</nav>
					</div>
				</div>
			</div>
		</article>
	);
}

export default function GameReviewPage({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	return (
		<Suspense fallback={<ReviewSkeleton />}>
			<GameReviewContent params={params} />
		</Suspense>
	);
}

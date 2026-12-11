/** @format */

'use client';

import { GAME_STATUS_META, type GameEntry } from '@/data/games';
import Link from 'next/link';
import { useRef } from 'react';
import GameCoverArt from './GameCoverArt';
import { ArrowUpRightIcon } from './Icons';
import LocaleNumber from './LocaleNumber';

export default function TiltGameCard({ game }: { game: GameEntry }) {
	const caseRef = useRef<HTMLDivElement>(null);
	const glareRef = useRef<HTMLDivElement>(null);
	const status = GAME_STATUS_META[game.status];

	const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const el = caseRef.current;
		if (!el) return;

		const rect = el.getBoundingClientRect();
		const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
		const py = (e.clientY - rect.top) / Math.max(rect.height, 1);

		const rotY = (px - 0.5) * 14;
		const rotX = (0.5 - py) * 12;

		el.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
		if (glareRef.current) {
			glareRef.current.style.opacity = '1';
			glareRef.current.style.background = `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255,255,255,0.22) 0%, transparent 58%)`;
		}
	};

	const handlePointerLeave = () => {
		if (caseRef.current) {
			caseRef.current.style.transform =
				'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
		}
		if (glareRef.current) {
			glareRef.current.style.opacity = '0';
		}
	};

	return (
		<Link
			href={`/games/${game.slug}`}
			className='group flex flex-col gap-4 focus-visible:rounded-2xl'
		>
			<div
				ref={caseRef}
				onPointerMove={handlePointerMove}
				onPointerLeave={handlePointerLeave}
				className='relative rounded-2xl transition-transform duration-300 ease-out will-change-transform'
			>
				{/* Ambient accent glow on hover */}
				<div
					aria-hidden='true'
					className='pointer-events-none absolute -inset-2 -z-10 rounded-3xl opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-45'
					style={{ backgroundColor: game.accent }}
				/>

				<GameCoverArt game={game} compact />

				{/* Dynamic specular foil glare */}
				<div
					ref={glareRef}
					aria-hidden='true'
					className='pointer-events-none absolute inset-0 z-20 rounded-2xl opacity-0 transition-opacity duration-300'
				/>
			</div>

			<div className='flex flex-col gap-2 px-1'>
				<div className='flex items-center justify-between gap-2'>
					<span
						className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wider uppercase ${status.badgeClass}`}
					>
						<span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
						{status.label}
					</span>
					<span className='text-xs text-subtle'>
						{game.playedLabel} · <LocaleNumber value={game.hours} />h
					</span>
				</div>

				{game.oneLiner ? (
					<div className='flex items-start justify-between gap-2'>
						<p className='line-clamp-2 text-sm leading-relaxed text-muted transition-colors group-hover:text-foreground/90'>
							{game.oneLiner}
						</p>
						<ArrowUpRightIcon className='mt-1 h-3.5 w-3.5 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent' />
					</div>
				) : (
					<div className='flex items-center justify-between gap-2 text-xs text-subtle'>
						<span>{game.platform}</span>
						<ArrowUpRightIcon className='h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent' />
					</div>
				)}
			</div>
		</Link>
	);
}

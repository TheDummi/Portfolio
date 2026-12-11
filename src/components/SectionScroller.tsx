/** @format */

'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowDownIcon, ArrowUpIcon } from './Icons';

interface SectionInfo {
	index: number;
	total: number;
	prevLabel: string | null;
	nextLabel: string | null;
}

function getSectionElements(): HTMLElement[] {
	return Array.from(document.querySelectorAll<HTMLElement>('[data-section]'));
}

function getActiveSectionIndex(sections: HTMLElement[]): number {
	const total = sections.length;
	if (total <= 1) return 0;

	const scrollY = window.scrollY;
	const maxScroll =
		document.documentElement.scrollHeight - window.innerHeight;

	if (scrollY <= 16) return 0;
	if (maxScroll > 0 && scrollY >= maxScroll - 24) return total - 1;

	const anchor = window.innerHeight * 0.32;
	let activeIdx = 0;
	for (let i = 0; i < total; i++) {
		const rect = sections[i].getBoundingClientRect();
		if (rect.top <= anchor) {
			activeIdx = i;
		} else {
			break;
		}
	}
	return activeIdx;
}

export default function SectionScroller() {
	const pathname = usePathname();
	const [isRevealed, setIsRevealed] = useState(() => pathname !== '/');
	const [state, setState] = useState<SectionInfo>({
		index: 0,
		total: 0,
		prevLabel: null,
		nextLabel: null,
	});

	// Wait for initial DUMMI write animation on `/` before showing floating scroll buttons
	useEffect(() => {
		const win = window as Window & { __dummiHeroReady?: boolean };
		const reduced = window.matchMedia(
			'(prefers-reduced-motion: reduce)',
		).matches;
		if (pathname !== '/' || win.__dummiHeroReady || window.scrollY > 24 || reduced) {
			const immediate = window.setTimeout(() => setIsRevealed(true), 0);
			return () => window.clearTimeout(immediate);
		}

		const reveal = () => setIsRevealed(true);
		const failsafe = window.setTimeout(reveal, 1300);
		window.addEventListener('dummi:hero-ready', reveal, { once: true });
		window.addEventListener('scroll', reveal, { passive: true, once: true });

		return () => {
			window.clearTimeout(failsafe);
			window.removeEventListener('dummi:hero-ready', reveal);
			window.removeEventListener('scroll', reveal);
		};
	}, [pathname]);

	useEffect(() => {
		let rafId: number | null = null;

		const computeActive = () => {
			rafId = null;
			const sections = getSectionElements();
			const total = sections.length;
			if (total <= 1) {
				setState({ index: 0, total, prevLabel: null, nextLabel: null });
				return;
			}

			const activeIdx = getActiveSectionIndex(sections);

			const prevLabel =
				activeIdx > 0
					? sections[activeIdx - 1].dataset.sectionLabel || 'Previous'
					: null;
			const nextLabel =
				activeIdx < total - 1
					? sections[activeIdx + 1].dataset.sectionLabel || 'Next'
					: null;

			setState((prev) =>
				prev.index === activeIdx &&
				prev.total === total &&
				prev.prevLabel === prevLabel &&
				prev.nextLabel === nextLabel
					? prev
					: { index: activeIdx, total, prevLabel, nextLabel },
			);
		};

		const schedule = () => {
			if (rafId === null) {
				rafId = window.requestAnimationFrame(computeActive);
			}
		};

		// Re-measure after route navigation settles
		const initialTimer = window.setTimeout(computeActive, 50);
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule, { passive: true });

		return () => {
			window.clearTimeout(initialTimer);
			if (rafId !== null) window.cancelAnimationFrame(rafId);
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
		};
	}, [pathname]);

	const scrollStep = (direction: -1 | 1) => {
		const sections = getSectionElements();
		if (sections.length <= 1) return;

		const currentIdx = getActiveSectionIndex(sections);
		const targetIdx = Math.max(
			0,
			Math.min(sections.length - 1, currentIdx + direction),
		);
		const reduced = window.matchMedia(
			'(prefers-reduced-motion: reduce)',
		).matches;
		const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';

		if (targetIdx === 0) {
			window.scrollTo({ top: 0, behavior });
			return;
		}

		sections[targetIdx].scrollIntoView({ behavior, block: 'start' });
	};

	if (pathname.startsWith('/admin') || state.total <= 1) return null;

	const canGoUp = isRevealed && state.index > 0;
	const canGoDown = isRevealed && state.index < state.total - 1;

	return (
		<>
			{/* Bottom-left: Scroll Up one section */}
			<button
				type='button'
				onClick={() => scrollStep(-1)}
				disabled={!canGoUp}
				aria-label={
					state.prevLabel
						? `Scroll up to ${state.prevLabel}`
						: 'At top of page'
				}
				title={state.prevLabel ? `Up · ${state.prevLabel}` : 'Top'}
				className={`group fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-4 z-35 inline-flex h-[46px] min-w-[46px] items-center justify-center gap-2 rounded-full border border-border-strong bg-dock px-3.5 text-xs font-medium shadow-[0_16px_48px_rgba(0,0,0,0.28)] backdrop-blur-xl transition-all duration-200 sm:left-6 ${
					canGoUp
						? 'cursor-pointer text-foreground hover:-translate-y-0.5 hover:border-accent/60 hover:text-accent'
						: 'pointer-events-none opacity-0'
				}`}
			>
				<ArrowUpIcon className='h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5' />
				{state.prevLabel ? (
					<span className='hidden tracking-wide md:inline'>
						{state.prevLabel}
					</span>
				) : null}
			</button>

			{/* Bottom-right: Scroll Down one section */}
			<button
				type='button'
				onClick={() => scrollStep(1)}
				disabled={!canGoDown}
				aria-label={
					state.nextLabel
						? `Scroll down to ${state.nextLabel}`
						: 'At bottom of page'
				}
				title={state.nextLabel ? `Down · ${state.nextLabel}` : 'Bottom'}
				className={`group fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-35 inline-flex h-[46px] min-w-[46px] items-center justify-center gap-2 rounded-full border border-border-strong bg-dock px-3.5 text-xs font-medium shadow-[0_16px_48px_rgba(0,0,0,0.28)] backdrop-blur-xl transition-all duration-200 sm:right-6 ${
					canGoDown
						? 'cursor-pointer text-foreground hover:translate-y-0.5 hover:border-accent/60 hover:text-accent'
						: 'pointer-events-none opacity-0'
				}`}
			>
				{state.nextLabel ? (
					<span className='hidden tracking-wide md:inline'>
						{state.nextLabel}
					</span>
				) : null}
				<ArrowDownIcon className='h-4 w-4 text-accent transition-transform duration-200 group-hover:translate-y-0.5' />
			</button>
		</>
	);
}

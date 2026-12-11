/** @format */

'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRightIcon } from './Icons';

const XERNERX_URL = 'https://www.xernerx.com';

export default function XernerxSpotlight() {
	const frameRef = useRef<HTMLAnchorElement>(null);
	const floaterRef = useRef<HTMLSpanElement>(null);
	const [isHovering, setIsHovering] = useState(false);

	// Smooth 60fps spring tracking for the floating "Explore Xernerx" pill
	useEffect(() => {
		const container = frameRef.current;
		const floater = floaterRef.current;
		if (!container || !floater) return;

		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let rect = container.getBoundingClientRect();
		let targetX = rect.width * 0.5;
		let targetY = rect.height * 0.5;
		let currentX = targetX;
		let currentY = targetY;
		let active = false;
		let rafId: number | null = null;

		const updateRect = () => {
			rect = container.getBoundingClientRect();
		};
		const ro = new ResizeObserver(updateRect);
		ro.observe(container);
		window.addEventListener('scroll', updateRect, { passive: true });

		const tick = () => {
			currentX += (targetX - currentX) * 0.18;
			currentY += (targetY - currentY) * 0.18;
			floater.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) translate(-50%, -50%)`;

			if (
				active ||
				Math.abs(targetX - currentX) > 0.4 ||
				Math.abs(targetY - currentY) > 0.4
			) {
				rafId = window.requestAnimationFrame(tick);
			} else {
				rafId = null;
			}
		};

		const onPointerEnter = (e: PointerEvent) => {
			if (e.pointerType === 'touch') return;
			updateRect();
			targetX = e.clientX - rect.left;
			targetY = e.clientY - rect.top;
			currentX = targetX;
			currentY = targetY;
			floater.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) translate(-50%, -50%)`;
			active = true;
			setIsHovering(true);
			if (!reduced && rafId === null) {
				rafId = window.requestAnimationFrame(tick);
			}
		};

		const onPointerMove = (e: PointerEvent) => {
			if (e.pointerType === 'touch') return;
			targetX = e.clientX - rect.left;
			targetY = e.clientY - rect.top;
			if (reduced) {
				floater.style.transform = `translate3d(${targetX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0) translate(-50%, -50%)`;
				return;
			}
			if (rafId === null) {
				rafId = window.requestAnimationFrame(tick);
			}
		};

		const onPointerLeave = () => {
			active = false;
			setIsHovering(false);
		};

		container.addEventListener('pointerenter', onPointerEnter);
		container.addEventListener('pointermove', onPointerMove, { passive: true });
		container.addEventListener('pointerleave', onPointerLeave);

		return () => {
			if (rafId !== null) window.cancelAnimationFrame(rafId);
			ro.disconnect();
			window.removeEventListener('scroll', updateRect);
			container.removeEventListener('pointerenter', onPointerEnter);
			container.removeEventListener('pointermove', onPointerMove);
			container.removeEventListener('pointerleave', onPointerLeave);
		};
	}, []);

	return (
		<div className='overflow-hidden rounded-3xl border border-border-strong bg-surface shadow-[0_24px_80px_rgba(0,0,0,0.22)]'>
			<a
				ref={frameRef}
				href={XERNERX_URL}
				target='_blank'
				rel='noreferrer'
				aria-label='Explore Xernerx at www.xernerx.com'
				className='group relative block h-[460px] w-full overflow-hidden bg-[#09090d] focus-visible:outline-offset-[-3px] sm:h-[580px] md:h-[640px] [@media(hover:hover)_and_(pointer:fine)]:cursor-none'
			>
				<iframe
					src={XERNERX_URL}
					title='Xernerx Studios preview'
					loading='lazy'
					tabIndex={-1}
					aria-hidden='true'
					sandbox='allow-scripts allow-same-origin'
					{...({ credentialless: '' } as Record<string, string>)}
					className='pointer-events-none h-full w-full select-none border-0 transition-transform duration-500 ease-out group-hover:scale-[1.01]'
				/>

				{/* Subtle hover vignette so the floating CTA reads effortlessly */}
				<div
					aria-hidden='true'
					className='pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/20'
				/>

				{/* Pointer-following floating "Explore Xernerx" pill (desktop fine pointer) */}
				<span
					ref={floaterRef}
					aria-hidden='true'
					className={`pointer-events-none absolute top-0 left-0 z-20 hidden items-center gap-2 rounded-full border border-white/20 bg-accent px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-on-accent shadow-[0_14px_38px_rgba(214,26,50,0.45)] transition-opacity duration-200 will-change-transform [@media(hover:hover)_and_(pointer:fine)]:inline-flex ${
						isHovering ? 'opacity-100' : 'opacity-0'
					}`}
				>
					<span>Explore Xernerx</span>
					<ArrowUpRightIcon className='h-4 w-4' />
				</span>

				{/* Fallback visible CTA for touch devices & keyboard focus */}
				<span className='pointer-events-none absolute right-5 bottom-5 z-20 inline-flex items-center gap-2 rounded-full border border-white/20 bg-accent px-4 py-2 text-xs font-semibold text-on-accent shadow-lg transition-opacity duration-200 group-focus-visible:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:opacity-0'>
					<span>Explore Xernerx</span>
					<ArrowUpRightIcon className='h-3.5 w-3.5' />
				</span>
			</a>
		</div>
	);
}

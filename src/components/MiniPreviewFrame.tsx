/** @format */

'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRightIcon } from './Icons';

interface MiniPreviewFrameProps {
	url: string;
	name: string;
	label: string;
}

export default function MiniPreviewFrame({
	url,
	name,
	label,
}: MiniPreviewFrameProps) {
	const frameRef = useRef<HTMLDivElement>(null);
	const floaterRef = useRef<HTMLSpanElement>(null);
	const [isHovering, setIsHovering] = useState(false);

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
			const innerWidth = container.clientWidth;
			if (innerWidth > 0) {
				container.style.setProperty(
					'--preview-scale',
					(innerWidth / 1280).toFixed(5),
				);
			}
		};
		updateRect();
		const ro = new ResizeObserver(updateRect);
		ro.observe(container);
		window.addEventListener('scroll', updateRect, { passive: true });

		const tick = () => {
			currentX += (targetX - currentX) * 0.2;
			currentY += (targetY - currentY) * 0.2;
			floater.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) translate(-50%, -50%)`;

			if (
				active ||
				Math.abs(targetX - currentX) > 0.35 ||
				Math.abs(targetY - currentY) > 0.35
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
		<div
			ref={frameRef}
			className='mini-preview-frame group/mini relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-sm transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-accent/60 group-hover:shadow-md md:aspect-auto md:h-[140px] md:w-[224px] [@media(hover:hover)_and_(pointer:fine)]:cursor-none'
		>
			<iframe
				src={url}
				title={`${name} live preview`}
				loading='lazy'
				tabIndex={-1}
				aria-hidden='true'
				sandbox='allow-scripts allow-same-origin'
				{...({ credentialless: '' } as Record<string, string>)}
				className='mini-preview-iframe pointer-events-none absolute top-0 left-0 h-[800px] w-[1280px] origin-top-left select-none border-0'
			/>

			{/* Subtle vignette on hover */}
			<div
				aria-hidden='true'
				className='pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-300 group-hover/mini:bg-black/25'
			/>

			{/* Mouse-following crimson CTA pill on desktop fine pointers */}
			<span
				ref={floaterRef}
				aria-hidden='true'
				className={`pointer-events-none absolute top-0 left-0 z-20 hidden items-center gap-1 rounded-full border border-white/20 bg-accent px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap text-on-accent shadow-[0_10px_28px_rgba(214,26,50,0.45)] transition-opacity duration-200 will-change-transform [@media(hover:hover)_and_(pointer:fine)]:inline-flex ${
					isHovering ? 'opacity-100' : 'opacity-0'
				}`}
			>
				<span>{label}</span>
				<ArrowUpRightIcon className='h-3 w-3' />
			</span>

			{/* Fallback CTA for touch devices & keyboard focus */}
			<span className='pointer-events-none absolute right-2 bottom-2 z-20 inline-flex items-center gap-1 rounded-full border border-white/15 bg-accent px-2.5 py-1 text-[11px] font-semibold text-on-accent shadow-md transition-opacity duration-200 group-focus-visible:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:opacity-0'>
				<span>{label}</span>
				<ArrowUpRightIcon className='h-3 w-3' />
			</span>
		</div>
	);
}

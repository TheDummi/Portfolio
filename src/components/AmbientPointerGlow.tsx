/** @format */

'use client';

import { useEffect, useRef } from 'react';

interface SpaceParticle {
	hx: number;
	hy: number;
	x: number;
	y: number;
	vx: number;
	vy: number;
	z: number;
	phase: number;
	driftSpeed: number;
	tone: 'neutral' | 'crimson' | 'rose';
}

function hashSeed(n: number): number {
	let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
	x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
	return ((x ^ (x >>> 16)) >>> 0) / 4294967295;
}

function resolveIsDark(): boolean {
	const meta = document.querySelector<HTMLMetaElement>(
		'meta[name="color-scheme"]',
	);
	const content = meta?.content?.trim();
	if (content === 'dark') return true;
	if (content === 'light') return false;
	return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function createMatrixParticles(width: number, height: number): SpaceParticle[] {
	// Airy space dot-matrix (~46px) with subtle jitter so there is zero rigid grid look,
	// while keeping enough particles for a silky, clearly legible halo when following the cursor
	const spacing = width < 640 ? 44 : 46;
	const cols = Math.ceil(width / spacing) + 1;
	const rows = Math.ceil(height / spacing) + 1;
	const particles: SpaceParticle[] = [];

	let id = 1;
	for (let r = 0; r < rows; r++) {
		const rowOffset = (r & 1) === 0 ? 0 : spacing * 0.5;
		for (let c = 0; c < cols; c++) {
			const s1 = hashSeed(id * 17 + 3);
			const s2 = hashSeed(id * 31 + 11);
			const s3 = hashSeed(id * 47 + 23);
			const s4 = hashSeed(id * 61 + 37);
			id += 1;

			const hx = c * spacing + rowOffset + (s1 - 0.5) * spacing * 0.55;
			const hy = r * spacing + (s2 - 0.5) * spacing * 0.55;
			const z = 0.4 + s3 * 0.6;
			const tone: SpaceParticle['tone'] =
				s4 > 0.72 ? 'crimson' : s4 > 0.58 ? 'rose' : 'neutral';

			particles.push({
				hx,
				hy,
				x: hx,
				y: hy,
				vx: 0,
				vy: 0,
				z,
				phase: s1 * Math.PI * 2,
				driftSpeed: 0.28 + s2 * 0.38,
				tone,
			});
		}
	}

	return particles;
}

export default function AmbientPointerGlow() {
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;

		const ctx = canvas.getContext('2d', { alpha: true });
		if (!ctx) return;

		const reducedMotion = window.matchMedia(
			'(prefers-reduced-motion: reduce)',
		).matches;

		let width = 0;
		let height = 0;
		let dpr = 1;
		let isDark = resolveIsDark();
		let particles: SpaceParticle[] = [];

		// Pointer state: calm space matrix until pointer enters the viewport frame
		let pointerInFrame = false;
		let targetX = 0;
		let targetY = 0;
		let cursorX = 0;
		let cursorY = 0;
		let followMix = 0;
		let rafId: number | null = null;
		const startTime = performance.now();

		const drawStaticFrame = () => {
			ctx.clearRect(0, 0, width, height);
			for (let i = 0; i < particles.length; i++) {
				const p = particles[i];
				const r = 0.85 + p.z * 0.6;
				const alpha = (isDark ? 0.13 : 0.14) * (0.65 + p.z * 0.55);
				ctx.fillStyle =
					p.tone === 'crimson'
						? isDark
							? `rgba(242, 44, 70, ${(alpha * 1.15).toFixed(3)})`
							: `rgba(214, 26, 50, ${(alpha * 1.1).toFixed(3)})`
						: isDark
							? `rgba(244, 242, 236, ${alpha.toFixed(3)})`
							: `rgba(24, 24, 34, ${alpha.toFixed(3)})`;
				ctx.beginPath();
				ctx.arc(p.hx, p.hy, r, 0, Math.PI * 2);
				ctx.fill();
			}
		};

		const resize = () => {
			dpr = Math.min(window.devicePixelRatio || 1, 2);
			width = window.innerWidth;
			height = window.innerHeight;
			canvas.width = Math.floor(width * dpr);
			canvas.height = Math.floor(height * dpr);
			canvas.style.width = `${width}px`;
			canvas.style.height = `${height}px`;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			particles = createMatrixParticles(width, height);
			if (!pointerInFrame) {
				targetX = width * 0.5;
				targetY = height * 0.5;
				cursorX = targetX;
				cursorY = targetY;
			}
			if (reducedMotion) {
				drawStaticFrame();
			}
		};

		resize();

		if (reducedMotion) {
			const mql = window.matchMedia('(prefers-color-scheme: dark)');
			const onThemeChange = () => {
				isDark = resolveIsDark();
				drawStaticFrame();
			};
			mql.addEventListener('change', onThemeChange);
			const metaEl = document.querySelector('meta[name="color-scheme"]');
			const metaObserver = new MutationObserver(onThemeChange);
			if (metaEl) {
				metaObserver.observe(metaEl, {
					attributes: true,
					attributeFilter: ['content'],
				});
			}
			window.addEventListener('resize', resize, { passive: true });
			return () => {
				mql.removeEventListener('change', onThemeChange);
				metaObserver.disconnect();
				window.removeEventListener('resize', resize);
			};
		}

		const INFLUENCE_RADIUS = 275;
		const RING_BASE_RADIUS = 126;

		const render = (now: number) => {
			if (document.hidden) {
				rafId = null;
				return;
			}

			const t = (now - startTime) * 0.001;

			// Smoothly engage/disengage cursor-following field when pointer enters/leaves frame
			const targetMix = pointerInFrame ? 1 : 0;
			followMix += (targetMix - followMix) * (pointerInFrame ? 0.08 : 0.04);

			// Dreamy, weightless antigravity trailing inertia
			cursorX += (targetX - cursorX) * 0.065;
			cursorY += (targetY - cursorY) * 0.065;

			ctx.clearRect(0, 0, width, height);
			ctx.lineCap = 'round';

			for (let i = 0; i < particles.length; i++) {
				const p = particles[i];

				// Calm zero-gravity ambient float around each particle's space coordinate
				const driftRadius = 6 + p.z * 7;
				const idleX =
					p.hx + Math.cos(t * p.driftSpeed + p.phase) * driftRadius;
				const idleY =
					p.hy + Math.sin(t * p.driftSpeed * 0.85 + p.phase * 1.3) * driftRadius;

				let goalX = idleX;
				let goalY = idleY;
				let haloStrength = 0;
				let radialAngle = 0;

				if (followMix > 0.004) {
					const dx = idleX - cursorX;
					const dy = idleY - cursorY;
					const distSq = dx * dx + dy * dy;

					if (distSq < INFLUENCE_RADIUS * INFLUENCE_RADIUS && distSq > 0.25) {
						const dist = Math.sqrt(distSq);
						radialAngle = Math.atan2(dy, dx);
						const ux = dx / dist;
						const uy = dy / dist;

						// Subtle organic breathing ring radius (Antigravity medusa wave)
						const wave =
							Math.sin(radialAngle * 3 + t * 0.95) * 14 +
							Math.cos(radialAngle * 5 - t * 0.75) * 8 +
							Math.sin(t * 1.2 + p.phase) * 5;
						const targetR = RING_BASE_RADIUS + wave;

						// Falloff smoothly fades at outer edge of influence
						const edgeFalloff = 1 - dist / INFLUENCE_RADIUS;
						const smoothFalloff =
							edgeFalloff * edgeFalloff * (3 - 2 * edgeFalloff);

						// Softly guide nearby particles toward the breathing ring & gentle orbital swirl
						const ringDelta = targetR - dist;
						const pull = ringDelta * 0.56 * smoothFalloff * followMix * p.z;
						const swirl = 12 * smoothFalloff * followMix * p.z;

						goalX = idleX + ux * pull - uy * swirl;
						goalY = idleY + uy * pull + ux * swirl;

						// Highlight subtly peaks right along the breathing halo rim
						const afterDist = Math.hypot(goalX - cursorX, goalY - cursorY);
						const rimDelta = afterDist - targetR;
						const rimGlow = Math.exp(-(rimDelta * rimDelta) / (2 * 46 * 46));
						haloStrength = rimGlow * smoothFalloff * followMix;
					}
				}

				// Soft damped spring physics so particles glide effortlessly in zero gravity
				p.vx = (p.vx + (goalX - p.x) * 0.075) * 0.82;
				p.vy = (p.vy + (goalY - p.y) * 0.075) * 0.82;
				p.x += p.vx;
				p.y += p.vy;

				// Subtle base dot opacity + delicate lift when following the pointer
				const baseAlpha = (isDark ? 0.14 : 0.14) * (0.55 + p.z * 0.55);
				const activeBoost = haloStrength * (isDark ? 0.58 : 0.48);
				const alpha = Math.min(isDark ? 0.72 : 0.62, baseAlpha + activeBoost);

				let color: string;
				if (p.tone === 'crimson') {
					color = isDark
						? `rgba(242, 44, 70, ${(alpha * 1.12).toFixed(3)})`
						: `rgba(214, 26, 50, ${(alpha * 1.08).toFixed(3)})`;
				} else if (p.tone === 'rose') {
					color = isDark
						? `rgba(255, 118, 136, ${alpha.toFixed(3)})`
						: `rgba(226, 72, 95, ${(alpha * 0.95).toFixed(3)})`;
				} else {
					color = isDark
						? `rgba(244, 242, 236, ${(alpha * 0.85).toFixed(3)})`
						: `rgba(28, 28, 38, ${(alpha * 0.82).toFixed(3)})`;
				}

				const dotRadius = 0.85 + p.z * 0.6 + haloStrength * 0.65;

				// Stay crisp tiny dots at rest; delicately elongate into subtle micro-capsules along the active halo
				if (haloStrength > 0.16) {
					const halfStretch = (haloStrength - 0.16) * 3.8;
					const ux = Math.cos(radialAngle);
					const uy = Math.sin(radialAngle);
					ctx.strokeStyle = color;
					ctx.lineWidth = dotRadius * 1.6;
					ctx.beginPath();
					ctx.moveTo(p.x - ux * halfStretch, p.y - uy * halfStretch);
					ctx.lineTo(p.x + ux * halfStretch, p.y + uy * halfStretch);
					ctx.stroke();
				} else {
					ctx.fillStyle = color;
					ctx.beginPath();
					ctx.arc(p.x, p.y, dotRadius, 0, Math.PI * 2);
					ctx.fill();
				}
			}

			rafId = window.requestAnimationFrame(render);
		};

		const startLoop = () => {
			if (rafId === null) {
				rafId = window.requestAnimationFrame(render);
			}
		};

		startLoop();

		const onPointerMove = (e: PointerEvent) => {
			if (e.pointerType === 'touch') return;
			targetX = e.clientX;
			targetY = e.clientY;
			if (!pointerInFrame && followMix < 0.05) {
				cursorX = targetX;
				cursorY = targetY;
			}
			pointerInFrame = true;
			startLoop();
		};

		const onPointerLeave = () => {
			pointerInFrame = false;
		};

		const onVisibilityChange = () => {
			if (!document.hidden) startLoop();
		};

		// Keep palette synchronized with OS theme and manual <meta name="color-scheme"> overrides
		const mql = window.matchMedia('(prefers-color-scheme: dark)');
		const syncTheme = () => {
			isDark = resolveIsDark();
		};
		mql.addEventListener('change', syncTheme);

		const metaEl = document.querySelector('meta[name="color-scheme"]');
		const metaObserver = new MutationObserver(syncTheme);
		if (metaEl) {
			metaObserver.observe(metaEl, {
				attributes: true,
				attributeFilter: ['content'],
			});
		}

		window.addEventListener('resize', resize, { passive: true });
		window.addEventListener('pointermove', onPointerMove, { passive: true });
		document.addEventListener('pointerleave', onPointerLeave);
		window.addEventListener('blur', onPointerLeave);
		document.addEventListener('visibilitychange', onVisibilityChange);

		return () => {
			if (rafId !== null) window.cancelAnimationFrame(rafId);
			mql.removeEventListener('change', syncTheme);
			metaObserver.disconnect();
			window.removeEventListener('resize', resize);
			window.removeEventListener('pointermove', onPointerMove);
			document.removeEventListener('pointerleave', onPointerLeave);
			window.removeEventListener('blur', onPointerLeave);
			document.removeEventListener('visibilitychange', onVisibilityChange);
		};
	}, []);

	return (
		<canvas
			ref={canvasRef}
			aria-hidden='true'
			className='pointer-events-none fixed inset-0 z-0'
		/>
	);
}

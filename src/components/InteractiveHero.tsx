/** @format */

'use client';

import { PROFILE } from '@/data/portfolio';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRightIcon } from './Icons';
import SkillIcon from './SkillIcons';

const WORDMARK = ['D', 'U', 'M', 'M', 'I'] as const;
const DECODE_GLYPHS = '01X/\\#+-*<>';

// Hero description segments for zero-CLS typewriter reveal after DUMMI finishes writing
const DESC_PREFIX = 'Full-stack TypeScript developer building ';
const DESC_APPS = 'web, desktop & mobile apps';
const DESC_COMMA_1 = ', ';
const DESC_APIS = 'APIs & SDKs';
const DESC_COMMA_2 = ', and ';
const DESC_XERNERX = 'Xernerx Studios';
const DESC_PERIOD = '.';

const SEG_PREFIX_START = 0;
const SEG_APPS_START = SEG_PREFIX_START + DESC_PREFIX.length;
const SEG_COMMA_1_START = SEG_APPS_START + DESC_APPS.length;
const SEG_APIS_START = SEG_COMMA_1_START + DESC_COMMA_1.length;
const SEG_COMMA_2_START = SEG_APIS_START + DESC_APIS.length;
const SEG_XERNERX_START = SEG_COMMA_2_START + DESC_COMMA_2.length;
const SEG_PERIOD_START = SEG_XERNERX_START + DESC_XERNERX.length;
const DESC_TOTAL_CHARS = SEG_PERIOD_START + DESC_PERIOD.length;

function TypedSegment({
	text,
	start,
	typedCount,
	caretActive,
	showTrailingCaret = false,
	caretFinishing = false,
}: {
	text: string;
	start: number;
	typedCount: number;
	caretActive: boolean;
	showTrailingCaret?: boolean;
	caretFinishing?: boolean;
}) {
	const shownLen = Math.max(0, Math.min(text.length, typedCount - start));
	const shown = text.slice(0, shownLen);
	const hidden = text.slice(shownLen);
	const caretInside =
		caretActive && typedCount >= start && typedCount < start + text.length;
	const caretAtEnd =
		caretActive && showTrailingCaret && typedCount >= start + text.length;

	return (
		<>
			{shown}
			{caretInside ? <span aria-hidden='true' className='hero-type-caret' /> : null}
			{caretAtEnd ? (
				<span
					aria-hidden='true'
					className={`hero-type-caret ${caretFinishing ? 'hero-type-caret-done' : ''}`}
				/>
			) : null}
			{hidden ? (
				<span aria-hidden='true' className='invisible select-none'>
					{hidden}
				</span>
			) : null}
		</>
	);
}

// Staggered antigravity scroll-exit vectors per letter (used by CSS view-timeline)
const LETTER_DRIFT: ReadonlyArray<{ x: string; y: string; rot: string }> = [
	{ x: '-26px', y: '-68px', rot: '-5deg' },
	{ x: '-11px', y: '-44px', rot: '-2deg' },
	{ x: '0px', y: '-84px', rot: '0deg' },
	{ x: '11px', y: '-48px', rot: '2deg' },
	{ x: '26px', y: '-72px', rot: '5deg' },
];

type PlanetId = 'xernerx-suite' | 'crea-accent' | 'colour';

interface ProjectPlanet {
	id: PlanetId;
	name: string;
	year: string;
	targetId: string;
	orbit: 'outer' | 'inner';
	initialAngle: number;
	reducedAngle: number;
	omega: number; // Continuous prograde angular velocity (rad/s)
	colorLight: string;
	colorDark: string;
	orbCore: string;
	orbEdge: string;
	hasRing?: boolean;
}

// Dummi's 3 real projects continuously revolving around DUMMI (the Sun!)
// Inner planet revolves faster than outer planets (Kepler-inspired); outer pair stays π radians apart
const PROJECT_PLANETS: ReadonlyArray<ProjectPlanet> = [
	{
		id: 'xernerx-suite',
		name: 'Xernerx',
		year: 'Now',
		targetId: 'project-xernerx-suite',
		orbit: 'outer',
		initialAngle: -1.85,
		reducedAngle: -0.68,
		omega: 0.125, // ~50s per graceful revolution
		colorLight: '#7463E8',
		colorDark: '#8B7CF6',
		orbCore: '#C4B5FD',
		orbEdge: '#5B48D9',
		hasRing: true,
	},
	{
		id: 'crea-accent',
		name: 'Crea-Accent',
		year: '2026',
		targetId: 'project-crea-accent',
		orbit: 'inner',
		initialAngle: -3.55,
		reducedAngle: -2.28,
		omega: 0.185, // ~34s per revolution (faster inner orbit)
		colorLight: '#6F8760',
		colorDark: '#A4B795',
		orbCore: '#D6E4CA',
		orbEdge: '#5B704D',
	},
	{
		id: 'colour',
		name: 'Colour',
		year: '2025',
		targetId: 'project-colour',
		orbit: 'outer',
		initialAngle: -1.85 + Math.PI, // Diametrically opposite Xernerx on outer ring
		reducedAngle: 2.52,
		omega: 0.125,
		colorLight: '#159A43',
		colorDark: '#22C55E',
		orbCore: '#86EFAC',
		orbEdge: '#15803D',
	},
];

interface LetterSpring {
	x: number;
	y: number;
	vx: number;
	vy: number;
	rx: number;
	ry: number;
	vrx: number;
	vry: number;
	scale: number;
	vScale: number;
	sx: number;
	sy: number;
	glow: number;
}

function createInitialSprings(): LetterSpring[] {
	return WORDMARK.map(() => ({
		x: 0,
		y: 0,
		vx: 0,
		vy: 0,
		rx: 0,
		ry: 0,
		vrx: 0,
		vry: 0,
		scale: 1,
		vScale: 0,
		sx: 0,
		sy: 5,
		glow: 0,
	}));
}

function getOrbitRadii(stageWidth: number) {
	const clamped = Math.max(280, stageWidth);
	const isMobile = clamped < 640;
	return {
		outerRx: isMobile
			? Math.min(clamped * 0.42, 200)
			: Math.min(clamped * 0.45, 510),
		outerRy: isMobile
			? Math.min(clamped * 0.24, 106)
			: Math.min(clamped * 0.165, 162),
		outerTiltDeg: -10,
		innerRx: isMobile
			? Math.min(clamped * 0.35, 166)
			: Math.min(clamped * 0.37, 415),
		innerRy: isMobile
			? Math.min(clamped * 0.19, 84)
			: Math.min(clamped * 0.132, 128),
		innerTiltDeg: 9,
	};
}

function easeOutCubic(t: number): number {
	const inv = 1 - Math.max(0, Math.min(1, t));
	return 1 - inv * inv * inv;
}

function PlanetGlyph({ id }: { id: PlanetId }) {
	if (id === 'xernerx-suite') {
		return (
			<SkillIcon id='xernerxapi' className='h-4 w-4 text-white drop-shadow-xs' />
		);
	}
	if (id === 'crea-accent') {
		return (
			<svg
				viewBox='0 0 24 24'
				fill='none'
				aria-hidden='true'
				className='h-3.5 w-3.5 text-white drop-shadow-xs'
			>
				<path
					d='M12 3.5L20 12l-8 8.5L4 12l8-8.5z'
					stroke='currentColor'
					strokeWidth='2'
					strokeLinejoin='round'
				/>
				<circle cx='12' cy='12' r='2.3' fill='currentColor' />
			</svg>
		);
	}
	return (
		<svg
			viewBox='0 0 24 24'
			fill='none'
			aria-hidden='true'
			className='h-3.5 w-3.5 text-white drop-shadow-xs'
		>
			<path
				d='M5 14v-4M9.5 17V7M14.5 15.5v-7M19 13.5v-3'
				stroke='currentColor'
				strokeWidth='2.2'
				strokeLinecap='round'
			/>
		</svg>
	);
}

export default function InteractiveHero() {
	const [revealedCount, setRevealedCount] = useState(0);
	const [stageReady, setStageReady] = useState(false);
	const [typedCount, setTypedCount] = useState(0);
	const [caretVisible, setCaretVisible] = useState(false);
	const [orbitPaused, setOrbitPaused] = useState(false);
	const [scrambleChars, setScrambleChars] = useState<string[]>([]);
	const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
	const [hoveredPlanet, setHoveredPlanet] = useState<PlanetId | null>(null);
	const [pulseBurst, setPulseBurst] = useState<{
		idx: number;
		key: number;
	} | null>(null);

	const sectionRef = useRef<HTMLElement>(null);
	const wordmarkStageRef = useRef<HTMLDivElement>(null);
	const auraRef = useRef<HTMLDivElement>(null);
	const outerEllipseRef = useRef<SVGEllipseElement>(null);
	const innerEllipseRef = useRef<SVGEllipseElement>(null);
	const slotRefs = useRef<Array<HTMLSpanElement | null>>([]);
	const letterRefs = useRef<Array<HTMLSpanElement | null>>([]);
	const shadowRefs = useRef<Array<HTMLSpanElement | null>>([]);
	const planetRefs = useRef<Array<HTMLButtonElement | null>>([]);
	const hoveredPlanetRef = useRef<PlanetId | null>(null);
	const stageReadyRef = useRef(false);
	const orbitPausedRef = useRef(false);
	const kickLoopRef = useRef<() => void>(() => {});
	const triggerRippleRef = useRef<(originIdx: number) => void>(() => {});

	// StrictMode-safe Act 1: ONLY write/stamp DUMMI letter-by-letter; Act 2 launches the solar system
	useEffect(() => {
		const reduced = window.matchMedia(
			'(prefers-reduced-motion: reduce)',
		).matches;

		const markStageReady = () => {
			stageReadyRef.current = true;
			setStageReady(true);
			(window as Window & { __dummiHeroReady?: boolean }).__dummiHeroReady =
				true;
			window.dispatchEvent(new Event('dummi:hero-ready'));
			kickLoopRef.current();
		};

		if (reduced) {
			const immediate = window.setTimeout(() => {
				setRevealedCount(WORDMARK.length);
				setScrambleChars([]);
				setTypedCount(DESC_TOTAL_CHARS);
				setCaretVisible(false);
				markStageReady();
			}, 0);
			return () => window.clearTimeout(immediate);
		}

		let step = 0;
		let intervalId: number | null = null;
		let readyTimer: number | null = null;

		const advance = () => {
			step += 1;
			setRevealedCount(step);

			if (step < WORDMARK.length) {
				setScrambleChars(
					WORDMARK.map((_, i) =>
						i === step ? DECODE_GLYPHS[(step * 3) % DECODE_GLYPHS.length] : '',
					),
				);
			} else {
				setScrambleChars([]);
				if (intervalId !== null) window.clearInterval(intervalId);
				readyTimer = window.setTimeout(markStageReady, 140);
			}
		};

		const startTimer = window.setTimeout(() => {
			advance();
			intervalId = window.setInterval(advance, 155);
		}, 90);

		const onEarlyScroll = () => {
			if (window.scrollY > 24 && !stageReadyRef.current) {
				setRevealedCount(WORDMARK.length);
				setScrambleChars([]);
				setTypedCount(DESC_TOTAL_CHARS);
				setCaretVisible(false);
				markStageReady();
			}
		};
		window.addEventListener('scroll', onEarlyScroll, { passive: true });

		return () => {
			window.clearTimeout(startTimer);
			if (intervalId !== null) window.clearInterval(intervalId);
			if (readyTimer !== null) window.clearTimeout(readyTimer);
			window.removeEventListener('scroll', onEarlyScroll);
		};
	}, []);

	// Act 2b: Type out the hero description cleanly right after DUMMI finishes writing
	useEffect(() => {
		if (!stageReady) return;

		const reduced = window.matchMedia(
			'(prefers-reduced-motion: reduce)',
		).matches;
		if (reduced || window.scrollY > 24) {
			const immediate = window.setTimeout(() => {
				setTypedCount(DESC_TOTAL_CHARS);
				setCaretVisible(false);
			}, 0);
			return () => window.clearTimeout(immediate);
		}

		let count = 0;
		let typeInterval: number | null = null;
		let hideCaretTimer: number | null = null;

		const startTimer = window.setTimeout(() => {
			setCaretVisible(true);
			typeInterval = window.setInterval(() => {
				count += 1;
				setTypedCount(count);
				if (count >= DESC_TOTAL_CHARS) {
					if (typeInterval !== null) window.clearInterval(typeInterval);
					hideCaretTimer = window.setTimeout(() => {
						setCaretVisible(false);
					}, 1150);
				}
			}, 22);
		}, 160);

		return () => {
			window.clearTimeout(startTimer);
			if (typeInterval !== null) window.clearInterval(typeInterval);
			if (hideCaretTimer !== null) window.clearTimeout(hideCaretTimer);
		};
	}, [stageReady]);

	// 60fps delta-time solar system engine:
	// - Planets spiral smoothly out in a circular sweep after DUMMI finishes writing
	// - Continuously revolve slowly around DUMMI (the Sun!) with real 3D front/back depth
	// - Smoothly brake to a dead stop under your cursor when hovered (0px jitter!)
	// - Pauses automatically when scrolled offscreen or tab is hidden
	useEffect(() => {
		const section = sectionRef.current;
		const stage = wordmarkStageRef.current;
		if (!section || !stage) return;

		const reduced = window.matchMedia(
			'(prefers-reduced-motion: reduce)',
		).matches;

		const springs = createInitialSprings();
		const pendingTimeouts: number[] = [];

		let sectionRect = section.getBoundingClientRect();
		let stageWidth = stage.clientWidth || window.innerWidth;
		let orbitRadii = getOrbitRadii(stageWidth);

		const planetAngles = PROJECT_PLANETS.map((p) =>
			reduced ? p.reducedAngle : p.initialAngle,
		);
		const planetHoverMix = PROJECT_PLANETS.map(() => 0);

		// Circular spiral-in progress (0 -> 1 over 1.45s after stageReady)
		let entranceT = reduced ? 1 : 0;
		let orbitSpeedMix = 1; // Smoothly eases 1 -> 0 on hover/pause, 0 -> 1 on release
		let solarFlareBoost = 0; // Smooth temporary orbital boost when tapping DUMMI

		let isInView = true;
		let pointerActive = false;
		let pointerClientX = 0;
		let pointerClientY = 0;
		let targetNormX = 0;
		let targetNormY = 0;
		let currentNormX = 0;
		let currentNormY = 0;
		let lastTime = 0;
		let rafId: number | null = null;

		const syncOrbitEllipses = (
			tiltShiftX: number,
			tiltShiftY: number,
			radiusScale: number,
		) => {
			const outerTilt = orbitRadii.outerTiltDeg + tiltShiftX * 2.8;
			const innerTilt = orbitRadii.innerTiltDeg - tiltShiftX * 3.2;
			const outerRx = orbitRadii.outerRx * radiusScale;
			const innerRx = orbitRadii.innerRx * radiusScale;
			const outerRy =
				orbitRadii.outerRy * (1 + tiltShiftY * 0.08) * radiusScale;
			const innerRy =
				orbitRadii.innerRy * (1 - tiltShiftY * 0.08) * radiusScale;

			if (outerEllipseRef.current) {
				outerEllipseRef.current.setAttribute('rx', orbitRadii.outerRx.toFixed(1));
				outerEllipseRef.current.setAttribute(
					'ry',
					(orbitRadii.outerRy * (1 + tiltShiftY * 0.08)).toFixed(1),
				);
				outerEllipseRef.current.setAttribute(
					'transform',
					`rotate(${outerTilt.toFixed(2)})`,
				);
			}
			if (innerEllipseRef.current) {
				innerEllipseRef.current.setAttribute('rx', orbitRadii.innerRx.toFixed(1));
				innerEllipseRef.current.setAttribute(
					'ry',
					(orbitRadii.innerRy * (1 - tiltShiftY * 0.08)).toFixed(1),
				);
				innerEllipseRef.current.setAttribute(
					'transform',
					`rotate(${innerTilt.toFixed(2)})`,
				);
			}

			return { outerTilt, innerTilt, outerRx, innerRx, outerRy, innerRy };
		};

		const placePlanets = (tiltShiftX: number, tiltShiftY: number) => {
			const easedEntrance = easeOutCubic(entranceT);
			// Planets spiral gracefully outward from 0.45x -> 1.0x radius while circling DUMMI
			const radiusScale = 0.45 + 0.55 * easedEntrance;
			const revealAlpha = reduced ? 1 : Math.min(1, entranceT * 1.45);

			const { outerTilt, innerTilt, outerRx, innerRx, outerRy, innerRy } =
				syncOrbitEllipses(tiltShiftX, tiltShiftY, radiusScale);

			for (let i = 0; i < PROJECT_PLANETS.length; i++) {
				const planet = PROJECT_PLANETS[i];
				const el = planetRefs.current[i];
				if (!el) continue;

				const isOuter = planet.orbit === 'outer';
				const rx = isOuter ? outerRx : innerRx;
				const ry = isOuter ? outerRy : innerRy;
				const tiltRad = ((isOuter ? outerTilt : innerTilt) * Math.PI) / 180;

				const theta = planetAngles[i];
				const rawX = Math.cos(theta) * rx;
				const rawY = Math.sin(theta) * ry;
				const cosT = Math.cos(tiltRad);
				const sinT = Math.sin(tiltRad);

				const px = rawX * cosT - rawY * sinT;
				const py = rawX * sinT + rawY * cosT;

				// Real 3D front/back orbital depth: -1 = behind DUMMI, +1 = in front of DUMMI
				const depth = Math.sin(theta);
				const isHovered = hoveredPlanetRef.current === planet.id;
				const hoverMix = planetHoverMix[i];
				const entryScale = 0.65 + 0.35 * easedEntrance;
				const baseScale = 0.84 + (depth + 1) * 0.12; // 0.84 behind -> 1.08 in front
				const depthScale =
					(baseScale + (1.14 - baseScale) * hoverMix) * entryScale;
				const baseOpacity = 0.74 + (depth + 1) * 0.13; // 0.74 behind -> 1.0 in front
				const depthOpacity =
					(baseOpacity + (1 - baseOpacity) * hoverMix) * revealAlpha;

				el.style.transform = `translate3d(calc(-50% + ${px.toFixed(1)}px), calc(-50% + ${py.toFixed(1)}px), 0) scale(${depthScale.toFixed(3)})`;
				el.style.opacity = depthOpacity.toFixed(3);
				el.style.zIndex = isHovered ? '30' : depth >= 0 ? '20' : '5';
			}
		};

		const updateMetrics = () => {
			sectionRect = section.getBoundingClientRect();
			stageWidth = stage.clientWidth || window.innerWidth;
			orbitRadii = getOrbitRadii(stageWidth);
			placePlanets(currentNormX, currentNormY);
		};

		updateMetrics();

		if (reduced) {
			const ro = new ResizeObserver(updateMetrics);
			ro.observe(stage);
			return () => ro.disconnect();
		}

		const ro = new ResizeObserver(updateMetrics);
		ro.observe(section);
		ro.observe(stage);
		window.addEventListener('scroll', updateMetrics, { passive: true });

		const stepPhysics = (now: number) => {
			if (document.hidden || !isInView) {
				rafId = null;
				lastTime = 0;
				return;
			}

			const dt = lastTime === 0 ? 0.016 : Math.min(0.05, (now - lastTime) / 1000);
			lastTime = now;

			let letterEnergy = 0;
			const anyPlanetHovered = hoveredPlanetRef.current !== null;

			// Freeze 3D orbital tilt smoothly while a planet is hovered so it stays locked under the pointer
			if (!anyPlanetHovered) {
				const goalNX = pointerActive ? targetNormX : 0;
				const goalNY = pointerActive ? targetNormY : 0;
				const tiltLerp = 1 - Math.exp(-5.5 * dt);
				currentNormX += (goalNX - currentNormX) * tiltLerp;
				currentNormY += (goalNY - currentNormY) * tiltLerp;
			}

			if (auraRef.current) {
				const ax = (currentNormX * 68).toFixed(1);
				const ay = (currentNormY * 44).toFixed(1);
				auraRef.current.style.transform = `translate3d(${ax}px, ${ay}px, 0)`;
			}

			// Continuous solar-system planet revolution (starts right after DUMMI finishes writing)
			if (stageReadyRef.current) {
				if (entranceT < 1) {
					entranceT = Math.min(1, entranceT + dt / 1.45);
				}

				const speedGoal =
					anyPlanetHovered || orbitPausedRef.current ? 0 : 1;
				orbitSpeedMix += (speedGoal - orbitSpeedMix) * (1 - Math.exp(-12 * dt));

				// Smoothly decay any solar flare speed burst triggered by tapping DUMMI
				solarFlareBoost *= Math.exp(-2.1 * dt);
				if (solarFlareBoost < 0.002) solarFlareBoost = 0;

				// Smooth extra circular sweep during the 1.45s spiral-in that merges seamlessly into steady orbit
				const spiralSweepBoost =
					entranceT < 1 ? (1 - easeOutCubic(entranceT)) * 1.35 : 0;

				for (let i = 0; i < PROJECT_PLANETS.length; i++) {
					const planet = PROJECT_PLANETS[i];
					const isHovered = hoveredPlanetRef.current === planet.id;
					const hoverGoal = isHovered ? 1 : 0;
					planetHoverMix[i] +=
						(hoverGoal - planetHoverMix[i]) * (1 - Math.exp(-14 * dt));

					const angularSpeed =
						(planet.omega + spiralSweepBoost + solarFlareBoost) * orbitSpeedMix;
					planetAngles[i] += angularSpeed * dt;
				}
			}

			placePlanets(currentNormX, currentNormY);

			// Per-letter 3D spring simulation (DUMMI as the glowing gravitational center)
			for (let i = 0; i < WORDMARK.length; i++) {
				const sp = springs[i];
				const slotEl = slotRefs.current[i];
				const letterEl = letterRefs.current[i];
				const shadowEl = shadowRefs.current[i];
				if (!slotEl || !letterEl || !shadowEl) continue;

				let targetX = 0;
				let targetY = 0;
				let targetRx = 0;
				let targetRy = 0;
				let targetScale = 1;
				let targetShadowX = 0;
				let targetShadowY = 6;
				let targetGlow = 0;

				if (pointerActive && !anyPlanetHovered) {
					const r = slotEl.getBoundingClientRect();
					const cx = r.left + r.width * 0.5;
					const cy = r.top + r.height * 0.5;
					const dx = pointerClientX - cx;
					const dy = pointerClientY - cy;
					const radius = Math.max(r.width * 2.5, 220);
					const dist = Math.hypot(dx, dy);

					if (dist < radius) {
						const falloff = 1 - dist / radius;
						const smooth = falloff * falloff * (3 - 2 * falloff);
						const nx = Math.max(-1, Math.min(1, dx / (r.width * 0.85 || 1)));
						const ny = Math.max(-1, Math.min(1, dy / (r.height * 0.7 || 1)));

						targetX = nx * 8 * smooth;
						targetY = -18 * smooth + ny * 4 * smooth;
						targetRx = -ny * 14 * smooth;
						targetRy = nx * 16 * smooth;
						targetScale = 1 + 0.085 * smooth;
						targetShadowX = -nx * 10 * smooth;
						targetShadowY = 7 + 10 * smooth - ny * 4 * smooth;
						targetGlow = smooth;
					}
				}

				sp.vx = (sp.vx + (targetX - sp.x) * 0.16) * 0.76;
				sp.vy = (sp.vy + (targetY - sp.y) * 0.16) * 0.76;
				sp.x += sp.vx;
				sp.y += sp.vy;

				sp.vrx = (sp.vrx + (targetRx - sp.rx) * 0.16) * 0.76;
				sp.vry = (sp.vry + (targetRy - sp.ry) * 0.16) * 0.76;
				sp.rx += sp.vrx;
				sp.ry += sp.vry;

				sp.vScale = (sp.vScale + (targetScale - sp.scale) * 0.18) * 0.74;
				sp.scale += sp.vScale;

				sp.sx += (targetShadowX - sp.sx) * 0.18;
				sp.sy += (targetShadowY - sp.sy) * 0.18;
				sp.glow += (targetGlow - sp.glow) * 0.16;

				const stretchY = Math.max(0.88, Math.min(1.16, 1 - sp.vy * 0.008));
				const squashX = 1 / Math.sqrt(stretchY);
				const sxTotal = sp.scale * squashX;
				const syTotal = sp.scale * stretchY;

				letterEl.style.transform = `translate3d(${sp.x.toFixed(2)}px, ${sp.y.toFixed(2)}px, 0) rotateX(${sp.rx.toFixed(2)}deg) rotateY(${sp.ry.toFixed(2)}deg) scale(${sxTotal.toFixed(4)}, ${syTotal.toFixed(4)})`;

				const shadowLiftX = sp.x * 0.45 + sp.sx;
				const shadowLiftY = sp.y * 0.35 + sp.sy;
				shadowEl.style.transform = `translate3d(${shadowLiftX.toFixed(2)}px, ${shadowLiftY.toFixed(2)}px, 0) scale(${(sp.scale * 0.995).toFixed(4)})`;
				shadowEl.style.opacity = (0.24 + sp.glow * 0.56).toFixed(3);

				letterEnergy +=
					Math.abs(sp.vx) +
					Math.abs(sp.vy) +
					Math.abs(targetX - sp.x) +
					Math.abs(targetY - sp.y) +
					Math.abs(sp.vScale) * 20;
			}

			const orbitNeedsFrames =
				stageReadyRef.current &&
				(!orbitPausedRef.current ||
					entranceT < 1 ||
					orbitSpeedMix > 0.004 ||
					planetHoverMix.some((m, idx) => {
						const goal = hoveredPlanetRef.current === PROJECT_PLANETS[idx].id ? 1 : 0;
						return Math.abs(goal - m) > 0.005;
					}));

			if (orbitNeedsFrames || pointerActive || letterEnergy > 0.06) {
				rafId = window.requestAnimationFrame(stepPhysics);
			} else {
				rafId = null;
				lastTime = 0;
			}
		};

		const kickLoop = () => {
			if (rafId === null && !document.hidden && isInView) {
				lastTime = 0;
				rafId = window.requestAnimationFrame(stepPhysics);
			}
		};
		kickLoopRef.current = kickLoop;

		if (stageReadyRef.current) {
			kickLoop();
		}

		triggerRippleRef.current = (originIdx: number) => {
			// Solar flare boost: gently speeds up all 3 orbiting planets in their circular track
			if (!orbitPausedRef.current) {
				solarFlareBoost = Math.min(1.85, solarFlareBoost + 0.95);
			}

			WORDMARK.forEach((_, idx) => {
				const dist = Math.abs(idx - originIdx);
				const tId = window.setTimeout(() => {
					const sp = springs[idx];
					const decay = Math.pow(0.76, dist);
					sp.vy -= 14.5 * decay;
					sp.vScale += 0.06 * decay;
					sp.vrx += 6.5 * decay;
					sp.vry += (idx === originIdx ? 0 : idx < originIdx ? -8 : 8) * decay;
					sp.glow = Math.max(sp.glow, 0.95 * decay);
					kickLoop();
				}, dist * 52);
				pendingTimeouts.push(tId);
			});
			kickLoop();
		};

		const onPointerMove = (e: PointerEvent) => {
			if (e.pointerType === 'touch') return;
			pointerActive = true;
			pointerClientX = e.clientX;
			pointerClientY = e.clientY;
			if (sectionRect.width > 0 && sectionRect.height > 0) {
				targetNormX = Math.max(
					-1,
					Math.min(
						1,
						((e.clientX - sectionRect.left) / sectionRect.width) * 2 - 1,
					),
				);
				targetNormY = Math.max(
					-1,
					Math.min(
						1,
						((e.clientY - sectionRect.top) / sectionRect.height) * 2 - 1,
					),
				);
			}
			kickLoop();
		};

		const onPointerLeave = () => {
			pointerActive = false;
			hoveredPlanetRef.current = null;
			setHoveredIdx(null);
			setHoveredPlanet(null);
			kickLoop();
		};

		const onVisibilityChange = () => {
			if (!document.hidden && isInView) kickLoop();
		};

		const io = new IntersectionObserver(
			(entries) => {
				const visible = entries[0]?.isIntersecting ?? true;
				isInView = visible;
				if (visible) kickLoop();
			},
			{ threshold: 0.02 },
		);
		io.observe(section);

		section.addEventListener('pointermove', onPointerMove, { passive: true });
		section.addEventListener('pointerleave', onPointerLeave);
		document.addEventListener('visibilitychange', onVisibilityChange);

		return () => {
			if (rafId !== null) window.cancelAnimationFrame(rafId);
			for (const id of pendingTimeouts) window.clearTimeout(id);
			io.disconnect();
			ro.disconnect();
			window.removeEventListener('scroll', updateMetrics);
			section.removeEventListener('pointermove', onPointerMove);
			section.removeEventListener('pointerleave', onPointerLeave);
			document.removeEventListener('visibilitychange', onVisibilityChange);
		};
	}, []);

	const introDone = revealedCount >= WORDMARK.length;

	const handleLetterTap = (idx: number) => {
		setPulseBurst((prev) => ({ idx, key: (prev?.key ?? 0) + 1 }));
		triggerRippleRef.current(idx);
	};

	const toggleOrbitPause = () => {
		const next = !orbitPaused;
		orbitPausedRef.current = next;
		setOrbitPaused(next);
		kickLoopRef.current();
	};

	const scrollToProject = (targetId: string) => {
		const el = document.getElementById(targetId);
		if (!el) return;
		const reduced = window.matchMedia(
			'(prefers-reduced-motion: reduce)',
		).matches;
		el.scrollIntoView({
			behavior: reduced ? 'auto' : 'smooth',
			block: 'start',
		});
	};

	return (
		<section
			ref={sectionRef}
			data-section
			data-section-label='Top'
			className='hero-stage relative flex min-h-dvh flex-col justify-center border-b border-border px-5 pt-6 pb-28 sm:px-10 sm:pt-8 md:pb-24'
		>
			{/* Discreet keyboard-accessible orbit pause/play control (WCAG 2.2.2) */}
			<button
				type='button'
				onClick={toggleOrbitPause}
				aria-label={orbitPaused ? 'Play planet orbits' : 'Pause planet orbits'}
				title={orbitPaused ? 'Play orbit' : 'Pause orbit'}
				className={`absolute top-5 right-5 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border/70 bg-surface/55 text-subtle backdrop-blur-md transition-all duration-500 after:absolute after:-inset-1.5 after:content-[''] hover:border-border-strong hover:text-foreground sm:top-6 sm:right-6 ${
					stageReady
						? 'pointer-events-auto opacity-70 hover:opacity-100'
						: 'pointer-events-none opacity-0'
				}`}
			>
				{orbitPaused ? (
					<svg
						viewBox='0 0 16 16'
						fill='currentColor'
						aria-hidden='true'
						className='h-3 w-3 translate-x-[0.5px]'
					>
						<path d='M4.5 3.25a.75.75 0 0 1 1.13-.65l7.25 4.25a.75.75 0 0 1 0 1.3l-7.25 4.25A.75.75 0 0 1 4.5 11.75v-8.5z' />
					</svg>
				) : (
					<svg
						viewBox='0 0 16 16'
						fill='currentColor'
						aria-hidden='true'
						className='h-3 w-3'
					>
						<rect x='4' y='3' width='2.6' height='10' rx='1' />
						<rect x='9.4' y='3' width='2.6' height='10' rx='1' />
					</svg>
				)}
			</button>

			{/* Pointer-reactive studio radial aura — blooms in after DUMMI finishes writing */}
			<div
				ref={auraRef}
				aria-hidden='true'
				className={`pointer-events-none absolute top-1/2 left-1/2 h-[540px] w-[860px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[130px] transition-opacity duration-1000 ease-out will-change-transform ${
					stageReady ? 'opacity-40' : 'opacity-0'
				}`}
				style={{
					background:
						'radial-gradient(circle, rgba(242,44,70,0.34) 0%, rgba(242,44,70,0.08) 46%, transparent 74%)',
				}}
			/>

			{/* Centerpiece: DUMMI (The Sun) + Continuously Orbiting Project Planets */}
			<div className='relative z-10 mx-auto my-auto flex w-full max-w-6xl flex-col items-center py-12 sm:py-16'>
				{/* Wordmark + Orbital Tracks anchored on the exact same center */}
				<div
					ref={wordmarkStageRef}
					className='relative flex w-full items-center justify-center py-20 sm:py-24'
				>
					{/* Tilted elliptical orbit paths — fade & expand smoothly after DUMMI finishes writing */}
					<svg
						aria-hidden='true'
						viewBox='-600 -240 1200 480'
						className={`hero-parallax-orbit pointer-events-none absolute top-1/2 left-1/2 z-[2] h-[480px] w-[1200px] -translate-x-1/2 -translate-y-1/2 overflow-visible transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
							stageReady ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
						}`}
					>
						<ellipse
							ref={outerEllipseRef}
							cx='0'
							cy='0'
							rx='480'
							ry='155'
							transform='rotate(-10)'
							fill='none'
							stroke='currentColor'
							strokeWidth='1'
							className='text-border-strong/75'
						/>
						<ellipse
							ref={innerEllipseRef}
							cx='0'
							cy='0'
							rx='390'
							ry='122'
							transform='rotate(9)'
							fill='none'
							stroke='currentColor'
							strokeWidth='1'
							strokeDasharray='5 6'
							className='text-accent/38'
						/>
					</svg>

					{/* Orbiting Project Planets (click/tap any planet to scroll to that project) */}
					{PROJECT_PLANETS.map((planet, idx) => {
						const isHovered = hoveredPlanet === planet.id;
						const brandColor = `light-dark(${planet.colorLight}, ${planet.colorDark})`;

						return (
							<button
								key={planet.id}
								ref={(el) => {
									planetRefs.current[idx] = el;
								}}
								type='button'
								onClick={() => scrollToProject(planet.targetId)}
								onPointerEnter={(e) => {
									if (e.pointerType !== 'touch') {
										hoveredPlanetRef.current = planet.id;
										setHoveredPlanet(planet.id);
										kickLoopRef.current();
									}
								}}
								onPointerLeave={(e) => {
									if (e.pointerType !== 'touch') {
										hoveredPlanetRef.current = null;
										setHoveredPlanet(null);
										kickLoopRef.current();
									}
								}}
								onFocus={() => {
									hoveredPlanetRef.current = planet.id;
									setHoveredPlanet(planet.id);
									kickLoopRef.current();
								}}
								onBlur={() => {
									hoveredPlanetRef.current = null;
									setHoveredPlanet(null);
									kickLoopRef.current();
								}}
								aria-label={`Jump to ${planet.name} project (${planet.year})`}
								style={
									{
										'--planet': brandColor,
									} as React.CSSProperties
								}
								className={`group/planet absolute top-1/2 left-1/2 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full p-1 opacity-0 transition-[filter] duration-200 will-change-transform focus-visible:outline-offset-4 ${
									stageReady
										? 'pointer-events-auto cursor-pointer'
										: 'pointer-events-none'
								}`}
							>
								{/* Soft brand atmospheric glow behind the planet */}
								<span
									aria-hidden='true'
									style={{ backgroundColor: 'var(--planet)' }}
									className={`pointer-events-none absolute h-11 w-11 rounded-full blur-xl transition-opacity duration-300 ${
										isHovered ? 'opacity-65' : 'opacity-30'
									}`}
								/>

								{/* Saturn-style tilted planetary ring for flagship Xernerx */}
								{planet.hasRing ? (
									<span
										aria-hidden='true'
										style={{ borderColor: 'var(--planet)' }}
										className='pointer-events-none absolute h-5 w-14 -rotate-18 rounded-full border border-dashed opacity-70 transition-transform duration-300 group-hover/planet:scale-110'
									/>
								) : null}

								{/* 3D shaded planet sphere */}
								<span
									aria-hidden='true'
									style={{
										background: `radial-gradient(circle at 30% 28%, ${planet.orbCore} 0%, ${planet.colorDark} 54%, ${planet.orbEdge} 100%)`,
										boxShadow: `0 6px 20px color-mix(in srgb, var(--planet) 45%, transparent), inset 0 1px 2px rgba(255,255,255,0.45)`,
									}}
									className='relative flex h-9 w-9 items-center justify-center rounded-full border border-white/25 sm:h-10 sm:w-10'
								>
									<PlanetGlyph id={planet.id} />
								</span>

								{/* Centered micro pill tag directly beneath the orb (stays symmetrical across all 360°) */}
								<span
									className={`pointer-events-none absolute top-full left-1/2 mt-1.5 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border bg-surface/90 px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap shadow-sm backdrop-blur-md transition-all duration-200 ${
										isHovered
											? 'border-[var(--planet)] text-foreground shadow-md'
											: 'border-border-strong/80 text-muted'
									}`}
								>
									<span className='font-semibold text-foreground'>
										{planet.name}
									</span>
									<span
										className={`text-[10px] tabular-nums transition-opacity duration-200 ${
											isHovered ? 'opacity-90' : 'hidden sm:inline opacity-60'
										}`}
										style={{ color: isHovered ? 'var(--planet)' : undefined }}
									>
										{planet.year}
									</span>
								</span>
							</button>
						);
					})}

					{/* Zero-CLS kinetic sculptural wordmark — click/tap any letter for elastic ripple + solar flare boost */}
					<h1
						aria-label={PROFILE.name}
						className='group/wordmark relative z-10 flex cursor-pointer select-none items-baseline justify-center font-display text-[clamp(4.25rem,19vw,16.5rem)] leading-[0.86] font-bold tracking-[-0.04em]'
						style={{ perspective: '1100px' }}
					>
						<span className='sr-only'>{PROFILE.name}</span>
						{WORDMARK.map((char, idx) => {
							const isVisible = idx < revealedCount;
							const isJustArrived = idx === revealedCount - 1 && !introDone;
							const isHovered = hoveredIdx === idx;
							const isBurstOrigin = pulseBurst?.idx === idx;
							const drift = LETTER_DRIFT[idx];

							return (
								<span
									key={idx}
									ref={(el) => {
										slotRefs.current[idx] = el;
									}}
									aria-hidden='true'
									onPointerEnter={(e) => {
										if (e.pointerType !== 'touch') setHoveredIdx(idx);
									}}
									onPointerLeave={(e) => {
										if (e.pointerType !== 'touch') setHoveredIdx(null);
									}}
									onClick={() => handleLetterTap(idx)}
									style={
										{
											'--drift-x': drift.x,
											'--drift-y': drift.y,
											'--drift-rot': drift.rot,
										} as React.CSSProperties
									}
									className='hero-parallax-letter relative inline-flex items-center justify-center px-[0.016em]'
								>
									{/* Expanding crimson shockwave ring on click/tap */}
									{isBurstOrigin && pulseBurst ? (
										<span
											key={pulseBurst.key}
											aria-hidden='true'
											className='hero-shockwave pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[0.95em] w-[0.95em] rounded-full border-2 border-accent'
										/>
									) : null}

									{/* Intro stamp wrapper (kept separate from spring transform) */}
									<span
										className={`relative inline-block ${isVisible ? 'glyph-enter' : ''}`}
									>
										{/* Layered 3D crimson depth extrusion shadow */}
										<span
											ref={(el) => {
												shadowRefs.current[idx] = el;
											}}
											aria-hidden='true'
											className={`hero-letter-shadow pointer-events-none absolute inset-0 -z-10 select-none text-accent will-change-transform ${
												isVisible ? 'opacity-25' : 'opacity-0'
											}`}
										>
											{isVisible ? char : ''}
										</span>

										{/* Primary sculpted letter driven by spring physics */}
										<span
											ref={(el) => {
												letterRefs.current[idx] = el;
											}}
											className={`inline-block transition-colors duration-200 will-change-transform ${
												isVisible
													? isJustArrived || isHovered
														? 'text-accent'
														: 'text-foreground'
													: scrambleChars[idx]
														? 'text-accent/55'
														: 'opacity-0'
											}`}
										>
											{isVisible ? char : scrambleChars[idx] || char}
										</span>
									</span>
								</span>
							);
						})}
					</h1>
				</div>

				{/* Pill-free kinetic editorial manifesto — types out cleanly after DUMMI finishes writing */}
				<div
					className={`hero-parallax-intro mt-12 flex w-full max-w-2xl flex-col items-center text-center transition-opacity duration-500 sm:mt-10 ${
						stageReady
							? 'pointer-events-auto opacity-100'
							: 'pointer-events-none opacity-0'
					}`}
				>
					{/* Pure typographic statement with zero-CLS typewriter reveal, ink underlines & :has() spotlight */}
					<p className='hero-manifesto max-w-2xl text-balance text-lg leading-relaxed text-muted sm:text-xl md:text-[1.35rem]'>
						<span className='manifesto-prose'>
							<TypedSegment
								text={DESC_PREFIX}
								start={SEG_PREFIX_START}
								typedCount={typedCount}
								caretActive={caretVisible}
							/>
						</span>
						<button
							type='button'
							onClick={() => scrollToProject('projects')}
							aria-label='web, desktop & mobile apps — jump to projects'
							data-pending={
								typedCount < SEG_APPS_START + DESC_APPS.length
									? ''
									: undefined
							}
							style={{ '--link-ink': 'var(--accent)' } as React.CSSProperties}
							className='manifesto-link cursor-pointer font-semibold text-foreground'
						>
							<TypedSegment
								text={DESC_APPS}
								start={SEG_APPS_START}
								typedCount={typedCount}
								caretActive={caretVisible}
							/>
						</button>
						<span className='manifesto-prose'>
							<TypedSegment
								text={DESC_COMMA_1}
								start={SEG_COMMA_1_START}
								typedCount={typedCount}
								caretActive={caretVisible}
							/>
						</span>
						<button
							type='button'
							onClick={() => scrollToProject('skills')}
							aria-label='APIs & SDKs — jump to skills'
							data-pending={
								typedCount < SEG_APIS_START + DESC_APIS.length
									? ''
									: undefined
							}
							style={{ '--link-ink': 'var(--accent)' } as React.CSSProperties}
							className='manifesto-link cursor-pointer font-semibold whitespace-nowrap text-foreground'
						>
							<TypedSegment
								text={DESC_APIS}
								start={SEG_APIS_START}
								typedCount={typedCount}
								caretActive={caretVisible}
							/>
						</button>
						<span className='manifesto-prose'>
							<TypedSegment
								text={DESC_COMMA_2}
								start={SEG_COMMA_2_START}
								typedCount={typedCount}
								caretActive={caretVisible}
							/>
						</span>
						<a
							href={PROFILE.links.xernerx}
							target='_blank'
							rel='noreferrer'
							aria-label='Xernerx Studios (opens xernerx.com)'
							data-pending={
								typedCount < SEG_XERNERX_START + DESC_XERNERX.length
									? ''
									: undefined
							}
							style={
								{
									'--link-ink': 'light-dark(#7463E8, #8B7CF6)',
								} as React.CSSProperties
							}
							className='manifesto-link group/xrx inline-flex items-baseline gap-1.5 font-semibold whitespace-nowrap text-foreground'
						>
							<SkillIcon
								id='xernerxapi'
								className={`h-4 w-4 self-center text-[#8B7CF6] transition-all duration-300 group-hover/xrx:scale-115 ${
									typedCount >= SEG_XERNERX_START
										? 'scale-100 opacity-100'
										: 'scale-75 opacity-0'
								}`}
							/>
							<span>
								<TypedSegment
									text={DESC_XERNERX}
									start={SEG_XERNERX_START}
									typedCount={typedCount}
									caretActive={caretVisible}
								/>
							</span>
							<ArrowUpRightIcon
								className={`h-3.5 w-3.5 self-center text-subtle transition-all duration-300 group-hover/xrx:translate-x-0.5 group-hover/xrx:-translate-y-0.5 group-hover/xrx:text-[#8B7CF6] ${
									typedCount >= SEG_XERNERX_START + DESC_XERNERX.length
										? 'translate-x-0 opacity-100'
										: '-translate-x-1 opacity-0'
								}`}
							/>
						</a>
						<span className='manifesto-prose'>
							<TypedSegment
								text={DESC_PERIOD}
								start={SEG_PERIOD_START}
								typedCount={typedCount}
								caretActive={caretVisible}
								showTrailingCaret
								caretFinishing={typedCount >= DESC_TOTAL_CHARS}
							/>
						</span>
					</p>
				</div>
			</div>
		</section>
	);
}

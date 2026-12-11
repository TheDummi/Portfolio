/** @format */

'use client';

import { SKILLS, type SkillCategory, type SkillItem } from '@/data/portfolio';
import { useRef, useState } from 'react';
import SkillIcon from './SkillIcons';

type FilterValue = 'all' | SkillCategory;

const FILTERS: { id: FilterValue; label: string }[] = [
	{ id: 'all', label: 'All' },
	{ id: 'languages', label: 'Languages' },
	{ id: 'frameworks', label: 'Frameworks' },
	{ id: 'backend', label: 'Backend & APIs' },
	{ id: 'tools', label: 'Tools' },
];

// Ordered for both mobile (6 — 5 — 6 — 5 — 4) and desktop (9 — 8 — 9) valley-nested honeycombs
const HONEYCOMB_ORDER: SkillItem['id'][] = [
	'javascript',
	'typescript',
	'html',
	'css',
	'json',
	'markdown',
	'tailwind',
	'git',
	'vercel',
	'nextjs',
	'react',
	'reactnative',
	'electron',
	'nodejs',
	'mongodb',
	'sqlite',
	'rest',
	'discord',
	'google',
	'spotify',
	'm365',
	'xernerxapi',
	'xernerxsdk',
	'pnpm',
	'npm',
	'sdks',
];

const SKILL_BY_ID = new Map<SkillItem['id'], SkillItem>(
	SKILLS.map((s) => [s.id, s]),
);

export default function SkillsSection() {
	const [filter, setFilter] = useState<FilterValue>('all');
	const [activeId, setActiveId] = useState<SkillItem['id'] | null>(null);
	const [nudges, setNudges] = useState<
		Record<string, { x: number; y: number; scale: number }>
	>({});
	const bubbleRefs = useRef<Record<string, HTMLButtonElement | null>>({});

	const activeSkill = activeId ? (SKILL_BY_ID.get(activeId) ?? null) : null;

	const handleActivate = (skillId: SkillItem['id']) => {
		setActiveId(skillId);

		if (
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
		) {
			return;
		}

		const sourceEl = bubbleRefs.current[skillId];
		if (!sourceEl) return;
		const sr = sourceEl.getBoundingClientRect();
		const sx = sr.left + sr.width * 0.5;
		const sy = sr.top + sr.height * 0.5;
		const radius = sr.width * 2.45;

		const next: Record<string, { x: number; y: number; scale: number }> = {};
		for (const item of SKILLS) {
			if (item.id === skillId) continue;
			const el = bubbleRefs.current[item.id];
			if (!el) continue;
			const r = el.getBoundingClientRect();
			const dx = r.left + r.width * 0.5 - sx;
			const dy = r.top + r.height * 0.5 - sy;
			const dist = Math.hypot(dx, dy);
			if (dist > 1 && dist < radius) {
				const falloff = 1 - dist / radius;
				const eased = falloff * falloff;
				const push = eased * 18 + falloff * 5;
				next[item.id] = {
					x: Number(((dx / dist) * push).toFixed(1)),
					y: Number(((dy / dist) * push).toFixed(1)),
					scale: Number((1 - eased * 0.04).toFixed(3)),
				};
			}
		}
		setNudges(next);
	};

	const handleDeactivate = () => {
		setActiveId(null);
		setNudges({});
	};

	return (
		<section
			id='skills'
			data-section
			data-section-label='Skills'
			className='scroll-reveal mx-auto w-full max-w-6xl scroll-mt-10 border-t border-border px-5 py-24 sm:px-10 sm:py-32'
		>
			<div className='mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end'>
				<h2 className='font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl'>
					Skills
				</h2>

				{/* Category filter pills */}
				<div
					role='group'
					aria-label='Filter skills by category'
					className='flex flex-wrap items-center gap-1.5'
				>
					{FILTERS.map((f) => {
						const selected = filter === f.id;
						return (
							<button
								key={f.id}
								type='button'
								aria-pressed={selected}
								onClick={() => setFilter(f.id)}
								className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 ${
									selected
										? 'border-accent bg-accent text-on-accent'
										: 'border-border bg-surface/75 text-muted hover:border-border-strong hover:text-foreground'
								}`}
							>
								{f.label}
							</button>
						);
					})}
				</div>
			</div>

			{/* Container-driven honeycomb bubble wall (6-5-6-5-4 on mobile, 9-8-9 on desktop) */}
			<div
				onPointerLeave={(e) => {
					if (e.pointerType !== 'touch') handleDeactivate();
				}}
				className='skills-wall-container relative flex w-full justify-center py-6 sm:py-10'
			>
				<div className='skills-honeycomb'>
					{HONEYCOMB_ORDER.map((id, index) => {
						const skill = SKILL_BY_ID.get(id);
						if (!skill) return null;

						const isHighlighted = activeId === skill.id;
						const matchesFilter =
							filter === 'all' || skill.category === filter;
						const dimmed = !matchesFilter && !isHighlighted;
						const isLit =
							isHighlighted || (filter !== 'all' && matchesFilter);
						const nudge = nudges[skill.id];
						const brandColor = `light-dark(${skill.colorLight}, ${skill.colorDark})`;
						// Negative phase delay creates an immediate diagonal wave crest across the water wall
						const waveDelay = `-${((index % 9) * 0.28 + Math.floor(index / 9) * 0.55).toFixed(2)}s`;

						let transform: string | undefined;
						if (isHighlighted) {
							transform = 'translate3d(0, -4px, 0) scale(1.22)';
						} else if (nudge) {
							transform = `translate3d(${nudge.x}px, ${nudge.y}px, 0) scale(${nudge.scale})`;
						} else if (dimmed) {
							transform = 'scale(0.88)';
						}

						return (
							<span
								key={skill.id}
								style={{ '--wave-delay': waveDelay } as React.CSSProperties}
								className={`skill-cell inline-flex items-center justify-center will-change-transform ${
									activeId === null
										? 'bubble-wave'
										: 'bubble-wave bubble-wave-paused'
								} ${isHighlighted ? 'z-30' : 'z-10'}`}
							>
								<button
									ref={(el) => {
										bubbleRefs.current[skill.id] = el;
									}}
									type='button'
									onPointerEnter={(e) => {
										if (e.pointerType !== 'touch') handleActivate(skill.id);
									}}
									onFocus={() => handleActivate(skill.id)}
									onBlur={handleDeactivate}
									onClick={() => {
										if (activeId === skill.id) {
											handleDeactivate();
										} else {
											handleActivate(skill.id);
										}
									}}
									aria-label={`${skill.name}: ${skill.note}`}
									style={
										{
											'--brand': brandColor,
											transform,
											borderColor: isLit
												? 'color-mix(in srgb, var(--brand) 60%, transparent)'
												: undefined,
										} as React.CSSProperties
									}
									className={`skill-bubble group/bubble relative flex cursor-pointer items-center justify-center rounded-full border border-border-strong bg-surface/88 backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
										isHighlighted ? 'shadow-xl' : ''
									} ${dimmed ? 'opacity-20' : 'opacity-100'}`}
								>
									{/* Soft brand aura bloom on hover/filter */}
									<span
										aria-hidden='true'
										style={{ backgroundColor: 'var(--brand)' }}
										className={`pointer-events-none absolute -inset-2.5 -z-10 rounded-full blur-xl transition-opacity duration-300 ${
											isHighlighted
												? 'opacity-40'
												: isLit
													? 'opacity-18'
													: 'opacity-0'
										}`}
									/>

									{/* Subtle glass rim highlight */}
									<span
										aria-hidden='true'
										className='pointer-events-none absolute inset-0 rounded-full bg-gradient-to-b from-white/18 to-transparent opacity-60'
									/>

									<SkillIcon
										id={skill.id}
										style={{
											color: isLit ? 'var(--brand)' : undefined,
										}}
										className={`skill-bubble-icon relative z-10 transition-colors duration-200 ${
											isLit ? '' : 'text-muted'
										}`}
									/>
								</button>
							</span>
						);
					})}
				</div>
			</div>

			{/* Live detail readout — only rendered while a bubble is hovered/tapped (fixed height prevents layout shift) */}
			<div className='mt-6 flex min-h-10 items-center justify-center'>
				{activeSkill ? (
					<div className='inline-flex max-w-full flex-col items-center justify-center gap-1 rounded-2xl border border-border bg-surface/85 px-4 py-2 text-center text-xs shadow-sm backdrop-blur-md sm:flex-row sm:gap-2.5 sm:rounded-full sm:py-1.5'>
						<span className='inline-flex items-center gap-2'>
							<span
								className='h-2 w-2 shrink-0 rounded-full'
								style={{
									backgroundColor: `light-dark(${activeSkill.colorLight}, ${activeSkill.colorDark})`,
								}}
							/>
							<span className='font-semibold text-foreground'>
								{activeSkill.name}
							</span>
						</span>
						<span aria-hidden='true' className='hidden text-subtle sm:inline'>
							·
						</span>
						<span className='text-muted'>{activeSkill.note}</span>
					</div>
				) : null}
			</div>
		</section>
	);
}

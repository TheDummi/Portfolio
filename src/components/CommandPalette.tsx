/** @format */

'use client';

import { PROFILE } from '@/data/portfolio';
import {
	ArrowUpRightIcon,
	HomeIcon,
	LayersIcon,
	MailIcon,
	MonitorIcon,
	MoonIcon,
	SparklesIcon,
	SunIcon,
} from './Icons';

export type ThemePref = 'system' | 'light' | 'dark';

export interface CommandAction {
	id: string;
	group: 'On This Page' | 'Links' | 'Theme' | 'Quick Action';
	label: string;
	subtitle: string;
	keywords: string;
	href?: string;
	external?: boolean;
	action?:
		| 'scroll-top'
		| 'copy-email'
		| 'theme-system'
		| 'theme-light'
		| 'theme-dark';
}

const HOME_PAGE_ACTIONS: CommandAction[] = [
	{
		id: 'top',
		group: 'On This Page',
		label: 'Top · DUMMI',
		subtitle: 'Jump back to the top of the page',
		keywords: 'top hero start dummi home',
		action: 'scroll-top',
	},
	{
		id: 'projects-section',
		group: 'On This Page',
		label: 'Projects',
		subtitle: 'Xernerx spotlight, Crea-Accent & Colour',
		keywords: 'projects work xernerx crea accent colour spotlight timeline',
		href: '#projects',
	},
	{
		id: 'skills-section',
		group: 'On This Page',
		label: 'Skills',
		subtitle: 'Interactive icon bubble wall',
		keywords:
			'skills stack bubbles typescript nextjs react tailwind nodejs mongodb sqlite html css json markdown pnpm npm',
		href: '#skills',
	},
	{
		id: 'contact-section',
		group: 'On This Page',
		label: 'Contact',
		subtitle: `Say hello · ${PROFILE.email} & Belgium local time`,
		keywords: 'contact footer email mail belgium clock say hello',
		href: '#contact',
	},
	{
		id: 'xernerx-web',
		group: 'Links',
		label: 'Explore Xernerx (xernerx.com)',
		subtitle: 'Featured studio platform & ecosystem',
		keywords: 'xernerx studio website suite spotlight',
		href: 'https://www.xernerx.com',
		external: true,
	},
	{
		id: 'crea-accent-web',
		group: 'Links',
		label: 'Crea-Accent Studio (crea-accent.app)',
		subtitle: 'Engineering workspace, CRM & companion apps',
		keywords: 'crea accent studio crm workspace arei canbus desktop mobile',
		href: 'https://crea-accent.app',
		external: true,
	},
	{
		id: 'colour-web',
		group: 'Links',
		label: 'Colour (colour.dummi.me)',
		subtitle: 'Website crafted for the Belgian band Colour',
		keywords: 'colour band belgium website spotify mongodb',
		href: 'https://colour.dummi.me',
		external: true,
	},
	{
		id: 'xernerx-docs',
		group: 'Links',
		label: 'Xernerx Docs (docs.xernerx.com)',
		subtitle: 'Documentation & TypeScript SDKs',
		keywords: 'docs documentation framework sdk',
		href: PROFILE.links.xernerxDocs,
		external: true,
	},
	{
		id: 'xernerx-portal',
		group: 'Links',
		label: 'Xernerx Portal (portal.xernerx.com)',
		subtitle: 'Developer portal & organization tools',
		keywords: 'portal developer dashboard',
		href: PROFILE.links.xernerxPortal,
		external: true,
	},
	{
		id: 'copy-mail',
		group: 'Quick Action',
		label: `Copy ${PROFILE.email}`,
		subtitle: 'Copy direct contact email to clipboard',
		keywords: 'email mail contact hire copy dummi@dummi.me',
		action: 'copy-email',
	},
];

const GENERIC_PAGE_ACTIONS: CommandAction[] = [
	{
		id: 'top',
		group: 'On This Page',
		label: 'Back to Top',
		subtitle: 'Scroll smoothly to the top of this page',
		keywords: 'top start scroll up',
		action: 'scroll-top',
	},
	{
		id: 'contact-section',
		group: 'On This Page',
		label: 'Contact',
		subtitle: `Say hello · ${PROFILE.email}`,
		keywords: 'contact footer email mail belgium',
		href: '#contact',
	},
	{
		id: 'copy-mail',
		group: 'Quick Action',
		label: `Copy ${PROFILE.email}`,
		subtitle: 'Copy direct contact email to clipboard',
		keywords: 'email mail contact copy dummi@dummi.me',
		action: 'copy-email',
	},
];

export function readStoredTheme(): ThemePref {
	try {
		const v = window.localStorage.getItem('color-scheme');
		if (v === 'light' || v === 'dark') return v;
	} catch {
		// Ignore blocked storage
	}
	return 'system';
}

export function applyThemePreference(pref: ThemePref) {
	const meta = document.querySelector<HTMLMetaElement>(
		'meta[name="color-scheme"]',
	);
	if (meta) {
		meta.content = pref === 'system' ? 'light dark' : pref;
	}
	try {
		if (pref === 'system') {
			window.localStorage.removeItem('color-scheme');
		} else {
			window.localStorage.setItem('color-scheme', pref);
		}
	} catch {
		// Still applied in-page even if storage is unavailable
	}
}

export function buildCommandActions(
	pathname: string,
	themePref: ThemePref,
	systemScheme: 'light' | 'dark',
): CommandAction[] {
	const themeActions: CommandAction[] = [
		{
			id: 'theme-system',
			group: 'Theme',
			label: `Theme: System (Currently ${systemScheme})`,
			subtitle:
				themePref === 'system'
					? 'Active — following your OS appearance'
					: 'Follow your system light/dark preference',
			keywords: 'theme system auto os appearance color scheme light dark',
			action: 'theme-system',
		},
		{
			id: 'theme-light',
			group: 'Theme',
			label: 'Theme: Light',
			subtitle:
				themePref === 'light'
					? 'Active — pinned to light mode'
					: 'Switch to warm gallery paper light mode',
			keywords: 'theme light mode bright day appearance',
			action: 'theme-light',
		},
		{
			id: 'theme-dark',
			group: 'Theme',
			label: 'Theme: Dark',
			subtitle:
				themePref === 'dark'
					? 'Active — pinned to dark mode'
					: 'Switch to obsidian dark mode',
			keywords: 'theme dark mode night appearance',
			action: 'theme-dark',
		},
	];

	const pageActions =
		pathname === '/' ? HOME_PAGE_ACTIONS : GENERIC_PAGE_ACTIONS;
	return [...pageActions, ...themeActions];
}

interface CommandResultsTrayProps {
	open: boolean;
	query: string;
	results: CommandAction[];
	activeIndex: number;
	statusMsg: string;
	listboxId: string;
	onHoverIndex: (index: number) => void;
	onSelect: (item: CommandAction) => void;
}

export function CommandResultsTray({
	open,
	query,
	results,
	activeIndex,
	statusMsg,
	listboxId,
	onHoverIndex,
	onSelect,
}: CommandResultsTrayProps) {
	return (
		<div
			role='region'
			aria-label='Command palette results'
			aria-hidden={!open}
			className={`absolute right-0 bottom-full left-0 mb-3 origin-bottom overflow-hidden rounded-3xl border border-border-strong bg-dialog shadow-[0_28px_80px_rgba(0,0,0,0.42)] backdrop-blur-xl transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
				open
					? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
					: 'pointer-events-none translate-y-2 scale-[0.97] opacity-0'
			}`}
		>
			<div className='max-h-[min(52vh,380px)] overflow-y-auto overscroll-contain p-2 [scrollbar-color:var(--scrollbar-thumb)_transparent] [scrollbar-width:thin]'>
				{results.length === 0 ? (
					<div className='px-4 py-9 text-center text-sm text-muted'>
						No matching commands for “{query}”.
					</div>
				) : (
					<ul id={listboxId} role='listbox' aria-label='Commands' className='space-y-1'>
						{results.map((item, idx) => {
							const isSelected = idx === activeIndex;
							const Icon =
								item.action === 'theme-light'
									? SunIcon
									: item.action === 'theme-dark'
										? MoonIcon
										: item.action === 'theme-system'
											? MonitorIcon
											: item.group === 'Links'
												? SparklesIcon
												: item.action === 'copy-email'
													? MailIcon
													: item.id === 'top'
														? HomeIcon
														: LayersIcon;

							return (
								<li
									key={item.id}
									id={`${listboxId}-${item.id}`}
									role='option'
									aria-selected={isSelected}
								>
									<button
										type='button'
										tabIndex={open ? 0 : -1}
										onMouseEnter={() => onHoverIndex(idx)}
										onClick={() => onSelect(item)}
										className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-colors ${
											isSelected
												? 'bg-surface-elevated text-foreground'
												: 'text-muted hover:bg-surface/80 hover:text-foreground'
										}`}
									>
										<div className='flex min-w-0 items-center gap-3'>
											<span className='inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-border bg-background/80'>
												<Icon className='h-4 w-4' />
											</span>
											<div className='min-w-0'>
												<div className='truncate text-sm font-medium text-foreground'>
													{item.label}
												</div>
												<div className='truncate text-xs text-subtle'>
													{item.subtitle}
												</div>
											</div>
										</div>
										<div className='flex shrink-0 items-center gap-2 text-[11px] font-medium tracking-wider text-subtle uppercase'>
											<span>{item.group}</span>
											{item.external ? (
												<ArrowUpRightIcon className='h-3 w-3' />
											) : null}
										</div>
									</button>
								</li>
							);
						})}
					</ul>
				)}
			</div>

			<div className='flex items-center justify-between border-t border-border px-4 py-2 text-[11px] font-medium tracking-wider text-subtle uppercase'>
				<span
					role='status'
					className={statusMsg ? 'text-emerald-500' : 'text-subtle'}
				>
					{statusMsg || '↑↓ Navigate · ↵ Open · Esc Close'}
				</span>
				<span>dummi.me</span>
			</div>
		</div>
	);
}

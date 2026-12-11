/** @format */

'use client';

import { PROFILE } from '@/data/portfolio';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import {
	applyThemePreference,
	buildCommandActions,
	CommandResultsTray,
	readStoredTheme,
	type CommandAction,
	type ThemePref,
} from './CommandPalette';
import { CloseIcon, GamepadIcon, HomeIcon, SearchIcon } from './Icons';

export default function Dock() {
	const pathname = usePathname();
	const router = useRouter();
	const listboxId = useId();

	const dockShellRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const searchBtnRef = useRef<HTMLButtonElement>(null);

	const [isOpen, setIsOpen] = useState(false);
	const [isRevealed, setIsRevealed] = useState(() => pathname !== '/');
	const [query, setQuery] = useState('');
	const [activeIndex, setActiveIndex] = useState(0);
	const [statusMsg, setStatusMsg] = useState('');
	const [themePref, setThemePref] = useState<ThemePref>('system');
	const [systemScheme, setSystemScheme] = useState<'light' | 'dark'>('dark');

	const isHome = pathname === '/';
	const isGames = pathname.startsWith('/games');

	// Wait for initial DUMMI write animation on `/` before sliding the Dock into view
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
		window.addEventListener('keydown', reveal, { once: true });

		return () => {
			window.clearTimeout(failsafe);
			window.removeEventListener('dummi:hero-ready', reveal);
			window.removeEventListener('scroll', reveal);
			window.removeEventListener('keydown', reveal);
		};
	}, [pathname]);

	// Track live OS color scheme + cross-tab storage sync
	useEffect(() => {
		const mql = window.matchMedia('(prefers-color-scheme: dark)');
		const syncSystem = () => setSystemScheme(mql.matches ? 'dark' : 'light');
		const syncStored = () => {
			const stored = readStoredTheme();
			setThemePref(stored);
			const meta = document.querySelector<HTMLMetaElement>(
				'meta[name="color-scheme"]',
			);
			if (meta) meta.content = stored === 'system' ? 'light dark' : stored;
		};

		const initial = window.setTimeout(() => {
			syncSystem();
			syncStored();
		}, 0);

		mql.addEventListener('change', syncSystem);
		const onStorage = (e: StorageEvent) => {
			if (e.key === null || e.key === 'color-scheme') syncStored();
		};
		window.addEventListener('storage', onStorage);

		return () => {
			window.clearTimeout(initial);
			mql.removeEventListener('change', syncSystem);
			window.removeEventListener('storage', onStorage);
		};
	}, []);

	const openSearch = () => {
		setQuery('');
		setActiveIndex(0);
		setStatusMsg('');
		setIsOpen(true);
		window.requestAnimationFrame(() => inputRef.current?.focus());
	};

	const closeSearch = (restoreFocus = false) => {
		setIsOpen(false);
		setQuery('');
		setStatusMsg('');
		if (restoreFocus) {
			window.requestAnimationFrame(() => searchBtnRef.current?.focus());
		}
	};

	// Global keyboard shortcut (Cmd/Ctrl+K) + Escape dismissal + click-outside dismissal
	useEffect(() => {
		const onKeyDown = (e: KeyboardEvent) => {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
				e.preventDefault();
				setIsOpen((prev) => {
					const next = !prev;
					if (next) {
						setQuery('');
						setActiveIndex(0);
						setStatusMsg('');
						window.requestAnimationFrame(() => inputRef.current?.focus());
					} else {
						window.requestAnimationFrame(() => searchBtnRef.current?.focus());
					}
					return next;
				});
			} else if (e.key === 'Escape' && isOpen) {
				e.preventDefault();
				closeSearch(true);
			}
		};

		const onPointerDown = (e: PointerEvent) => {
			if (!isOpen) return;
			const target = e.target;
			if (
				target instanceof Node &&
				dockShellRef.current &&
				!dockShellRef.current.contains(target)
			) {
				closeSearch(false);
			}
		};

		window.addEventListener('keydown', onKeyDown);
		document.addEventListener('pointerdown', onPointerDown);
		return () => {
			window.removeEventListener('keydown', onKeyDown);
			document.removeEventListener('pointerdown', onPointerDown);
		};
	}, [isOpen]);

	const allActions = buildCommandActions(pathname, themePref, systemScheme);
	const normalized = query.trim().toLowerCase();
	const results = normalized
		? allActions.filter((item) =>
				`${item.label} ${item.subtitle} ${item.keywords}`
					.toLowerCase()
					.includes(normalized),
			)
		: allActions;

	const safeIndex =
		results.length > 0 ? Math.min(activeIndex, results.length - 1) : 0;

	const executeAction = async (item: CommandAction) => {
		if (item.action === 'scroll-top') {
			closeSearch(false);
			const reduced = window.matchMedia(
				'(prefers-reduced-motion: reduce)',
			).matches;
			window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
			return;
		}

		if (item.action === 'copy-email') {
			try {
				await navigator.clipboard.writeText(PROFILE.email);
				setStatusMsg(`Copied ${PROFILE.email} to clipboard`);
			} catch {
				setStatusMsg('Could not access clipboard');
			}
			window.setTimeout(() => closeSearch(false), 750);
			return;
		}

		if (
			item.action === 'theme-system' ||
			item.action === 'theme-light' ||
			item.action === 'theme-dark'
		) {
			const nextPref: ThemePref =
				item.action === 'theme-light'
					? 'light'
					: item.action === 'theme-dark'
						? 'dark'
						: 'system';
			applyThemePreference(nextPref);
			setThemePref(nextPref);
			setStatusMsg(
				nextPref === 'system'
					? `Theme set to System (${systemScheme})`
					: `Theme pinned to ${nextPref}`,
			);
			return;
		}

		if (item.href) {
			if (item.external) {
				window.open(item.href, '_blank', 'noopener,noreferrer');
				closeSearch(false);
			} else if (item.href.startsWith('#')) {
				closeSearch(false);
				const el = document.querySelector(item.href);
				const reduced = window.matchMedia(
					'(prefers-reduced-motion: reduce)',
				).matches;
				el?.scrollIntoView({
					behavior: reduced ? 'auto' : 'smooth',
					block: 'start',
				});
			} else {
				closeSearch(false);
				router.push(item.href);
			}
		}
	};

	const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			setActiveIndex((i) => (results.length ? (i + 1) % results.length : 0));
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			setActiveIndex((i) =>
				results.length ? (i - 1 + results.length) % results.length : 0,
			);
		} else if (e.key === 'Enter' && results[safeIndex]) {
			e.preventDefault();
			void executeAction(results[safeIndex]);
		}
	};

	const activeDescendant =
		isOpen && results[safeIndex]
			? `${listboxId}-${results[safeIndex].id}`
			: undefined;

	if (pathname.startsWith('/admin')) return null;

	return (
		<>
			{/* Subtle dismiss backdrop when the Dock is expanded into the Command Palette */}
			<div
				aria-hidden='true'
				onClick={() => closeSearch(false)}
				className={`fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px] transition-opacity duration-250 ${
					isOpen
						? 'pointer-events-auto opacity-100'
						: 'pointer-events-none opacity-0'
				}`}
			/>

			<nav
				aria-label='Primary dock navigation'
				className='pointer-events-none fixed inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-50 flex justify-center px-4'
			>
				<div
					ref={dockShellRef}
					className={`relative transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
						isRevealed
							? 'pointer-events-auto translate-y-0 opacity-100'
							: 'pointer-events-none translate-y-5 opacity-0'
					} ${
						isOpen
							? 'w-[min(92vw,540px)]'
							: 'w-[146px] sm:w-[234px]'
					}`}
				>
					{/* Rising Command Palette results tray anchored directly above the morphing Dock */}
					<CommandResultsTray
						open={isOpen}
						query={query}
						results={results}
						activeIndex={safeIndex}
						statusMsg={statusMsg}
						listboxId={listboxId}
						onHoverIndex={setActiveIndex}
						onSelect={(item) => void executeAction(item)}
					/>

					{/* The morphing Dock pill itself (compact nav <-> wide Command Palette searchbar) */}
					<div
						className={`relative flex h-[46px] w-full items-center overflow-hidden rounded-full border bg-dock p-1.5 shadow-[0_16px_48px_rgba(0,0,0,0.28)] backdrop-blur-xl transition-colors duration-200 ${
							isOpen
								? 'border-accent/70 ring-2 ring-accent/20'
								: 'border-border-strong'
						}`}
					>
						{isOpen ? (
							<div className='flex w-full items-center gap-2.5 px-2.5'>
								<SearchIcon className='h-4 w-4 shrink-0 text-accent' />
								<input
									ref={inputRef}
									type='text'
									role='combobox'
									aria-expanded={isOpen}
									aria-controls={listboxId}
									aria-activedescendant={activeDescendant}
									aria-label='Search commands, pages, themes, and games'
									value={query}
									onChange={(e) => {
										setQuery(e.target.value);
										setActiveIndex(0);
									}}
									onKeyDown={handleInputKeyDown}
									placeholder='Jump to a section, link, or theme...'
									className='w-full bg-transparent text-sm text-foreground placeholder:text-subtle focus:outline-none focus-visible:outline-none'
								/>
								<button
									type='button'
									onClick={() => closeSearch(true)}
									aria-label='Close search'
									className='inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-hover-tint hover:text-foreground'
								>
									<CloseIcon className='h-3.5 w-3.5' />
								</button>
							</div>
						) : (
							<div className='flex w-full items-center justify-between gap-1'>
								<div className='flex items-center gap-1'>
									<Link
										href='/'
										aria-current={isHome ? 'page' : undefined}
										className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium transition-all duration-200 sm:px-3.5 ${
											isHome
												? 'bg-foreground text-on-foreground'
												: 'text-muted hover:bg-hover-tint hover:text-foreground'
										}`}
									>
										<HomeIcon className='h-3.5 w-3.5' />
										<span className='hidden sm:inline'>Home</span>
									</Link>

									<Link
										href='/games'
										aria-current={isGames ? 'page' : undefined}
										className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium transition-all duration-200 sm:px-3.5 ${
											isGames
												? 'bg-foreground text-on-foreground'
												: 'text-muted hover:bg-hover-tint hover:text-foreground'
										}`}
									>
										<GamepadIcon className='h-3.5 w-3.5' />
										<span className='hidden sm:inline'>Games</span>
									</Link>
								</div>

								<span
									aria-hidden='true'
									className='mx-0.5 h-5 w-px shrink-0 bg-border-strong'
								/>

								<button
									ref={searchBtnRef}
									type='button'
									onClick={openSearch}
									aria-label='Open command search'
									title='Search (Ctrl+K)'
									className='inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-hover-tint hover:text-foreground'
								>
									<SearchIcon className='h-3.5 w-3.5' />
								</button>
							</div>
						)}
					</div>
				</div>
			</nav>
		</>
	);
}

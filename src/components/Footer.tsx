/** @format */

import { PROFILE } from '@/data/portfolio';
import Link from 'next/link';
import CopyButton from './CopyButton';
import { ArrowUpRightIcon } from './Icons';
import LocalClock from './LocalClock';

export default function Footer() {
	return (
		<footer
			id='contact'
			data-section
			data-section-label='Contact'
			className='relative z-10 scroll-mt-10 overflow-hidden border-t border-border bg-transparent px-5 pt-20 pb-32 sm:px-10'
		>
			<div className='mx-auto flex w-full max-w-6xl flex-col gap-16'>
				<div className='grid grid-cols-1 gap-10 md:grid-cols-[1.3fr_1fr]'>
					<div>
						<div className='flex flex-wrap items-center gap-3'>
							<p className='text-xs font-semibold tracking-[0.16em] text-accent uppercase'>
								Say Hello
							</p>
							<LocalClock />
						</div>
						<h2 className='mt-3 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl'>
							Have something ambitious to build?
						</h2>
						<p className='mt-3 max-w-md text-sm leading-relaxed text-muted'>
							Open to interesting engineering collaborations, design systems
							work, and conversations around{' '}
							<a
								href={PROFILE.links.xernerx}
								target='_blank'
								rel='noreferrer'
								className='text-foreground underline decoration-accent/60 underline-offset-4 hover:text-accent'
							>
								Xernerx Studios
							</a>
							.
						</p>

						<div className='mt-6 flex flex-wrap items-center gap-3'>
							<a
								href={`mailto:${PROFILE.email}`}
								className='inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-on-foreground transition-colors hover:bg-accent hover:text-on-accent'
							>
								<span>{PROFILE.email}</span>
								<ArrowUpRightIcon className='h-4 w-4' />
							</a>
							<CopyButton
								text={PROFILE.email}
								label='Copy address'
								tipAlign='top'
								className='rounded-full border border-border-strong bg-surface px-4 py-2.5 text-xs font-medium text-foreground hover:border-foreground/40'
							/>
						</div>
					</div>

					<div className='grid grid-cols-2 gap-8 text-sm'>
						<div>
							<div className='mb-3 text-xs font-medium tracking-[0.14em] text-subtle uppercase'>
								Site
							</div>
							<ul className='space-y-2.5 text-muted'>
								<li>
									<Link href='/' className='transition-colors hover:text-foreground'>
										Home
									</Link>
								</li>
								<li>
									<Link
										href='/#projects'
										className='transition-colors hover:text-foreground'
									>
										Projects
									</Link>
								</li>
								<li>
									<Link
										href='/#skills'
										className='transition-colors hover:text-foreground'
									>
										Skills
									</Link>
								</li>
								<li>
									<Link
										href='/games'
										className='transition-colors hover:text-foreground'
									>
										Game Vault
									</Link>
								</li>
							</ul>
						</div>

						<div>
							<div className='mb-3 text-xs font-medium tracking-[0.14em] text-subtle uppercase'>
								Xernerx
							</div>
							<ul className='space-y-2.5 text-muted'>
								<li>
									<a
										href={PROFILE.links.xernerx}
										target='_blank'
										rel='noreferrer'
										className='inline-flex items-center gap-1 transition-colors hover:text-foreground'
									>
										<span>xernerx.com</span>
										<ArrowUpRightIcon className='h-3 w-3' />
									</a>
								</li>
								<li>
									<a
										href={PROFILE.links.xernerxDocs}
										target='_blank'
										rel='noreferrer'
										className='inline-flex items-center gap-1 transition-colors hover:text-foreground'
									>
										<span>docs.xernerx.com</span>
										<ArrowUpRightIcon className='h-3 w-3' />
									</a>
								</li>
								<li>
									<a
										href={PROFILE.links.xernerxPortal}
										target='_blank'
										rel='noreferrer'
										className='inline-flex items-center gap-1 transition-colors hover:text-foreground'
									>
										<span>portal.xernerx.com</span>
										<ArrowUpRightIcon className='h-3 w-3' />
									</a>
								</li>
								<li>
									<a
										href={PROFILE.links.github}
										target='_blank'
										rel='noreferrer'
										className='inline-flex items-center gap-1 transition-colors hover:text-foreground'
									>
										<span>GitHub</span>
										<ArrowUpRightIcon className='h-3 w-3' />
									</a>
								</li>
							</ul>
						</div>
					</div>
				</div>

				<div className='flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs font-medium tracking-[0.1em] text-subtle uppercase sm:flex-row sm:items-center'>
					<span>© 2026 DUMMI — Crafted in Belgium</span>
					<span>dummi.me · Built with Next.js &amp; Tailwind CSS</span>
				</div>
			</div>

			{/* Subtle oversized background wordmark */}
			<div
				aria-hidden='true'
				className='pointer-events-none mx-auto mt-10 max-w-6xl select-none text-center font-display text-[clamp(4rem,19vw,15rem)] leading-[0.8] font-bold tracking-[-0.04em] text-watermark'
			>
				DUMMI
			</div>
		</footer>
	);
}

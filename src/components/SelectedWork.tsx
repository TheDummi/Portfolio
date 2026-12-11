/** @format */

import { PROJECTS } from '@/data/portfolio';
import Link from 'next/link';
import { ArrowRightIcon, ArrowUpRightIcon } from './Icons';
import MiniPreviewFrame from './MiniPreviewFrame';
import XernerxSpotlight from './XernerxSpotlight';

export default function SelectedWork() {
	const timelineProjects = PROJECTS.filter((p) => p.id !== 'xernerx-suite');

	return (
		<section
			id='projects'
			data-section
			data-section-label='Projects'
			className='scroll-reveal mx-auto w-full max-w-6xl scroll-mt-10 px-5 py-24 sm:px-10 sm:py-32'
		>
			<div className='mb-12'>
				<h2 className='font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl'>
					Projects
				</h2>
			</div>

			{/* Left-spine architectural timeline */}
			<div className='relative pl-8 sm:pl-11 md:pl-28'>
				{/* Continuous vertical hairline spine */}
				<div
					aria-hidden='true'
					className='pointer-events-none absolute top-3 bottom-4 left-3 w-px bg-gradient-to-b from-accent/70 via-border-strong to-transparent sm:left-4 md:left-20'
				/>

				<ol className='space-y-10 sm:space-y-12'>
					{/* Top Node: Now — Spotlighted Xernerx live preview */}
					<li id='project-xernerx-suite' className='relative scroll-mt-20'>
						{/* Year rail label (desktop) */}
						<span className='pointer-events-none absolute top-1.5 -left-28 hidden w-16 text-right text-xs font-semibold tracking-[0.14em] text-accent uppercase md:block'>
							Now
						</span>

						{/* Live pulsing node on spine */}
						<span
							aria-hidden='true'
							className='absolute top-2 -left-5 flex h-3 w-3 -translate-x-1/2 items-center justify-center sm:-left-7 md:-left-8'
						>
							<span className='status-ping absolute inline-flex h-full w-full rounded-full bg-accent' />
							<span className='relative inline-flex h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-background' />
						</span>

						{/* Compact mobile label */}
						<div className='mb-3 text-xs font-semibold tracking-[0.14em] text-accent uppercase md:hidden'>
							Now
						</div>

						<XernerxSpotlight />
					</li>

					{/* Chronological project entries */}
					{timelineProjects.map((project) => {
						const isInternal = project.href.startsWith('/');
						const Wrapper = isInternal ? Link : 'a';
						const linkProps = isInternal
							? { href: project.href }
							: { href: project.href, target: '_blank', rel: 'noreferrer' };

						return (
							<li
								key={project.id}
								id={`project-${project.id}`}
								className='group relative scroll-mt-24'
							>
								{/* Year rail label (desktop) */}
								<span className='pointer-events-none absolute top-7 -left-28 hidden w-16 text-right text-xs font-semibold tracking-[0.12em] text-muted tabular-nums transition-colors duration-200 group-hover:text-accent md:block'>
									{project.year}
								</span>

								{/* Interactive timeline node dot */}
								<span
									aria-hidden='true'
									className='absolute top-7 -left-5 inline-flex h-3 w-3 -translate-x-1/2 rounded-full border-2 border-border-strong bg-background ring-4 ring-background transition-all duration-200 group-hover:scale-125 group-hover:border-accent group-hover:bg-accent sm:-left-7 md:-left-8'
								/>

								{/* Compact mobile year label */}
								<div className='mb-2 text-xs font-semibold tracking-[0.12em] text-muted tabular-nums transition-colors group-hover:text-accent md:hidden'>
									{project.year}
								</div>

								<Wrapper
									{...linkProps}
									className='grid grid-cols-1 items-center gap-6 rounded-3xl border border-border bg-surface/70 p-5 backdrop-blur-sm transition-all duration-300 hover:border-border-strong hover:bg-surface/95 hover:shadow-[0_16px_48px_rgba(0,0,0,0.1)] sm:p-6 md:grid-cols-[1fr_auto] md:gap-8'
								>
									<div className='min-w-0'>
										<div className='flex flex-wrap items-baseline gap-x-3 gap-y-1'>
											<h3 className='font-display text-2xl font-bold tracking-tight text-foreground transition-colors group-hover:text-accent'>
												{project.name}
											</h3>
											<span className='text-xs font-medium text-subtle'>
												{project.category}
											</span>
										</div>

										<p className='mt-2.5 max-w-xl text-sm leading-relaxed text-muted'>
											{project.tagline}
										</p>

										<div className='mt-4 flex flex-wrap gap-1.5'>
											{project.stack.map((tech) => (
												<span
													key={tech}
													className='rounded-full border border-border bg-background/80 px-2.5 py-0.5 text-xs text-muted'
												>
													{tech}
												</span>
											))}
										</div>
									</div>

									<div className='flex w-full items-center justify-start md:w-auto md:justify-end'>
										{project.previewUrl ? (
											<MiniPreviewFrame
												url={project.previewUrl}
												name={project.name}
												label={project.ctaLabel}
											/>
										) : (
											<span className='inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-foreground transition-all duration-200 group-hover:border-accent/60 group-hover:bg-accent group-hover:text-on-accent'>
												<span>{project.ctaLabel}</span>
												{isInternal ? (
													<ArrowRightIcon className='h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5' />
												) : (
													<ArrowUpRightIcon className='h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5' />
												)}
											</span>
										)}
									</div>
								</Wrapper>
							</li>
						);
					})}
				</ol>
			</div>
		</section>
	);
}

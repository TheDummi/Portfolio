/** @format */

import GameVaultClient from '@/components/GameVaultClient';
import { GamepadIcon } from '@/components/Icons';
import { getCachedGames } from '@/lib/games-db';
import type { Metadata } from 'next';

export const metadata: Metadata = {
	title: 'Game Vault',
	description:
		'A personal game log and memory archive of games played by Dummi — ratings, section grades, leaderboard, and standout moments.',
};

export default async function GamesPage() {
	const games = await getCachedGames();

	return (
		<div
			data-section
			data-section-label='Game Vault'
			className='relative overflow-hidden'
		>
			{/* Subtle top radial wash */}
			<div
				aria-hidden='true'
				className='pointer-events-none absolute top-0 left-1/2 h-[380px] w-[760px] -translate-x-1/2 rounded-full opacity-20 blur-[130px]'
				style={{
					background:
						'radial-gradient(circle, rgba(242,44,70,0.35) 0%, transparent 70%)',
				}}
			/>

			<div className='relative z-10 mx-auto w-full max-w-[1240px] px-5 pt-10 pb-24 sm:px-10 sm:pt-14'>
				<div className='mb-10 flex items-center justify-between text-xs font-medium text-muted'>
					<span className='tracking-[0.14em] text-subtle uppercase'>
						Archive / Games
					</span>
				</div>

				<header className='mb-12 max-w-3xl'>
					<div className='mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-accent uppercase'>
						<GamepadIcon className='h-3.5 w-3.5' />
						<span>Personal Memory Log</span>
					</div>
					<h1 className='font-display text-4xl font-bold tracking-tight text-foreground sm:text-6xl'>
						Game <span className='text-accent'>Vault</span>
					</h1>
					<p className='mt-4 text-base leading-relaxed text-muted sm:text-lg'>
						Short personal reviews and memory capsules from the games I’ve
						played — written mainly for myself so I never forget how a world,
						soundtrack, or late-night boss fight actually felt.
					</p>
				</header>

				<GameVaultClient games={games} />
			</div>
		</div>
	);
}

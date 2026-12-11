/** @format */

import type { CoverMotif, GameEntry } from '@/data/games';
import { isOptimizedImageSrc } from '@/lib/image-hosts';
import Image from 'next/image';
import LocaleNumber from './LocaleNumber';

function MotifArtwork({
	motif,
	accent,
}: {
	motif: CoverMotif;
	accent: string;
}) {
	switch (motif) {
		case 'orbit':
			return (
				<svg
					viewBox='0 0 240 320'
					fill='none'
					aria-hidden='true'
					className='h-full w-full'
				>
					<circle
						cx='120'
						cy='148'
						r='84'
						stroke={accent}
						strokeOpacity='0.28'
						strokeWidth='1'
						strokeDasharray='3 5'
					/>
					<circle
						cx='120'
						cy='148'
						r='56'
						stroke='#f4f2ec'
						strokeOpacity='0.2'
						strokeWidth='1'
					/>
					<circle
						cx='120'
						cy='148'
						r='26'
						fill={accent}
						fillOpacity='0.88'
					/>
					<circle cx='120' cy='148' r='36' stroke={accent} strokeOpacity='0.45' />
					<circle cx='176' cy='148' r='7' fill='#f4f2ec' />
					<circle cx='78' cy='96' r='5' fill={accent} />
					<circle cx='164' cy='218' r='4' fill='#f4f2ec' fillOpacity='0.75' />
					<path
						d='M30 248 Q120 202 210 248'
						stroke='#f4f2ec'
						strokeOpacity='0.14'
						strokeWidth='1'
					/>
				</svg>
			);
		case 'spire':
			return (
				<svg
					viewBox='0 0 240 320'
					fill='none'
					aria-hidden='true'
					className='h-full w-full'
				>
					<path
						d='M120 44 L164 156 L120 240 L76 156 Z'
						stroke={accent}
						strokeOpacity='0.55'
						strokeWidth='1.2'
					/>
					<path
						d='M120 68 L146 154 L120 218 L94 154 Z'
						fill={accent}
						fillOpacity='0.14'
						stroke='#f4f2ec'
						strokeOpacity='0.3'
					/>
					<path
						d='M96 108 C96 76 144 76 144 108 C144 134 132 146 120 146 C108 146 96 134 96 108 Z'
						fill='#f4f2ec'
						fillOpacity='0.9'
					/>
					<ellipse cx='109' cy='112' rx='5.5' ry='9' fill='#090c14' />
					<ellipse cx='131' cy='112' rx='5.5' ry='9' fill='#090c14' />
					<line
						x1='120'
						y1='154'
						x2='120'
						y2='248'
						stroke={accent}
						strokeOpacity='0.65'
						strokeWidth='1.5'
					/>
					<line
						x1='52'
						y1='248'
						x2='188'
						y2='248'
						stroke='#f4f2ec'
						strokeOpacity='0.16'
					/>
				</svg>
			);
		case 'laurel':
			return (
				<svg
					viewBox='0 0 240 320'
					fill='none'
					aria-hidden='true'
					className='h-full w-full'
				>
					<polygon
						points='120,52 190,152 120,252 50,152'
						stroke={accent}
						strokeOpacity='0.5'
						strokeWidth='1.2'
					/>
					<polygon
						points='120,76 170,152 120,228 70,152'
						fill={accent}
						fillOpacity='0.18'
					/>
					<path
						d='M120 88 L136 144 L120 216 L104 144 Z'
						fill={accent}
						fillOpacity='0.92'
					/>
					<circle
						cx='120'
						cy='148'
						r='46'
						stroke='#f4f2ec'
						strokeOpacity='0.24'
						strokeWidth='1'
						strokeDasharray='6 4'
					/>
					<path
						d='M66 196 L120 236 L174 196'
						stroke='#f4f2ec'
						strokeOpacity='0.55'
						strokeWidth='1.5'
					/>
				</svg>
			);
		case 'mountain':
			return (
				<svg
					viewBox='0 0 240 320'
					fill='none'
					aria-hidden='true'
					className='h-full w-full'
				>
					<circle
						cx='158'
						cy='86'
						r='22'
						fill={accent}
						fillOpacity='0.78'
					/>
					<path
						d='M24 238 L108 98 L166 184 L194 142 L226 238 Z'
						fill={accent}
						fillOpacity='0.16'
						stroke='#f4f2ec'
						strokeOpacity='0.45'
						strokeWidth='1.2'
					/>
					<path
						d='M108 98 L134 238 M108 98 L88 158 L122 146 L108 98'
						stroke={accent}
						strokeOpacity='0.65'
						strokeWidth='1.2'
					/>
					<line
						x1='24'
						y1='238'
						x2='216'
						y2='238'
						stroke='#f4f2ec'
						strokeOpacity='0.25'
					/>
					<circle cx='66' cy='76' r='2' fill='#f4f2ec' />
					<circle cx='92' cy='58' r='1.5' fill='#f4f2ec' fillOpacity='0.7' />
					<circle cx='192' cy='112' r='2' fill='#f4f2ec' />
				</svg>
			);
		case 'ring':
			return (
				<svg
					viewBox='0 0 240 320'
					fill='none'
					aria-hidden='true'
					className='h-full w-full'
				>
					<circle
						cx='120'
						cy='122'
						r='42'
						stroke={accent}
						strokeWidth='2'
						strokeOpacity='0.88'
					/>
					<circle
						cx='94'
						cy='162'
						r='42'
						stroke={accent}
						strokeWidth='1.6'
						strokeOpacity='0.62'
					/>
					<circle
						cx='146'
						cy='162'
						r='42'
						stroke={accent}
						strokeWidth='1.6'
						strokeOpacity='0.62'
					/>
					<line
						x1='120'
						y1='52'
						x2='120'
						y2='244'
						stroke='#f4f2ec'
						strokeOpacity='0.5'
						strokeWidth='1.5'
					/>
					<path
						d='M68 206 Q120 236 172 206'
						stroke={accent}
						strokeWidth='2'
						strokeOpacity='0.78'
					/>
				</svg>
			);
		case 'prism':
			return (
				<svg
					viewBox='0 0 240 320'
					fill='none'
					aria-hidden='true'
					className='h-full w-full'
				>
					<rect
						x='52'
						y='66'
						width='88'
						height='124'
						transform='rotate(-8 52 66)'
						fill={accent}
						fillOpacity='0.18'
						stroke={accent}
						strokeOpacity='0.65'
					/>
					<rect
						x='98'
						y='92'
						width='88'
						height='128'
						transform='rotate(7 98 92)'
						fill='#f4f2ec'
						fillOpacity='0.06'
						stroke='#f4f2ec'
						strokeOpacity='0.4'
					/>
					<circle cx='122' cy='144' r='28' fill={accent} fillOpacity='0.85' />
					<line
						x1='42'
						y1='222'
						x2='198'
						y2='106'
						stroke='#f4f2ec'
						strokeOpacity='0.35'
						strokeWidth='1.2'
					/>
				</svg>
			);
	}
}

export default function GameCoverArt({
	game,
	compact = false,
	disableImageOptimization = false,
	artworkOnly = false,
}: {
	game: GameEntry;
	compact?: boolean;
	/** Set true in `/admin` draft previews so unselected URLs don't consume image CDN transforms */
	disableImageOptimization?: boolean;
	/** When true and a real `coverImage` exists, show clean box art without overlaid typography */
	artworkOnly?: boolean;
}) {
	const useNextImage =
		Boolean(game.coverImage) &&
		!disableImageOptimization &&
		isOptimizedImageSrc(game.coverImage!);
	const hideOverlayText = artworkOnly && Boolean(game.coverImage);

	return (
		<div
			className='relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-white/12 bg-[#0c0c11] select-none'
			style={{
				backgroundImage: `radial-gradient(circle at 75% 18%, ${game.accent}33 0%, transparent 52%), linear-gradient(155deg, ${game.secondaryAccent} 0%, #09090d 72%)`,
			}}
		>
			{/* Physical collector case spine ridge */}
			<div
				aria-hidden='true'
				className='pointer-events-none absolute inset-y-0 left-0 z-20 w-3 border-r border-white/10 bg-gradient-to-r from-white/12 via-black/30 to-transparent'
			/>

			{/* Optional real cover image (hard-cached via next/image for SteamGridDB, Steam & local assets) */}
			{game.coverImage ? (
				<>
					{useNextImage ? (
						<Image
							src={game.coverImage}
							alt={`${game.title} cover art`}
							fill
							sizes={
								compact
									? '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px'
									: '270px'
							}
							className='object-cover'
						/>
					) : (
						// eslint-disable-next-line @next/next/no-img-element
						<img
							src={game.coverImage}
							alt={`${game.title} cover art`}
							loading='lazy'
							decoding='async'
							className='absolute inset-0 h-full w-full object-cover'
						/>
					)}
					{!hideOverlayText ? (
						<div
							aria-hidden='true'
							className='pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/65 via-black/25 to-transparent'
						/>
					) : null}
				</>
			) : (
				<div className='absolute inset-0'>
					<MotifArtwork motif={game.motif} accent={game.accent} />
				</div>
			)}

			{!hideOverlayText ? (
				<>
					{/* Top collector stamp */}
					<div className='relative z-10 flex items-center justify-between px-4 pt-3.5 pl-6 text-[11px] font-medium tracking-[0.14em] text-white/65 uppercase'>
						<span>{game.releaseYear}</span>
						<span
							className='rounded-full border px-2 py-0.5 font-semibold backdrop-blur-md'
							style={{
								borderColor: `${game.accent}66`,
								backgroundColor: 'rgba(7,7,9,0.58)',
								color: '#f4f2ec',
							}}
						>
							<LocaleNumber value={game.rating} decimals={1} />
						</span>
					</div>

					{/* Bottom gradient + crisp poster typography */}
					<div className='absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#070709] via-[#070709]/85 to-transparent px-4 pt-12 pb-4 pl-6'>
						<div className='text-[11px] font-medium tracking-[0.14em] text-white/60 uppercase'>
							{game.studio}
						</div>
						<div
							className={`mt-1 font-display font-bold tracking-tight text-[#f4f2ec] ${
								compact
									? 'text-lg leading-tight'
									: 'text-xl leading-tight sm:text-2xl'
							}`}
						>
							{game.title}
						</div>
					</div>
				</>
			) : null}
		</div>
	);
}

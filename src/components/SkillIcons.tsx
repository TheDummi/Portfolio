/** @format */

import type { SkillIconId } from '@/data/portfolio';
import type { SVGProps } from 'react';

interface SkillIconProps extends SVGProps<SVGSVGElement> {
	id: SkillIconId;
}

export default function SkillIcon({ id, ...props }: SkillIconProps) {
	switch (id) {
		case 'typescript':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<rect
						x='2.5'
						y='2.5'
						width='19'
						height='19'
						rx='3.5'
						stroke='currentColor'
						strokeWidth='1.8'
					/>
					<path
						d='M6.5 11.2h5M9 11.2v6.3'
						stroke='currentColor'
						strokeWidth='1.9'
						strokeLinecap='round'
					/>
					<path
						d='M17.5 12.6c-.4-.9-1.2-1.4-2.3-1.4-1.3 0-2.1.7-2.1 1.6 0 1 .7 1.4 2.1 1.7 1.5.3 2.4.8 2.4 2 0 1.2-1 2-2.6 2-1.3 0-2.3-.5-2.7-1.5'
						stroke='currentColor'
						strokeWidth='1.8'
						strokeLinecap='round'
					/>
				</svg>
			);
		case 'javascript':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<rect
						x='2.5'
						y='2.5'
						width='19'
						height='19'
						rx='3.5'
						stroke='currentColor'
						strokeWidth='1.8'
					/>
					<path
						d='M10.8 11.2v5c0 1.4-.7 2.2-2 2.2-.8 0-1.4-.3-1.8-.9'
						stroke='currentColor'
						strokeWidth='1.9'
						strokeLinecap='round'
					/>
					<path
						d='M17.5 12.6c-.4-.9-1.2-1.4-2.2-1.4-1.2 0-2 .6-2 1.5 0 .9.7 1.4 2 1.7 1.4.3 2.3.8 2.3 1.9 0 1.2-1 2-2.5 2-1.2 0-2.2-.5-2.6-1.4'
						stroke='currentColor'
						strokeWidth='1.8'
						strokeLinecap='round'
					/>
				</svg>
			);
		case 'nextjs':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<circle
						cx='12'
						cy='12'
						r='9.2'
						stroke='currentColor'
						strokeWidth='1.75'
					/>
					<path
						d='M8.6 15.8V8.4l8.3 10.7'
						stroke='currentColor'
						strokeWidth='1.85'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
					<path
						d='M15.4 8.4v4.6'
						stroke='currentColor'
						strokeWidth='1.85'
						strokeLinecap='round'
					/>
				</svg>
			);
		case 'react':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<circle cx='12' cy='12' r='2' fill='currentColor' />
					<ellipse
						cx='12'
						cy='12'
						rx='9.5'
						ry='3.8'
						stroke='currentColor'
						strokeWidth='1.55'
					/>
					<ellipse
						cx='12'
						cy='12'
						rx='9.5'
						ry='3.8'
						transform='rotate(60 12 12)'
						stroke='currentColor'
						strokeWidth='1.55'
					/>
					<ellipse
						cx='12'
						cy='12'
						rx='9.5'
						ry='3.8'
						transform='rotate(120 12 12)'
						stroke='currentColor'
						strokeWidth='1.55'
					/>
				</svg>
			);
		case 'reactnative':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<rect
						x='6'
						y='2.5'
						width='12'
						height='19'
						rx='2.6'
						stroke='currentColor'
						strokeWidth='1.75'
					/>
					<circle cx='12' cy='11' r='1.15' fill='currentColor' />
					<ellipse
						cx='12'
						cy='11'
						rx='4.2'
						ry='1.8'
						stroke='currentColor'
						strokeWidth='1.2'
					/>
					<ellipse
						cx='12'
						cy='11'
						rx='4.2'
						ry='1.8'
						transform='rotate(60 12 11)'
						stroke='currentColor'
						strokeWidth='1.2'
					/>
					<ellipse
						cx='12'
						cy='11'
						rx='4.2'
						ry='1.8'
						transform='rotate(120 12 11)'
						stroke='currentColor'
						strokeWidth='1.2'
					/>
					<line
						x1='10.2'
						y1='18.5'
						x2='13.8'
						y2='18.5'
						stroke='currentColor'
						strokeWidth='1.6'
						strokeLinecap='round'
					/>
				</svg>
			);
		case 'electron':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<circle cx='12' cy='12' r='1.7' fill='currentColor' />
					<ellipse
						cx='12'
						cy='12'
						rx='9.2'
						ry='4.4'
						transform='rotate(-32 12 12)'
						stroke='currentColor'
						strokeWidth='1.55'
					/>
					<ellipse
						cx='12'
						cy='12'
						rx='9.2'
						ry='4.4'
						transform='rotate(32 12 12)'
						stroke='currentColor'
						strokeWidth='1.55'
					/>
					<circle cx='12' cy='3.6' r='1.5' fill='currentColor' />
					<circle cx='4.8' cy='16.8' r='1.5' fill='currentColor' />
					<circle cx='19.2' cy='16.8' r='1.5' fill='currentColor' />
				</svg>
			);
		case 'tailwind':
			return (
				<svg viewBox='0 0 24 24' fill='currentColor' aria-hidden='true' {...props}>
					<path d='M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.47 6 12 6zm-5 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.47 12 7 12z' />
				</svg>
			);
		case 'nodejs':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<path
						d='M12 2.5L20 7.1v9.8L12 21.5 4 16.9V7.1L12 2.5z'
						stroke='currentColor'
						strokeWidth='1.75'
						strokeLinejoin='round'
					/>
					<path
						d='M9 14.5v-5l6 5v-5'
						stroke='currentColor'
						strokeWidth='1.75'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
				</svg>
			);
		case 'mongodb':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<path
						d='M12 2.8C8.8 6.4 7 9.6 7 13c0 3.2 2 5.7 5 6.8 3-1.1 5-3.6 5-6.8 0-3.4-1.8-6.6-5-10.2z'
						stroke='currentColor'
						strokeWidth='1.75'
						strokeLinejoin='round'
					/>
					<path
						d='M12 7.5v13.8'
						stroke='currentColor'
						strokeWidth='1.65'
						strokeLinecap='round'
					/>
				</svg>
			);
		case 'html':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<path
						d='M4.5 3.5h15l-1.4 15.2L12 20.8l-6.1-2.1L4.5 3.5z'
						stroke='currentColor'
						strokeWidth='1.75'
						strokeLinejoin='round'
					/>
					<path
						d='M15.6 7.5H8.6l.35 3.6h6.25l-.5 4.8L12 16.7l-2.7-.8-.2-2'
						stroke='currentColor'
						strokeWidth='1.75'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
				</svg>
			);
		case 'css':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<path
						d='M4.5 3.5h15l-1.4 15.2L12 20.8l-6.1-2.1L4.5 3.5z'
						stroke='currentColor'
						strokeWidth='1.75'
						strokeLinejoin='round'
					/>
					<path
						d='M8.4 7.6h7.2l-.35 3.5H9.4m5.85 0l-.55 4.9L12 16.8l-2.7-.8-.2-2'
						stroke='currentColor'
						strokeWidth='1.75'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
				</svg>
			);
		case 'json':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<path
						d='M9 4.5C7.2 4.5 6.5 5.4 6.5 7v2.8c0 1.2-.6 2-1.8 2.2 1.2.2 1.8 1 1.8 2.2V17c0 1.6.7 2.5 2.5 2.5'
						stroke='currentColor'
						strokeWidth='1.85'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
					<path
						d='M15 4.5c1.8 0 2.5.9 2.5 2.5v2.8c0 1.2.6 2 1.8 2.2-1.2.2-1.8 1-1.8 2.2V17c0 1.6-.7 2.5-2.5 2.5'
						stroke='currentColor'
						strokeWidth='1.85'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
					<circle cx='12' cy='10' r='1.1' fill='currentColor' />
					<circle cx='12' cy='14' r='1.1' fill='currentColor' />
				</svg>
			);
		case 'markdown':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<rect
						x='2.5'
						y='5.5'
						width='19'
						height='13'
						rx='2.5'
						stroke='currentColor'
						strokeWidth='1.75'
					/>
					<path
						d='M6 15V9l3 3.2L12 9v6'
						stroke='currentColor'
						strokeWidth='1.75'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
					<path
						d='M16.5 9v5.5m0 0l-2-2m2 2l2-2'
						stroke='currentColor'
						strokeWidth='1.75'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
				</svg>
			);
		case 'discord':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<path
						d='M18.8 5.8A16.5 16.5 0 0 0 14.9 4.6l-.5 1a14.4 14.4 0 0 0-4.8 0l-.5-1A16.5 16.5 0 0 0 5.2 5.8C2.8 9.4 2.1 13 2.4 16.5a16.8 16.8 0 0 0 4.9 2.5l1-1.5c-.6-.2-1.1-.5-1.6-.8l.4-.3a11.7 11.7 0 0 0 9.8 0l.4.3c-.5.3-1 .6-1.6.8l1 1.5a16.8 16.8 0 0 0 4.9-2.5c.4-4-.7-7.5-2.8-10.7z'
						stroke='currentColor'
						strokeWidth='1.65'
						strokeLinejoin='round'
					/>
					<circle cx='9.2' cy='12.3' r='1.35' fill='currentColor' />
					<circle cx='14.8' cy='12.3' r='1.35' fill='currentColor' />
				</svg>
			);
		case 'git':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<circle cx='6.5' cy='6' r='2.3' stroke='currentColor' strokeWidth='1.8' />
					<circle cx='17.5' cy='8.5' r='2.3' stroke='currentColor' strokeWidth='1.8' />
					<circle cx='6.5' cy='18' r='2.3' stroke='currentColor' strokeWidth='1.8' />
					<path
						d='M6.5 8.3v7.4M17.5 10.8c0 3-2.4 4.8-5.5 4.8H8.8'
						stroke='currentColor'
						strokeWidth='1.8'
						strokeLinecap='round'
					/>
				</svg>
			);
		case 'vercel':
			return (
				<svg viewBox='0 0 24 24' fill='currentColor' aria-hidden='true' {...props}>
					<path d='M12 4.2L21 19.5H3L12 4.2z' />
				</svg>
			);
		case 'spotify':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<circle cx='12' cy='12' r='9.2' stroke='currentColor' strokeWidth='1.75' />
					<path
						d='M7.2 9.8c3.2-.9 6.8-.6 9.8 1M8 13c2.6-.7 5.5-.5 8 .8M8.8 16c2-.5 4.3-.3 6.2.7'
						stroke='currentColor'
						strokeWidth='1.75'
						strokeLinecap='round'
					/>
				</svg>
			);
		case 'google':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<path
						d='M20.2 12.2c0-.6-.05-1.2-.15-1.7H12v3.4h4.6c-.2 1.1-.9 2-1.9 2.6v2.2h3c1.8-1.6 2.5-4 2.5-6.5z'
						fill='currentColor'
						fillOpacity='0.22'
					/>
					<path
						d='M19.8 12.2c0-.5-.05-1.1-.15-1.6H12v3.2h4.4c-.3 1.5-1.6 3.5-4.4 3.5-2.7 0-4.9-2.3-4.9-5.3S9.3 6.7 12 6.7c1.6 0 2.7.7 3.3 1.3l2.3-2.2C16.2 4.5 14.3 3.6 12 3.6 7.4 3.6 3.7 7.3 3.7 12s3.7 8.4 8.3 8.4c4.8 0 7.8-3.4 7.8-8.2z'
						stroke='currentColor'
						strokeWidth='1.75'
						strokeLinejoin='round'
					/>
				</svg>
			);
		case 'm365':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<rect x='3.5' y='3.5' width='7.5' height='7.5' rx='1.5' stroke='currentColor' strokeWidth='1.75' />
					<rect x='13' y='3.5' width='7.5' height='7.5' rx='1.5' stroke='currentColor' strokeWidth='1.75' />
					<rect x='3.5' y='13' width='7.5' height='7.5' rx='1.5' stroke='currentColor' strokeWidth='1.75' />
					<rect x='13' y='13' width='7.5' height='7.5' rx='1.5' stroke='currentColor' strokeWidth='1.75' />
				</svg>
			);
		case 'sqlite':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<ellipse
						cx='12'
						cy='6'
						rx='7.5'
						ry='3'
						stroke='currentColor'
						strokeWidth='1.75'
					/>
					<path
						d='M4.5 6v6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3V6'
						stroke='currentColor'
						strokeWidth='1.75'
					/>
					<path
						d='M4.5 12v6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-6'
						stroke='currentColor'
						strokeWidth='1.75'
					/>
				</svg>
			);
		case 'rest':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<path
						d='M7 8L3 12l4 4M17 8l4 4-4 4'
						stroke='currentColor'
						strokeWidth='1.8'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
					<circle cx='12' cy='12' r='2.3' stroke='currentColor' strokeWidth='1.8' />
					<path
						d='M9.7 12H5.5M18.5 12h-4.2'
						stroke='currentColor'
						strokeWidth='1.6'
						strokeLinecap='round'
					/>
				</svg>
			);
		case 'pnpm':
			return (
				<svg viewBox='0 0 24 24' fill='currentColor' aria-hidden='true' {...props}>
					<rect x='3.5' y='3.5' width='4.8' height='4.8' rx='0.9' />
					<rect x='9.6' y='3.5' width='4.8' height='4.8' rx='0.9' />
					<rect x='15.7' y='3.5' width='4.8' height='4.8' rx='0.9' />
					<rect x='9.6' y='9.6' width='4.8' height='4.8' rx='0.9' />
					<rect x='15.7' y='9.6' width='4.8' height='4.8' rx='0.9' />
					<rect x='3.5' y='15.7' width='4.8' height='4.8' rx='0.9' />
					<rect x='9.6' y='15.7' width='4.8' height='4.8' rx='0.9' />
					<rect x='15.7' y='15.7' width='4.8' height='4.8' rx='0.9' />
				</svg>
			);
		case 'npm':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<rect
						x='2.5'
						y='6.5'
						width='19'
						height='11'
						rx='2'
						stroke='currentColor'
						strokeWidth='1.75'
					/>
					<path
						d='M5.5 14.5v-4h2.5v4M10.5 14.5v-4h2.5v2.5h-2.5M15.5 14.5v-4h3v4M17 10.5v4'
						stroke='currentColor'
						strokeWidth='1.6'
						strokeLinecap='round'
						strokeLinejoin='round'
					/>
				</svg>
			);
		case 'sdks':
			return (
				<svg viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
					<path
						d='M12 3L20.5 7.6v8.8L12 21 3.5 16.4V7.6L12 3z'
						stroke='currentColor'
						strokeWidth='1.75'
						strokeLinejoin='round'
					/>
					<path
						d='M3.8 7.8L12 12.2l8.2-4.4M12 12.2V21'
						stroke='currentColor'
						strokeWidth='1.65'
						strokeLinejoin='round'
					/>
				</svg>
			);
		case 'xernerxapi':
		case 'xernerxsdk': {
			const { className, ...rest } = props;
			return (
				<svg
					viewBox='0 0 1250 1250'
					fill='none'
					aria-hidden='true'
					className={className ? `${className} scale-[1.18]` : 'scale-[1.18]'}
					{...rest}
				>
					<path
						d='M0 2.7006 C12.0531 2.7006 13.8605 7.0627 34.4375 2.25 C38.3928 1.3518 42.3506 0.4645 46.3086 -0.4219 C47.278 -0.6397 48.2473 -0.8576 49.2461 -1.082 C79.1935 -7.7598 79.1935 -7.7598 94.0625 -7.5 C95.7722 -7.484 95.7722 -7.484 97.5164 -7.4678 C107.9447 -7.2315 117.7053 -5.9123 126 1 C126.5711 1.4692 127.1421 1.9384 127.7305 2.4219 C134.017 8.0516 138.5025 16.5348 139.2734 25.0039 C139.5597 35.0345 137.9078 42.0118 131.0625 49.5 C123.9999 55.9916 115.7073 61.1905 107.7617 66.5195 C65.2759 95.0603 47.3979 123.8364 33.7732 173.0378 C31.1033 182.6369 28.3726 192.023 23.9648 200.9883 C23.6591 201.6173 23.3533 202.2463 23.0382 202.8943 C20.6545 207.4589 17.6612 210.4749 14 214 C12.6581 217.5451 12.959 221.2323 13 225 C13.0042 225.7269 13.0084 226.4537 13.0127 227.2026 C13.6776 288.186 35.2878 349.842 78 394 C78.7031 394.7418 78.7031 394.7418 79.4204 395.4985 C96.5954 413.6034 117.791 427.5349 138.9805 440.5117 C144.5749 443.9466 150.0481 447.5692 155.5415 451.1624 C161.657 455.1526 167.8244 459.0491 174.0645 462.8418 C177.0161 464.6565 179.7137 466.3703 182 469 C149.4955 465.252 114.619 454.4014 88 435 C87.4476 434.5988 86.8953 434.1976 86.3262 433.7842 C43.7875 402.5456 17.4861 359.4583 0 310 C-17.4861 359.4583 -43.7875 402.5456 -86.3262 433.7842 C-86.8953 434.1976 -87.4476 434.5988 -88 435 C-114.619 454.4014 -149.4955 465.252 -182 469 C-179.7137 466.3703 -177.0161 464.6565 -174.0645 462.8418 C-167.8244 459.0491 -161.657 455.1526 -155.5415 451.1624 C-150.0481 447.5692 -144.5749 443.9466 -138.9805 440.5117 C-117.791 427.5349 -96.5954 413.6034 -79.4204 395.4985 C-78.7031 394.7418 -78.7031 394.7418 -78 394 C-35.2878 349.842 -13.6776 288.186 -13.0127 227.2026 C-13.0084 226.4537 -13.0042 225.7269 -13 225 C-12.959 221.2323 -12.6581 217.5451 -14 214 C-17.6612 210.4749 -20.6545 207.4589 -23.0382 202.8943 C-23.3533 202.2463 -23.6591 201.6173 -23.9648 200.9883 C-28.3726 192.023 -31.1033 182.6369 -33.7732 173.0378 C-47.3979 123.8364 -65.2759 95.0603 -107.7617 66.5195 C-115.7073 61.1905 -123.9999 55.9916 -131.0625 49.5 C-137.9078 42.0118 -139.5597 35.0345 -139.2734 25.0039 C-138.5025 16.5348 -134.017 8.0516 -127.7305 2.4219 C-127.1421 1.9384 -126.5711 1.4692 -126 1 C-117.7053 -5.9123 -107.9447 -7.2315 -97.5164 -7.4678 C-95.7722 -7.484 -95.7722 -7.484 -94.0625 -7.5 C-79.1935 -7.7598 -79.1935 -7.7598 -49.2461 -1.082 C-48.2473 -0.8576 -47.278 -0.6397 -46.3086 -0.4219 C-42.3506 0.4645 -38.3928 1.3518 -34.4375 2.25 C-13.8605 7.0627 -12.0531 2.7006 0 2.7006 Z '
						fill='currentColor'
						transform='translate(625,580)'
					/>
					<path
						d='M1 0 C2.0545 0.1716 3.1089 0.3432 4.1953 0.52 C24.332 3.8182 50.9764 8.2444 67 22 C65.7798 28.8082 64.1411 35.3201 61.9375 41.875 C61.484 43.2259 61.484 43.2259 61.0212 44.604 C40.4366 104.2835 -1.957 150.1635 -58 178 C-58.665 178.3316 -59.33 178.6632 -60.0151 179.0049 C-90.8909 194.1075 -128.3766 199.2219 -162.375 199.25 C-163.1181 199.2507 -163.8612 199.2513 -164.6269 199.252 C-208.7234 199.1889 -256.7184 187.0727 -293.3125 161.75 C-296.3504 159.7629 -298.3898 158.5186 -302.0625 158.75 C-324.5525 164.3495 -338.4924 186.4294 -349.6875 205 C-350.4641 206.33 -351.2376 207.6618 -352 209 C-358.1 188.8407 -338.9526 154.3683 -330 137 C-323.3316 124.5807 -316.0549 112.8148 -307 102 C-306.1272 100.9248 -305.2549 99.8492 -304.3828 98.7734 C-292.3825 84.1864 -278.9409 70.306 -263.6299 59.1899 C-262.0133 58.0097 -260.4244 56.792 -258.8359 55.5742 C-236.7816 38.8953 -210.9281 27.2151 -185 18 C-183.8812 17.5964 -183.8812 17.5964 -182.7397 17.1846 C-156.9101 7.9942 -129.1067 3.5791 -102 0 C-100.7544 -0.1652 -99.5089 -0.3303 -98.2256 -0.5005 C-65.7678 -4.6055 -31.302 -5.6694 1 0 Z M-102 32 C-102.0146 32.7779 -102.0292 33.5557 -102.0442 34.3572 C-102.6825 65.0895 -105.6655 94.89 -115.2327 124.3115 C-116.1372 127.0148 -116.1372 127.0148 -116 130 C-120.5378 126.4669 -124.0068 122.8383 -127.375 118.1875 C-128.085 117.209 -128.085 117.209 -128.8093 116.2107 C-144.3507 94.1922 -150.7912 68.4766 -153 42 C-159.9204 42.6309 -166.2517 44.8546 -172.8125 47.0625 C-174.015 47.4666 -175.2176 47.8707 -176.4565 48.2871 C-186.2631 51.6413 -195.7019 55.4298 -205 60 C-206.0217 60.4935 -206.0217 60.4935 -207.064 60.9971 C-219.7556 67.1859 -231.4857 74.8516 -243 83 C-243.8474 83.5826 -244.6948 84.1652 -245.5679 84.7654 C-250.3571 88.1809 -250.3571 88.1809 -253.3516 93.1133 C-255.1351 113.9803 -252.4517 133.0967 -243 152 C-240.1578 153.3647 -237.1157 154.2619 -234.125 155.25 C-233.2011 155.5557 -232.2773 155.8615 -231.3254 156.1765 C-223.6988 158.6149 -215.9983 160.5611 -208.1875 162.3125 C-207.1171 162.5545 -206.0467 162.7965 -204.9438 163.0459 C-190.5383 166.1498 -176.3915 167.4143 -161.6875 167.375 C-160.5227 167.3742 -160.5227 167.3742 -159.3344 167.3734 C-136.5599 167.3007 -114.7969 163.5593 -93 157 C-91.8771 156.6643 -91.8771 156.6643 -90.7314 156.3218 C-64.0974 148.146 -40.3722 133.8806 -20 115 C-19.0371 114.108 -18.0741 113.2159 -17.082 112.2969 C-7.0407 102.6096 7.489 88.5609 8.1875 74.125 C7.9781 61.4579 5.2615 49.836 1 38 C0.6932 37.0223 0.6932 37.0223 0.3801 36.0249 C-0.3231 33.8533 -0.3231 33.8533 -2 31 C-4.7302 29.7573 -4.7302 29.7573 -7.9375 29.625 C-8.9778 29.5141 -10.018 29.4033 -11.0898 29.2891 C-13.0254 29.146 -13.0254 29.146 -15 29 C-15.8193 28.916 -16.6386 28.8321 -17.4827 28.7456 C-26.6782 27.846 -35.8336 27.8442 -45.0625 27.875 C-45.8836 27.8766 -46.7047 27.8781 -47.5507 27.8797 C-75.4325 26.381 -75.4325 26.381 -102 32 Z '
						fill='currentColor'
						transform='translate(1176,229)'
					/>
					<path
						d='M-1 0 C31.302 -5.6694 65.7678 -4.6055 98.2256 -0.5005 C99.5089 -0.3303 100.7544 -0.1652 102 0 C129.1067 3.5791 156.9101 7.9942 182.7397 17.1846 C183.8812 17.5964 183.8812 17.5964 185 18 C210.9281 27.2151 236.7816 38.8953 258.8359 55.5742 C260.4244 56.792 262.0133 58.0097 263.6299 59.1899 C278.9409 70.306 292.3825 84.1864 304.3828 98.7734 C305.2549 99.8492 306.1272 100.9248 307 102 C316.0549 112.8148 323.3316 124.5807 330 137 C338.9526 154.3683 358.1 188.8407 352 209 C351.2376 207.6618 350.4641 206.33 349.6875 205 C338.4924 186.4294 324.5525 164.3495 302.0625 158.75 C298.3898 158.5186 296.3504 159.7629 293.3125 161.75 C256.7184 187.0727 208.7234 199.1889 164.6269 199.252 C163.8612 199.2513 163.1181 199.2507 162.375 199.25 C128.3766 199.2219 90.8909 194.1075 60.0151 179.0049 C59.33 178.6632 58.665 178.3316 58 178 C1.957 150.1635 -40.4366 104.2835 -61.0212 44.604 C-61.484 43.2259 -61.484 43.2259 -61.9375 41.875 C-64.1411 35.3201 -65.7798 28.8082 -67 22 C-50.9764 8.2444 -24.332 3.8182 -4.1953 0.52 C-3.1089 0.3432 -2.0545 0.1716 -1 0 Z M102 32 C75.4325 26.381 75.4325 26.381 47.5507 27.8797 C46.7047 27.8781 45.8836 27.8766 45.0625 27.875 C35.8336 27.8442 26.6782 27.846 17.4827 28.7456 C16.6386 28.8321 15.8193 28.916 15 29 C13.0254 29.146 13.0254 29.146 11.0898 29.2891 C10.018 29.4033 8.9778 29.5141 7.9375 29.625 C4.7302 29.7573 4.7302 29.7573 2 31 C0.3231 33.8533 0.3231 33.8533 -0.3801 36.0249 C-0.6932 37.0223 -0.6932 37.0223 -1 38 C-5.2615 49.836 -7.9781 61.4579 -8.1875 74.125 C-7.489 88.5609 7.0407 102.6096 17.082 112.2969 C18.0741 113.2159 19.0371 114.108 20 115 C40.3722 133.8806 64.0974 148.146 90.7314 156.3218 C91.8771 156.6643 91.8771 156.6643 93 157 C114.7969 163.5593 136.5599 167.3007 159.3344 167.3734 C160.5227 167.3742 160.5227 167.3742 161.6875 167.375 C176.3915 167.4143 190.5383 166.1498 204.9438 163.0459 C206.0467 162.7965 207.1171 162.5545 208.1875 162.3125 C215.9983 160.5611 223.6988 158.6149 231.3254 156.1765 C232.2773 155.8615 233.2011 155.5557 234.125 155.25 C237.1157 154.2619 240.1578 153.3647 243 152 C252.4517 133.0967 255.1351 113.9803 253.3516 93.1133 C250.3571 88.1809 250.3571 88.1809 245.5679 84.7654 C244.6948 84.1652 243.8474 83.5826 243 83 C231.4857 74.8516 219.7556 67.1859 207.064 60.9971 C206.0217 60.4935 206.0217 60.4935 205 60 C195.7019 55.4298 186.2631 51.6413 176.4565 48.2871 C175.2176 47.8707 174.015 47.4666 172.8125 47.0625 C166.2517 44.8546 159.9204 42.6309 153 42 C150.7912 68.4766 144.3507 94.1922 128.8093 116.2107 C128.085 117.209 128.085 117.209 127.375 118.1875 C124.0068 122.8383 120.5378 126.4669 116 130 C116.1372 127.0148 116.1372 127.0148 115.2327 124.3115 C105.6655 94.89 102.6825 65.0895 102.0442 34.3572 C102.0292 33.5557 102.0146 32.7779 102 32 Z '
						fill='currentColor'
						transform='translate(74,229)'
					/>
				</svg>
			);
		}
	}
}

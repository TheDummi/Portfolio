/** @format */

import './globals.css';

import AmbientPointerGlow from '@/components/AmbientPointerGlow';
import Dock from '@/components/Dock';
import Footer from '@/components/Footer';
import Main from '@/components/Layout';
import SectionScroller from '@/components/SectionScroller';
import type { Metadata, Viewport } from 'next';
import { Cascadia_Code, Fredoka } from 'next/font/google';
import { Suspense } from 'react';

const fredoka = Fredoka({
	variable: '--font-fredoka',
	subsets: ['latin'],
	weight: ['300', '400', '500', '600', '700'],
	display: 'swap',
});

const cascadiaCode = Cascadia_Code({
	variable: '--font-cascadia-code',
	subsets: ['latin'],
	weight: ['400', '500', '600', '700'],
	display: 'swap',
	adjustFontFallback: false,
});

export const metadata: Metadata = {
	metadataBase: new URL('https://dummi.me'),
	title: {
		default: 'DUMMI — Developer, Designer & Builder',
		template: '%s — DUMMI',
	},
	description:
		'Personal portfolio of Dummi — developer, design systems builder, creator at Xernerx Studios, and keeper of a personal game log.',
	openGraph: {
		title: 'DUMMI — Developer, Designer & Builder',
		description:
			'Web platforms, TypeScript tooling, design systems at Xernerx Studios, and a personal journal of games played.',
		url: 'https://dummi.me',
		siteName: 'dummi.me',
		type: 'website',
	},
};

export const viewport: Viewport = {
	themeColor: [
		{ media: '(prefers-color-scheme: light)', color: '#f6f4ee' },
		{ media: '(prefers-color-scheme: dark)', color: '#070709' },
	],
};

const COLOR_SCHEME_INIT_SCRIPT = `try{var v=localStorage.getItem("color-scheme");var m=document.querySelector('meta[name="color-scheme"]');if(m&&(v==="light"||v==="dark"))m.content=v;}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<'/'>) {
	return (
		<html
			lang='en'
			data-scroll-behavior='smooth'
			className={`${fredoka.variable} ${cascadiaCode.variable} h-full antialiased`}
		>
			<head>
				<meta
					name='color-scheme'
					content='light dark'
					suppressHydrationWarning
				/>
				<script
					dangerouslySetInnerHTML={{ __html: COLOR_SCHEME_INIT_SCRIPT }}
				/>
			</head>
			<body className='relative flex min-h-full flex-col bg-background font-sans text-foreground'>
				<AmbientPointerGlow />
				<div
					aria-hidden='true'
					className='noise-overlay pointer-events-none fixed inset-0 z-50 opacity-[0.03] mix-blend-overlay'
				/>
				<Main>{children}</Main>
				<Footer />
				<Suspense fallback={null}>
					<Dock />
					<SectionScroller />
				</Suspense>
			</body>
		</html>
	);
}

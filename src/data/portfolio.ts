/** @format */

export interface ProjectItem {
	id: string;
	index: string;
	name: string;
	category: string;
	year: string;
	tagline: string;
	description: string;
	stack: string[];
	href: string;
	ctaLabel: string;
	previewUrl?: string;
	highlight?: boolean;
}

export interface XernerxPillar {
	id: 'suite' | 'bots' | 'tooling';
	index: string;
	label: string;
	title: string;
	summary: string;
	href: string;
	hrefLabel: string;
	metrics: { label: string; value: string }[];
	highlights: { name: string; detail: string; badge: string }[];
	codeSnippet?: {
		filename: string;
		code: string;
	};
}

export const PROFILE = {
	name: 'DUMMI',
	domain: 'dummi.me',
	email: 'dummi@dummi.me',
	location: 'Belgium',
	timezone: 'Europe/Brussels',
	role: 'Developer & Design Systems Builder',
	status: 'Building Xernerx Studios',
	bio: 'I engineer high-craft web platforms, TypeScript developer tooling, and expressive design systems — currently building the Xernerx ecosystem and keeping a living journal of the games I play.',
	links: {
		xernerx: 'https://xernerx.com',
		xernerxDocs: 'https://docs.xernerx.com',
		xernerxPortal: 'https://portal.xernerx.com',
		github: 'https://github.com/xernerx',
	},
} as const;

export const XERNERX_PILLARS: XernerxPillar[] = [
	{
		id: 'suite',
		index: '01',
		label: 'The Suite',
		title: '1 Account. 1 Place. 1 Setup.',
		summary:
			'A unified platform and web dashboard connecting communities, server configuration, bot discovery, and customization into one coherent experience.',
		href: 'https://xernerx.com',
		hrefLabel: 'Launch xernerx.com',
		metrics: [
			{ label: 'Architecture', value: 'Unified Multi-App Suite' },
			{ label: 'Focus', value: 'Speed & Customization' },
			{ label: 'Craft', value: 'Custom Design System' },
		],
		highlights: [
			{
				name: 'Unified Dashboard',
				detail: 'Manage every bot, permission, and server module from one fast interface.',
				badge: 'Platform',
			},
			{
				name: 'Stage Render & Cosmetics',
				detail: 'Expressive profile customization, interactive forms, and bespoke UI primitives.',
				badge: 'Design System',
			},
			{
				name: 'Bot Discovery',
				detail: 'Curated directory and instant server onboarding across the Xernerx network.',
				badge: 'Ecosystem',
			},
		],
	},
	{
		id: 'bots',
		index: '02',
		label: 'Bots & Apps',
		title: 'Community Software at Scale',
		summary:
			'Purpose-built Discord bots crafted for real communities — combining clean command ergonomics, reliable infrastructure, and tight dashboard sync.',
		href: 'https://xernerx.com',
		hrefLabel: 'Explore Xernerx Apps',
		metrics: [
			{ label: 'Ecosystem', value: '5+ Flagship Bots' },
			{ label: 'Runtime', value: 'TypeScript & Node' },
			{ label: 'Sync', value: 'Real-Time Config' },
		],
		highlights: [
			{
				name: 'Virtue & YourApps',
				detail: 'Core community management, structured applications, and interactive workflows.',
				badge: 'Flagship',
			},
			{
				name: 'To-Do List Bot',
				detail: 'Fast, low-friction collaborative task tracking directly inside Discord.',
				badge: 'Productivity',
			},
			{
				name: 'Metamorphosis & Zodiac',
				detail: 'Rich community identity, customization utilities, and interactive experiences.',
				badge: 'Community',
			},
		],
	},
	{
		id: 'tooling',
		index: '03',
		label: 'Open Source & SDKs',
		title: 'TypeScript Frameworks for Builders',
		summary:
			'Ergonomic open-source packages, REST APIs, and a dedicated Developer Portal so teams can publish bots, sync slash commands, and ship faster.',
		href: 'https://docs.xernerx.com',
		hrefLabel: 'Read docs.xernerx.com',
		metrics: [
			{ label: 'Packages', value: 'framework & stats' },
			{ label: 'Portal', value: 'portal.xernerx.com' },
			{ label: 'Typing', value: '100% TypeScript' },
		],
		highlights: [
			{
				name: '@xernerx/framework',
				detail: 'Opinionated TypeScript framework engineered for clean, modular Discord bots.',
				badge: 'npm',
			},
			{
				name: '@xernerx/stats',
				detail: 'Lightweight telemetry and live statistics integration with zero boilerplate.',
				badge: 'SDK',
			},
			{
				name: 'Developer Portal',
				detail: 'Manage developer orgs, command syncing, and public REST endpoints in one hub.',
				badge: 'portal.xernerx.com',
			},
		],
		codeSnippet: {
			filename: 'bot.ts — @xernerx/framework',
			code: `import { XernerxClient } from '@xernerx/framework';\n\nconst client = new XernerxClient({\n  intents: ['Guilds', 'GuildMessages'],\n  portalSync: true,\n});\n\nclient.registerModule('commands');\nawait client.connect();`,
		},
	},
];

export const PROJECTS: ProjectItem[] = [
	{
		id: 'xernerx-suite',
		index: '01',
		name: 'Xernerx Studios & Suite',
		category: 'Platform · Ecosystem',
		year: '2024—Now',
		tagline: 'Unified platform, Discord bots, developer portal, and open-source TypeScript SDKs.',
		description:
			'Leading product engineering and interface craft across the entire Xernerx ecosystem — from web dashboards and developer portals to core TypeScript libraries.',
		stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Node.js', 'REST APIs'],
		href: 'https://xernerx.com',
		ctaLabel: 'xernerx.com',
		highlight: true,
	},
	{
		id: 'crea-accent',
		index: '02',
		name: 'Crea-Accent Studio',
		category: 'Platform · Engineering & CRM',
		year: '2026',
		tagline:
			'Unified workspace and CRM platform for client dossiers, AREI schematics, Canbus definitions, NAS sync, and Microsoft 365.',
		description:
			'Cross-platform engineering and client management suite with native desktop and mobile companion apps.',
		stack: ['Next.js', 'TypeScript', 'Microsoft 365', 'Desktop & Mobile', 'NAS Sync'],
		href: 'https://crea-accent.app',
		ctaLabel: 'crea-accent.app',
		previewUrl: 'https://crea-accent.app',
	},
	{
		id: 'colour',
		index: '03',
		name: 'Colour',
		category: 'Website · Belgian Band',
		year: '2025',
		tagline: 'Website crafted for Colour, a Belgian band.',
		description:
			'Custom web experience designed and engineered for the Belgian band Colour using Next.js and TypeScript.',
		stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Spotify API', 'MongoDB'],
		href: 'https://colour.dummi.me',
		ctaLabel: 'colour.dummi.me',
		previewUrl: 'https://colour.dummi.me',
	},
];

export type SkillCategory = 'languages' | 'frameworks' | 'backend' | 'tools';

export type SkillIconId =
	| 'typescript'
	| 'javascript'
	| 'html'
	| 'css'
	| 'json'
	| 'markdown'
	| 'nextjs'
	| 'react'
	| 'reactnative'
	| 'electron'
	| 'tailwind'
	| 'nodejs'
	| 'mongodb'
	| 'spotify'
	| 'google'
	| 'm365'
	| 'sqlite'
	| 'rest'
	| 'discord'
	| 'xernerxapi'
	| 'xernerxsdk'
	| 'git'
	| 'vercel'
	| 'pnpm'
	| 'npm'
	| 'sdks';

export interface SkillItem {
	id: SkillIconId;
	name: string;
	category: SkillCategory;
	note: string;
	colorLight: string;
	colorDark: string;
	size: 'lg' | 'md';
	floatDelay: number;
}

export const SKILLS: SkillItem[] = [
	{
		id: 'typescript',
		name: 'TypeScript',
		category: 'languages',
		note: 'Primary language across web apps, SDKs & Discord bots',
		colorLight: '#2364AA',
		colorDark: '#4D9BF5',
		size: 'lg',
		floatDelay: 0,
	},
	{
		id: 'nextjs',
		name: 'Next.js',
		category: 'frameworks',
		note: 'App Router, Server Components & full-stack web platforms',
		colorLight: '#131318',
		colorDark: '#F4F2EC',
		size: 'lg',
		floatDelay: 0.6,
	},
	{
		id: 'react',
		name: 'React',
		category: 'frameworks',
		note: 'Interactive interfaces, custom hooks & design systems',
		colorLight: '#0284C7',
		colorDark: '#61DAFB',
		size: 'lg',
		floatDelay: 1.2,
	},
	{
		id: 'reactnative',
		name: 'React Native',
		category: 'frameworks',
		note: 'Cross-platform iOS & Android mobile companion apps',
		colorLight: '#0369A1',
		colorDark: '#38BDF8',
		size: 'md',
		floatDelay: 0.7,
	},
	{
		id: 'electron',
		name: 'Electron',
		category: 'frameworks',
		note: 'Cross-platform desktop apps for Windows, macOS & Linux',
		colorLight: '#1E7A8C',
		colorDark: '#9FEAF9',
		size: 'md',
		floatDelay: 1.5,
	},
	{
		id: 'tailwind',
		name: 'Tailwind CSS',
		category: 'frameworks',
		note: 'Design tokens, responsive layouts & rapid UI craft',
		colorLight: '#0891B2',
		colorDark: '#38BDF8',
		size: 'lg',
		floatDelay: 0.3,
	},
	{
		id: 'nodejs',
		name: 'Node.js',
		category: 'backend',
		note: 'APIs, real-time bot runtimes & automation tooling',
		colorLight: '#3C873A',
		colorDark: '#68C15E',
		size: 'lg',
		floatDelay: 1.5,
	},
	{
		id: 'mongodb',
		name: 'MongoDB',
		category: 'backend',
		note: 'Document storage for web apps & community platforms',
		colorLight: '#008744',
		colorDark: '#00ED64',
		size: 'lg',
		floatDelay: 0.9,
	},
	{
		id: 'javascript',
		name: 'JavaScript',
		category: 'languages',
		note: 'Modern ESNext, browser APIs & canvas interactions',
		colorLight: '#B48200',
		colorDark: '#F7DF1E',
		size: 'md',
		floatDelay: 1.8,
	},
	{
		id: 'discord',
		name: 'Discord API & discord.js',
		category: 'backend',
		note: 'Direct Discord REST & Gateway APIs, discord.js bots & the Xernerx ecosystem',
		colorLight: '#4752C4',
		colorDark: '#7289DA',
		size: 'md',
		floatDelay: 0.4,
	},
	{
		id: 'html',
		name: 'HTML5',
		category: 'languages',
		note: 'Semantic markup, native dialogs & web accessibility',
		colorLight: '#EA580C',
		colorDark: '#FF7849',
		size: 'md',
		floatDelay: 1.1,
	},
	{
		id: 'css',
		name: 'CSS3',
		category: 'languages',
		note: 'Modern CSS architecture, custom properties & motion',
		colorLight: '#663399',
		colorDark: '#A970FF',
		size: 'md',
		floatDelay: 0.5,
	},
	{
		id: 'json',
		name: 'JSON',
		category: 'languages',
		note: 'Structured schemas, API payloads & config modeling',
		colorLight: '#52525B',
		colorDark: '#E4E4E7',
		size: 'md',
		floatDelay: 1.0,
	},
	{
		id: 'markdown',
		name: 'Markdown',
		category: 'languages',
		note: 'Technical docs, READMEs, changelogs & personal writing',
		colorLight: '#2563EB',
		colorDark: '#60A5FA',
		size: 'md',
		floatDelay: 0.4,
	},
	{
		id: 'git',
		name: 'Git',
		category: 'tools',
		note: 'Branch workflows, open-source releases & collaboration',
		colorLight: '#DC3B1E',
		colorDark: '#F4684D',
		size: 'md',
		floatDelay: 1.7,
	},
	{
		id: 'vercel',
		name: 'Vercel',
		category: 'tools',
		note: 'Production deployments, previews & edge routing',
		colorLight: '#131318',
		colorDark: '#F4F2EC',
		size: 'md',
		floatDelay: 0.2,
	},
	{
		id: 'spotify',
		name: 'Spotify API',
		category: 'backend',
		note: 'Live track data & artist integrations (Colour)',
		colorLight: '#169C46',
		colorDark: '#1ED760',
		size: 'md',
		floatDelay: 1.4,
	},
	{
		id: 'google',
		name: 'Google APIs',
		category: 'backend',
		note: 'OAuth, Google Cloud APIs & third-party integrations',
		colorLight: '#2563EB',
		colorDark: '#5C9BFF',
		size: 'md',
		floatDelay: 0.6,
	},
	{
		id: 'm365',
		name: 'Microsoft 365',
		category: 'backend',
		note: 'Graph API, enterprise auth & studio sync (Crea-Accent)',
		colorLight: '#0067B8',
		colorDark: '#3AA0FF',
		size: 'md',
		floatDelay: 0.8,
	},
	{
		id: 'sqlite',
		name: 'SQLite',
		category: 'backend',
		note: 'Lightweight relational SQL databases using sqlite3',
		colorLight: '#0F6CBD',
		colorDark: '#5EB2FF',
		size: 'md',
		floatDelay: 1.6,
	},
	{
		id: 'rest',
		name: 'REST APIs',
		category: 'backend',
		note: 'Designing and building typed HTTP endpoints & webhooks',
		colorLight: '#D61A32',
		colorDark: '#F22C46',
		size: 'md',
		floatDelay: 0.7,
	},
	{
		id: 'pnpm',
		name: 'pnpm',
		category: 'tools',
		note: 'Fast monorepo workspaces & strict dependency management',
		colorLight: '#D97706',
		colorDark: '#F69220',
		size: 'md',
		floatDelay: 0.9,
	},
	{
		id: 'npm',
		name: 'npm',
		category: 'tools',
		note: 'Package registry & publishing open-source libraries',
		colorLight: '#C52828',
		colorDark: '#F15555',
		size: 'md',
		floatDelay: 1.3,
	},
	{
		id: 'xernerxapi',
		name: 'Xernerx API',
		category: 'backend',
		note: 'Central REST & WebSocket RPC gateway powering the Xernerx ecosystem',
		colorLight: '#8B7CF6',
		colorDark: '#8B7CF6',
		size: 'lg',
		floatDelay: 0.5,
	},
	{
		id: 'xernerxsdk',
		name: 'Xernerx SDK',
		category: 'tools',
		note: 'Open-source TypeScript SDKs, CLI & modular bot framework (@xernerx/*)',
		colorLight: '#06B6D4',
		colorDark: '#06B6D4',
		size: 'lg',
		floatDelay: 1.1,
	},
	{
		id: 'sdks',
		name: 'SDKs',
		category: 'tools',
		note: 'Authoring ergonomic, type-safe TypeScript SDKs & developer tooling',
		colorLight: '#D61A32',
		colorDark: '#F22C46',
		size: 'md',
		floatDelay: 0.7,
	},
];

export const CAPABILITIES = [
	{
		group: 'Frontend & Craft',
		items: ['Next.js', 'React 19', 'TypeScript', 'Tailwind CSS', 'Design Systems', 'Motion & Micro-UX'],
	},
	{
		group: 'Backend & Tooling',
		items: ['Node.js', 'REST APIs', 'SDK Design', 'Discord Ecosystem', 'Postgres & Caching', 'DX & Docs'],
	},
	{
		group: 'Principles',
		items: ['Fast by default', 'Tactile interfaces', 'Clean abstractions', 'Ship & iterate'],
	},
] as const;

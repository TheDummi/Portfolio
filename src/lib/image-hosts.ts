/** @format */

export const OPTIMIZED_IMAGE_HOSTS = [
	'cdn2.steamgriddb.com',
	'cdn.steamgriddb.com',
	'shared.fastly.steamstatic.com',
	'shared.akamai.steamstatic.com',
	'cdn.akamai.steamstatic.com',
	'steamcdn-a.akamaihd.net',
] as const;

const OPTIMIZED_HOST_SET: ReadonlySet<string> = new Set(OPTIMIZED_IMAGE_HOSTS);

/**
 * Returns true when `src` is a local asset or one of the trusted CDN hosts
 * configured in `next.config.ts` `images.remotePatterns`, so it can safely
 * be served through `next/image` (AVIF/WebP + 1-year CDN hard-cache).
 */
export function isOptimizedImageSrc(src: string): boolean {
	if (!src) return false;
	if (src.startsWith('/')) return true;
	try {
		const url = new URL(src);
		return url.protocol === 'https:' && OPTIMIZED_HOST_SET.has(url.hostname);
	} catch {
		return false;
	}
}

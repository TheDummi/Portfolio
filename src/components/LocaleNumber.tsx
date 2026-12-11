/** @format */

'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export default function LocaleNumber({
	value,
	decimals,
}: {
	value: number;
	decimals?: number;
}) {
	const isClient = useSyncExternalStore(
		subscribe,
		getClientSnapshot,
		getServerSnapshot,
	);

	if (!Number.isFinite(value)) return <>—</>;

	const options: Intl.NumberFormatOptions | undefined =
		typeof decimals === 'number'
			? {
					minimumFractionDigits: decimals,
					maximumFractionDigits: decimals,
				}
			: undefined;

	return <>{value.toLocaleString(isClient ? undefined : 'en-US', options)}</>;
}

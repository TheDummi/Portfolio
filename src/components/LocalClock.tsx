/** @format */

'use client';

import { PROFILE } from '@/data/portfolio';
import { useEffect, useState } from 'react';

export default function LocalClock() {
	const [localTime, setLocalTime] = useState<string>('--:--:--');

	useEffect(() => {
		const formatter = new Intl.DateTimeFormat('en-GB', {
			timeZone: PROFILE.timezone,
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
			hour12: false,
		});

		const update = () => setLocalTime(formatter.format(new Date()));
		const initial = window.setTimeout(update, 0);
		const timer = window.setInterval(update, 1000);
		return () => {
			window.clearTimeout(initial);
			window.clearInterval(timer);
		};
	}, []);

	return (
		<span
			className='inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted tabular-nums'
			title={`Local time in ${PROFILE.location}`}
		>
			<span className='relative flex h-1.5 w-1.5'>
				<span className='status-ping absolute inline-flex h-full w-full rounded-full bg-accent' />
				<span className='relative inline-flex h-1.5 w-1.5 rounded-full bg-accent' />
			</span>
			<span>{PROFILE.location}</span>
			<span aria-hidden='true' className='text-subtle'>
				·
			</span>
			<span className='text-foreground'>{localTime}</span>
		</span>
	);
}

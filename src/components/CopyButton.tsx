/** @format */

'use client';

import { useEffect, useId } from 'react';
import { CheckIcon, CopyIcon } from './Icons';

interface CommandLikeEvent extends Event {
	command?: string;
	source?: Element | null;
}

const copyTimers = new WeakMap<HTMLElement, number>();
let lastCopyAnnouncement = '';
let listenersRegistered = false;

function reportCopyResult(button: HTMLElement, ok: boolean) {
	const tip = button.nextElementSibling as HTMLElement | null;
	const existing = copyTimers.get(button);
	if (existing) window.clearTimeout(existing);

	button.removeAttribute('data-copied');
	button.removeAttribute('data-failed');

	let message = ok ? 'Copied' : 'Copy failed';
	// Append non-breaking space so VoiceOver announces repeated identical messages
	if (message === lastCopyAnnouncement) {
		message += '\u00A0';
	}
	lastCopyAnnouncement = message;

	if (tip) tip.textContent = '';
	void button.offsetWidth;
	button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
	window.requestAnimationFrame(() => {
		if (tip) tip.textContent = message;
	});

	copyTimers.set(
		button,
		window.setTimeout(() => {
			button.removeAttribute('data-copied');
			button.removeAttribute('data-failed');
			if (tip) tip.textContent = '';
		}, 2000),
	);
}

async function runCopy(button: HTMLElement, target: HTMLElement) {
	const raw =
		target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement
			? target.value
			: target.innerText || target.textContent || '';
	const text = raw.trim();
	if (!text) return;

	try {
		await navigator.clipboard.writeText(text);
		reportCopyResult(button, true);
	} catch {
		reportCopyResult(button, false);
	}
}

function ensureGlobalCopyListeners() {
	if (listenersRegistered || typeof window === 'undefined') return;
	listenersRegistered = true;

	// Register strictly one path (Invoker Commands OR click fallback) so clicks never copy twice
	if ('CommandEvent' in window) {
		document.addEventListener(
			'command',
			(rawEvent) => {
				const event = rawEvent as CommandLikeEvent;
				if (!event.command?.startsWith('--copy')) return;
				const button = event.source;
				const target = event.target;
				if (button instanceof HTMLElement && target instanceof HTMLElement) {
					void runCopy(button, target);
				}
			},
			true,
		);
	} else {
		document.addEventListener('click', (event) => {
			if (event.defaultPrevented) return;
			const origin = event.target;
			if (!(origin instanceof Element)) return;
			const button = origin.closest<HTMLElement>('button[command^="--copy"]');
			if (!button) return;
			const targetId = button.getAttribute('commandfor');
			if (!targetId) return;
			const target = document.getElementById(targetId);
			if (target) void runCopy(button, target);
		});
	}
}

interface CopyButtonProps {
	/** Text to copy when targetId is not provided */
	text?: string;
	/** Existing DOM id whose text should be copied */
	targetId?: string;
	/** Visible button label; omit for icon-only button */
	label?: string;
	/** Required when icon-only so screen readers have an accessible name */
	ariaLabel?: string;
	className?: string;
	tipAlign?: 'center' | 'right' | 'top';
}

export default function CopyButton({
	text,
	targetId,
	label,
	ariaLabel,
	className = '',
	tipAlign = 'center',
}: CopyButtonProps) {
	const generatedId = useId();
	const resolvedTargetId = targetId ?? `copy-src-${generatedId}`;

	useEffect(() => {
		ensureGlobalCopyListeners();
	}, []);

	const invokerAttrs = {
		command: '--copy',
		commandfor: resolvedTargetId,
	} as Record<string, string>;

	const tipPosition =
		tipAlign === 'top'
			? '-top-9 left-1/2 -translate-x-1/2'
			: tipAlign === 'right'
				? 'top-full right-0 mt-2'
				: 'top-full left-1/2 mt-2 -translate-x-1/2';

	return (
		<span className='relative inline-flex items-center'>
			{!targetId && text ? (
				<span id={resolvedTargetId} className='sr-only'>
					{text}
				</span>
			) : null}
			<button
				type='button'
				aria-label={label ? undefined : (ariaLabel ?? 'Copy text')}
				className={`copy-button group inline-flex min-h-6 min-w-6 cursor-pointer items-center justify-center gap-2 transition-colors ${className}`}
				{...invokerAttrs}
			>
				{label ? <span>{label}</span> : null}
				<span className='relative inline-flex h-3.5 w-3.5 items-center justify-center'>
					<CopyIcon className='h-3.5 w-3.5 transition-opacity duration-150 group-data-[copied]:opacity-0' />
					<CheckIcon className='absolute inset-0 h-3.5 w-3.5 text-emerald-400 opacity-0 transition-opacity duration-150 group-data-[copied]:opacity-100' />
				</span>
			</button>
			<span
				role='status'
				className={`copy-tip pointer-events-none absolute z-30 whitespace-nowrap rounded-full border border-border-strong bg-surface-elevated px-2.5 py-1 text-xs font-medium tracking-wide text-foreground shadow-lg ${tipPosition}`}
			/>
		</span>
	);
}

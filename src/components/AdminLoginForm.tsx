/** @format */

'use client';

import { loginAdminAction, type AuthActionState } from '@/app/admin/actions';
import { useActionState, useState } from 'react';
import { GamepadIcon } from './Icons';

const INITIAL_STATE: AuthActionState = {};

export default function AdminLoginForm() {
	const [state, formAction, isPending] = useActionState(
		loginAdminAction,
		INITIAL_STATE,
	);
	const [showPassword, setShowPassword] = useState(false);

	return (
		<div className='mx-auto flex min-h-[70dvh] w-full max-w-md flex-col justify-center px-5 py-16'>
			<div className='rounded-3xl border border-border-strong bg-surface/85 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.2)] backdrop-blur-xl sm:p-8'>
				<div className='mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-accent uppercase'>
					<GamepadIcon className='h-3.5 w-3.5' />
					<span>Game Vault Admin</span>
				</div>

				<h1
					id='admin-login-heading'
					className='font-display text-3xl font-bold tracking-tight text-foreground'
				>
					Unlock Vault
				</h1>
				<p className='mt-2 text-sm leading-relaxed text-muted'>
					Sign in with your <code className='text-foreground'>ADMIN_PASSWORD</code>{' '}
					to add, grade, or update games in MongoDB.
				</p>

				<form
					action={formAction}
					aria-labelledby='admin-login-heading'
					className='mt-6 flex flex-col gap-5'
				>
					<div className='flex flex-col gap-1.5'>
						<div className='flex items-center justify-between gap-2'>
							<label
								htmlFor='admin-password'
								className='text-xs font-semibold tracking-wide text-foreground'
							>
								Admin Password <span aria-hidden='true'>*</span>
							</label>
							<button
								type='button'
								aria-pressed={showPassword}
								aria-describedby='admin-password-toggle-note'
								onClick={() => setShowPassword((prev) => !prev)}
								className='cursor-pointer rounded-md px-2 py-0.5 text-xs font-medium text-muted transition-colors hover:text-foreground'
							>
								{showPassword ? 'Hide' : 'Show'}
							</button>
							<span id='admin-password-toggle-note' className='sr-only'>
								Toggling reveals your password on screen.
							</span>
						</div>

						<input
							id='admin-password'
							name='password'
							type={showPassword ? 'text' : 'password'}
							required
							autoComplete='current-password'
							enterKeyHint='done'
							aria-invalid={state.error ? 'true' : 'false'}
							aria-describedby={state.error ? 'admin-login-error' : undefined}
							placeholder='Enter password'
							className='admin-input min-h-[48px] w-full rounded-xl border border-border-strong bg-background/90 px-3.5 text-base text-foreground placeholder:text-subtle focus:border-accent focus:outline-none'
						/>
					</div>

					<div role='alert' aria-live='polite' className='min-h-5'>
						{state.error ? (
							<p
								id='admin-login-error'
								className='text-xs font-medium text-accent'
							>
								Error: {state.error}
							</p>
						) : null}
					</div>

					<button
						type='submit'
						disabled={isPending}
						className='min-h-[48px] w-full cursor-pointer rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent shadow-md transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60'
					>
						{isPending ? 'Unlocking...' : 'Sign in to Vault'}
					</button>
				</form>
			</div>
		</div>
	);
}

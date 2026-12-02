'use client';

import { useState } from 'react';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';

export function LoginPasswordField({
  password,
  onPasswordChange,
}: {
  readonly password: string;
  readonly onPasswordChange: (password: string) => void;
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div>
      <label
        htmlFor='password'
        className='mb-2 block text-xs font-bold text-ink'
      >
        Password
      </label>
      <div className='relative'>
        <LockKeyhole
          className='pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-faint'
          aria-hidden='true'
        />
        <input
          id='password'
          type={showPassword ? 'text' : 'password'}
          required
          minLength={6}
          autoComplete='current-password'
          value={password}
          onChange={(event) => onPasswordChange(event.target.value)}
          placeholder='At least 6 characters'
          className='h-12 w-full rounded-2xl border border-black/6 bg-white pl-11 pr-12 text-sm text-ink outline-none transition-shadow focus:border-brand/30 focus:ring-4 focus:ring-brand/10'
        />
        <button
          type='button'
          onClick={() => setShowPassword((visible) => !visible)}
          className='absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-surface active:bg-pastel-stone'
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          aria-pressed={showPassword}
        >
          {showPassword ? (
            <EyeOff className='size-4' aria-hidden='true' />
          ) : (
            <Eye className='size-4' aria-hidden='true' />
          )}
        </button>
      </div>
    </div>
  );
}

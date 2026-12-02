'use client';

import { LoaderCircle } from 'lucide-react';
import { useLogin } from '@/hooks/use-login';
import { LoginEmailField } from '@/components/auth/login-email-field';
import { LoginPasswordField } from '@/components/auth/login-password-field';

export function LoginForm() {
  const {
    email,
    setEmail,
    password,
    setPassword,
    loading,
    error,
    handleSubmit,
  } = useLogin();

  return (
    <div className='rounded-4xl border border-black/4 bg-surface p-4 shadow-[0_18px_50px_-32px_rgba(0,0,0,0.35)] sm:p-5'>
      <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
        <LoginEmailField email={email} onEmailChange={setEmail} />
        <LoginPasswordField
          password={password}
          onPasswordChange={setPassword}
        />

        {error && (
          <p
            role='alert'
            className='rounded-2xl border border-red-200 bg-pastel-rose px-3 py-3 text-xs font-semibold leading-5 text-red-900'
          >
            {error}
          </p>
        )}

        <button
          type='submit'
          disabled={loading}
          className='mt-1 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-chip bg-brand text-sm font-bold text-white shadow-[0_10px_20px_-10px_rgba(37,99,255,0.8)] transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50'
        >
          {loading && (
            <LoaderCircle className='size-4 animate-spin' aria-hidden='true' />
          )}
          {loading ? 'Please wait…' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}

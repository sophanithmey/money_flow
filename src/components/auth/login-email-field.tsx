import { Mail } from 'lucide-react';

export function LoginEmailField({
  email,
  onEmailChange,
}: {
  readonly email: string;
  readonly onEmailChange: (email: string) => void;
}) {
  return (
    <div>
      <label htmlFor='email' className='mb-2 block text-xs font-bold text-ink'>
        Email address
      </label>
      <div className='relative'>
        <Mail
          className='pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-faint'
          aria-hidden='true'
        />
        <input
          id='email'
          type='email'
          required
          autoComplete='email'
          value={email}
          onChange={(event) => onEmailChange(event.target.value)}
          placeholder='you@example.com'
          className='h-12 w-full rounded-2xl border border-black/6 bg-white pl-11 pr-4 text-sm text-ink outline-none transition-shadow focus:border-brand/30 focus:ring-4 focus:ring-brand/10'
        />
      </div>
    </div>
  );
}

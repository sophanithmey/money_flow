'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Ellipsis, X } from 'lucide-react';
import { MORE_NAV_ITEMS, NAV_ITEMS } from '@/config/navigation';
import { cn } from '@/lib/cn';

function isPathActive(pathname: string, href: string) {
  return pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
}

export function BottomNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (moreOpen && !dialog.open) {
      dialog.showModal();
    } else if (!moreOpen && dialog.open) {
      dialog.close();
    }
  }, [moreOpen]);

  if (pathname === '/login') return null;

  return (
    <>
      <nav
        aria-label='Main'
        className='fixed inset-x-0 bottom-0 z-30 px-3 pb-safe-bottom'
      >
        <ul className='mx-auto mb-2 flex max-w-app items-stretch rounded-card border border-black/8 bg-white/85 p-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.12)] backdrop-blur-2xl backdrop-saturate-150'>
          {NAV_ITEMS.map((item) => {
            const active = isPathActive(pathname, item.href);
            const Icon = item.icon;

            return (
              <li key={item.href} className='flex min-w-0 flex-1'>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 transition-transform duration-150 active:scale-95',
                    active ? 'bg-brand/8 text-brand' : 'text-ink-soft',
                  )}
                >
                  <Icon
                    aria-hidden='true'
                    className={cn(
                      'size-5',
                      active ? 'stroke-[2.2]' : 'stroke-[1.7]',
                    )}
                  />
                  <span
                    className={cn(
                      'text-[10px] leading-3 tracking-tight',
                      active ? 'font-bold text-brand' : 'font-medium',
                    )}
                  >
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}

          <li className='flex min-w-0 flex-1'>
            <button
              type='button'
              aria-label='More navigation options'
              aria-controls='more-navigation'
              aria-expanded={moreOpen}
              aria-current={
                MORE_NAV_ITEMS.some((item) => isPathActive(pathname, item.href))
                  ? 'page'
                  : undefined
              }
              onClick={() => setMoreOpen(true)}
              className={cn(
                'flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 transition-transform duration-150 active:scale-95',
                MORE_NAV_ITEMS.some((item) => isPathActive(pathname, item.href))
                  ? 'bg-brand/8 text-brand'
                  : 'text-ink-soft',
              )}
            >
              <Ellipsis className='size-5' aria-hidden='true' />
              <span className='text-[10px] leading-3 font-medium tracking-tight'>
                More
              </span>
            </button>
          </li>
        </ul>
      </nav>

      <dialog
        ref={dialogRef}
        id='more-navigation'
        aria-labelledby='more-navigation-title'
        onClose={() => setMoreOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setMoreOpen(false);
        }}
        className='fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-ink backdrop:bg-black/35'
      >
        <section className='absolute inset-x-0 bottom-0 mx-auto max-w-app rounded-t-3xl bg-white px-5 pt-4 pb-safe-bottom shadow-2xl'>
          <div className='mb-4 flex items-center justify-between'>
            <div>
              <h2
                id='more-navigation-title'
                className='text-base font-bold text-ink'
              >
                More
              </h2>
              <p className='text-xs text-ink-soft'>
                Other parts of your account
              </p>
            </div>
            <button
              type='button'
              aria-label='Close menu'
              onClick={() => setMoreOpen(false)}
              className='flex size-10 items-center justify-center rounded-full bg-surface text-ink-soft'
            >
              <X className='size-4' aria-hidden='true' />
            </button>
          </div>

          <ul className='flex flex-col gap-2 pb-4'>
            {MORE_NAV_ITEMS.map((item) => {
              const active = isPathActive(pathname, item.href);
              const Icon = item.icon;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMoreOpen(false)}
                    className={cn(
                      'flex min-h-12 items-center gap-3 rounded-2xl px-4 text-sm font-semibold transition-colors',
                      active ? 'bg-brand/8 text-brand' : 'bg-surface text-ink',
                    )}
                  >
                    <Icon className='size-5' aria-hidden='true' />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </dialog>
    </>
  );
}

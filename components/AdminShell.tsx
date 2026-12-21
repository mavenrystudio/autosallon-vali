'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { LayoutDashboard, LogOut, Menu, Car, Inbox, Type, X, Settings, Star } from 'lucide-react';
import { signOut } from 'next-auth/react';

const links = [
  { href: '/admin', label: 'Pamje', icon: LayoutDashboard, exact: true },
  { href: '/admin/veturat', label: 'Veturat', icon: Car, exact: false },
  { href: '/admin/featured', label: 'Faqja kryesore', icon: Star, exact: false, adminOnly: true },
  { href: '/admin/inquiries', label: 'Kërkesat', icon: Inbox, exact: false },
  { href: '/admin/settings', label: 'Cilësimet', icon: Settings, exact: false, adminOnly: true },
  // Only the administrator account may rewrite page wording.
  { href: '/admin/teksti', label: 'Teksti', icon: Type, exact: false, adminOnly: true },
];

export function AdminShell({ children, isAdmin }: { children: React.ReactNode; isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  const visibleLinks = links.filter((link) => !link.adminOnly || isAdmin);
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = drawerRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!drawerRef.current?.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    mediaQuery.addEventListener('change', closeOnDesktop);
    return () => mediaQuery.removeEventListener('change', closeOnDesktop);
  }, []);

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const nav = (
    <nav aria-label="Navigacioni i administrimit" className="flex flex-col gap-1">
      {visibleLinks.map((link) => {
        const Icon = link.icon;
        const active = isActive(link.href, link.exact);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setOpen(false)}
            aria-current={active ? 'page' : undefined}
            className={`inline-flex min-h-11 items-center gap-3 px-3 text-[12px] tracking-[0.16em] uppercase transition-colors ${
              active ? 'bg-ivory/5 text-champagne' : 'text-muted hover:text-ivory'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );

  const signOutButton = (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: '/admin/login' })}
      className="inline-flex min-h-11 w-full items-center gap-3 px-3 text-[12px] tracking-[0.16em] uppercase text-muted transition-colors hover:text-champagne"
    >
      <LogOut className="h-4 w-4 shrink-0" aria-hidden />
      Dil
    </button>
  );

  return (
    <div className="min-h-screen bg-ink">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-ivory/10 bg-surface lg:flex">
        <Link href="/admin" className="flex items-center gap-3 border-b border-ivory/10 px-6 py-6">
          <img
            src="/images/branding/wordmark.png"
            width={600}
            height={174}
            alt="Auto Salloni VALI"
            className="h-7 w-auto"
          />
        </Link>
        <div className="flex-1 overflow-y-auto px-3 py-6">{nav}</div>
        <div className="border-t border-ivory/10 p-3 pb-14">{signOutButton}</div>
      </aside>

      <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-ivory/10 bg-surface pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] lg:hidden">
        <Link href="/admin" className="flex min-h-11 items-center">
          <img
            src="/images/branding/wordmark.png"
            width={600}
            height={174}
            alt="Auto Salloni VALI"
            className="h-7 w-auto"
          />
        </Link>
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="admin-drawer"
          aria-label="Hap menunë e administrimit"
          className="inline-flex h-11 w-11 items-center justify-center text-ivory"
        >
          <Menu className="h-5 w-5" aria-hidden />
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              aria-label="Mbyll menunë"
              onClick={() => setOpen(false)}
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
              className="fixed inset-0 z-50 bg-ink/75 lg:hidden"
            />
            <motion.div
              ref={drawerRef}
              id="admin-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Navigacioni i administrimit"
              initial={reduceMotion ? false : { x: '-100%' }}
              animate={{ x: 0 }}
              exit={reduceMotion ? undefined : { x: '-100%' }}
              transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-[60] flex w-[min(18rem,85vw)] flex-col border-r border-ivory/10 bg-surface pl-[env(safe-area-inset-left)] lg:hidden"
            >
              <div className="flex h-16 items-center justify-between border-b border-ivory/10 px-4">
                <span className="eyebrow">Administrimi</span>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Mbyll menunë"
                  className="inline-flex h-11 w-11 items-center justify-center text-ivory"
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-3 py-5">{nav}</div>
              <div className="border-t border-ivory/10 p-3 pb-[max(3.5rem,env(safe-area-inset-bottom))]">{signOutButton}</div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="lg:pl-64">
        <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-14">{children}</main>
      </div>
    </div>
  );
}

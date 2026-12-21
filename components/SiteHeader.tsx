'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, MapPin, Menu, MessageCircle, Phone, X } from 'lucide-react';
import type { Contact } from '@/lib/inventory';
import { telHref, whatsappHref } from '@/lib/format';
import { getMessages, localizeHref, type Locale } from '@/lib/i18n';

export function SiteHeader({ contact, locale }: { contact: Contact; locale: Locale }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const reduceMotion = useReducedMotion();
  const copy = getMessages(locale);
  const languageOptions = contact.availableLanguages ?? ['sq', 'en'];
  const showLanguageSwitcher = languageOptions.length > 1;
  const search = searchParams.toString();
  const currentPath = `${pathname}${search ? `?${search}` : ''}`;

  const nav = [
    { href: localizeHref('/veturat', locale), label: copy.navInventory },
    { href: localizeHref('/rreth-nesh', locale), label: copy.navAbout },
    { href: localizeHref('/sherbimet', locale), label: copy.navServices },
    { href: localizeHref('/kontakt', locale), label: copy.navContact },
  ];

  const stripLocale = (href: string) => href.replace(/^\/en(?=\/|$)/, '') || '/';
  const current = stripLocale(pathname);
  const isActive = (href: string) => {
    if (href.includes('#')) return false;
    const path = stripLocale(href.split('#')[0]);
    return path === '/' ? current === '/' : current.startsWith(path);
  };

  const navClass = (active: boolean) =>
    `relative inline-flex min-h-11 items-center text-[13px] tracking-[0.14em] uppercase transition-colors duration-300 after:absolute after:bottom-1.5 after:left-0 after:h-px after:bg-champagne after:transition-all after:duration-300 after:content-[''] ${
      active ? 'text-ivory after:w-full' : 'text-ivory/65 after:w-0 hover:text-champagne hover:after:w-full'
    }`;

  const englishHref = localizeHref(currentPath, 'en');
  const albanianHref = localizeHref(currentPath, 'sq');
  const mobileNav = [{ href: localizeHref('/', locale), label: copy.navHome }, ...nav];
  const langLink =
    'inline-flex min-h-11 min-w-11 items-center justify-center text-[12px] tracking-[0.12em] transition-colors active:opacity-80';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }

      if (event.key !== 'Tab') return;
      const focusable = menuRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (!focusable?.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!menuRef.current?.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      triggerRef.current?.focus();
    };
  }, [open]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)');
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    mediaQuery.addEventListener('change', closeOnDesktop);
    return () => mediaQuery.removeEventListener('change', closeOnDesktop);
  }, []);

  const isHome = current === '/';

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          scrolled || !isHome
            ? 'border-b border-ivory/10 bg-ink/95 backdrop-blur-md'
            : 'border-b border-transparent bg-gradient-to-b from-ink/95 via-ink/65 to-transparent'
        }`}
      >
        <div className="inset-x-menu mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 md:h-20 md:px-6 lg:px-12">
          <Link
            href={localizeHref('/', locale)}
            aria-label={locale === 'en' ? 'Auto Salloni VALI — home page' : 'Auto Salloni VALI — faqja kryesore'}
            className="inline-flex min-h-11 shrink-0 items-center"
          >
            <img
              src="/images/branding/wordmark.png"
              width={600}
              height={174}
              alt="Auto Salloni VALI"
              className="h-7 w-auto sm:h-8 lg:h-10"
            />
          </Link>

          <nav aria-label={locale === 'en' ? 'Main navigation' : 'Navigacioni kryesor'} className="hidden items-center gap-8 md:flex lg:gap-10">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={navClass(isActive(item.href))}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-4 md:flex xl:gap-6">
            <div role="group" className={`${showLanguageSwitcher ? 'flex' : 'hidden'} items-center gap-1 text-[12px] tracking-[0.12em]`} aria-label={copy.language}>
              <Link
                href={albanianHref}
                aria-label={locale === 'en' ? 'Albanian' : 'Shqip'}
                aria-current={locale === 'sq' ? 'page' : undefined}
                className={`${langLink} ${locale === 'sq' ? 'text-ivory' : 'text-muted hover:text-ivory'}`}
              >
                AL
              </Link>
              <span aria-hidden className="text-muted/60">/</span>
              <Link
                href={englishHref}
                aria-label="English"
                aria-current={locale === 'en' ? 'page' : undefined}
                className={`${langLink} ${locale === 'en' ? 'text-ivory' : 'text-muted hover:text-ivory'}`}
              >
                EN
              </Link>
            </div>
            <a
              href={telHref(contact.phone)}
              className="hidden min-h-11 items-center gap-2 text-[13px] tracking-[0.06em] text-ivory/80 transition-colors duration-300 hover:text-champagne xl:inline-flex"
            >
              <Phone className="h-3.5 w-3.5 text-champagne" aria-hidden />
              {contact.phoneDisplay}
            </a>
            <a
              href={whatsappHref(contact.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-11 items-center justify-center border border-ivory/25 px-5 text-[12px] tracking-[0.2em] uppercase text-ivory transition-colors duration-300 hover:border-champagne hover:text-champagne lg:inline-flex"
            >
              WhatsApp
            </a>
          </div>

          <div className="flex items-center gap-0.5 sm:gap-2 md:hidden">
            <div role="group" className={`${showLanguageSwitcher ? 'flex' : 'hidden'} items-center text-[12px] tracking-[0.12em]`} aria-label={copy.language}>
              <Link
                href={albanianHref}
                aria-label={locale === 'en' ? 'Albanian' : 'Shqip'}
                aria-current={locale === 'sq' ? 'page' : undefined}
                className={`${langLink} ${locale === 'sq' ? 'font-medium text-champagne' : 'text-muted'}`}
              >
                AL
              </Link>
              <span aria-hidden className="text-ivory/25">/</span>
              <Link
                href={englishHref}
                aria-label="English"
                aria-current={locale === 'en' ? 'page' : undefined}
                className={`${langLink} ${locale === 'en' ? 'font-medium text-champagne' : 'text-muted'}`}
              >
                EN
              </Link>
            </div>

            <a
              href={telHref(contact.phone)}
              aria-label={`${copy.callNow}: ${contact.phoneDisplay}`}
              className="inline-flex h-11 w-11 items-center justify-center text-champagne transition-colors active:bg-surface"
            >
              <Phone className="h-[18px] w-[18px]" aria-hidden />
            </a>

            <button
              ref={triggerRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={locale === 'en' ? 'Open menu' : 'Hap menunë'}
              className="inline-flex h-11 w-11 items-center justify-center border border-ivory/15 bg-surface/80 text-ivory transition-colors active:border-champagne active:text-champagne"
            >
              <Menu className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              aria-hidden
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.25 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[58] bg-ink/80 backdrop-blur-sm md:hidden"
            />
            <motion.div
              ref={menuRef}
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label={locale === 'en' ? 'Mobile navigation' : 'Navigacioni celular'}
              initial={reduceMotion ? false : { x: '100%' }}
              animate={{ x: 0 }}
              exit={reduceMotion ? undefined : { x: '100%' }}
              transition={{ duration: reduceMotion ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="inset-x-menu fixed inset-y-0 right-0 z-[60] flex w-full max-w-md flex-col justify-between overflow-y-auto overscroll-contain border-l border-ivory/10 bg-ink pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] md:hidden"
            >
              <div>
                <div className="flex h-14 items-center justify-between border-b border-ivory/10 pb-3">
                  <Link
                    href={localizeHref('/', locale)}
                    onClick={() => setOpen(false)}
                    className="inline-flex min-h-11 items-center"
                  >
                    <img
                      src="/images/branding/wordmark.png"
                      width={600}
                      height={174}
                      alt="Auto Salloni VALI"
                      className="h-7 w-auto"
                    />
                  </Link>

                  <div className="flex items-center gap-2">
                    <div role="group" className="flex items-center border border-ivory/10 bg-surface text-[12px] tracking-[0.12em]" aria-label={copy.language}>
                      <Link
                        href={albanianHref}
                        aria-label={locale === 'en' ? 'Albanian' : 'Shqip'}
                        aria-current={locale === 'sq' ? 'page' : undefined}
                        onClick={() => setOpen(false)}
                        className={`inline-flex min-h-11 min-w-11 items-center justify-center ${
                          locale === 'sq' ? 'bg-ivory/10 font-medium text-champagne' : 'text-muted'
                        }`}
                      >
                        AL
                      </Link>
                      <Link
                        href={englishHref}
                        aria-label="English"
                        aria-current={locale === 'en' ? 'page' : undefined}
                        onClick={() => setOpen(false)}
                        className={`inline-flex min-h-11 min-w-11 items-center justify-center ${
                          locale === 'en' ? 'bg-ivory/10 font-medium text-champagne' : 'text-muted'
                        }`}
                      >
                        EN
                      </Link>
                    </div>
                    <button
                      ref={closeRef}
                      type="button"
                      onClick={() => setOpen(false)}
                      aria-label={locale === 'en' ? 'Close menu' : 'Mbyll menunë'}
                      className="inline-flex h-11 w-11 items-center justify-center border border-ivory/15 bg-surface text-ivory transition-colors active:border-champagne active:text-champagne"
                    >
                      <X className="h-5 w-5" aria-hidden />
                    </button>
                  </div>
                </div>

                <nav aria-label={locale === 'en' ? 'Main navigation' : 'Navigacioni kryesor'} className="mt-6 flex flex-col divide-y divide-ivory/10 border-b border-ivory/10">
                  {mobileNav.map((item, i) => {
                    const active = isActive(item.href);
                    return (
                      <motion.div
                        key={item.href}
                        initial={reduceMotion ? false : { opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: reduceMotion ? 0 : 0.35,
                          delay: reduceMotion ? 0 : 0.04 * i,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? 'page' : undefined}
                          className={`group flex min-h-[60px] items-center justify-between gap-4 py-3 transition-colors active:bg-surface ${
                            active ? 'text-champagne' : 'text-ivory'
                          }`}
                        >
                          <span className="flex items-center gap-3.5">
                            <span
                              aria-hidden
                              className={`h-1.5 w-1.5 rounded-full transition-colors ${
                                active ? 'bg-champagne' : 'bg-ivory/20 group-hover:bg-bronze'
                              }`}
                            />
                            <span className="font-display text-3xl font-light tracking-tight">{item.label}</span>
                          </span>
                          <ArrowRight
                            className={`h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1 ${
                              active ? 'text-champagne' : 'text-muted'
                            }`}
                            aria-hidden
                          />
                        </Link>
                      </motion.div>
                    );
                  })}
                </nav>
              </div>

              <div className="mt-8 space-y-4 border-t border-ivory/10 pt-6">
                <p className="eyebrow text-bronze">{copy.directContactHeading}</p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <a
                    href={telHref(contact.phone)}
                    className="inline-flex min-h-12 items-center justify-center gap-2.5 bg-ivory px-5 text-[12px] font-medium tracking-[0.18em] uppercase text-ink transition-colors hover:bg-champagne active:bg-champagne"
                  >
                    <Phone className="h-4 w-4 shrink-0" aria-hidden />
                    {contact.phoneDisplay}
                  </a>
                  <a
                    href={whatsappHref(contact.whatsapp)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-2.5 border border-bronze/50 bg-surface px-5 text-[12px] tracking-[0.18em] uppercase text-champagne transition-colors hover:border-champagne active:bg-raised"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden />
                    WhatsApp
                  </a>
                </div>
                <p className="flex items-center gap-2 pt-1 text-xs text-muted">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-bronze" aria-hidden />
                  <span>{contact.location}</span>
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

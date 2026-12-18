'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type TouchEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { VehicleImage } from './VehicleImage';
import type { VehicleImage as VehicleImageData } from '@/lib/inventory';
import { getMessages, type Locale } from '@/lib/i18n';

const MAIN_SIZES = '(min-width: 1280px) 890px, (min-width: 1024px) 58vw, 100vw';

export function VehicleGallery({ images, name, locale }: { images: VehicleImageData[]; name: string; locale: Locale }) {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const count = images.length;
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const strip = useRef<HTMLDivElement | null>(null);
  const enlargeButton = useRef<HTMLButtonElement | null>(null);
  const closeButton = useRef<HTMLButtonElement | null>(null);
  const opened = useRef(false);
  const reduceMotion = useReducedMotion();
  const copy = getMessages(locale);

  const step = useCallback((delta: number) => setIndex((i) => (i + delta + count) % count), [count]);
  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };
  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || count < 2) return;

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) > 42 && Math.abs(deltaX) > Math.abs(deltaY)) {
      step(deltaX < 0 ? 1 : -1);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'Escape') setLightbox(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step]);

  useEffect(() => {
    document.body.style.overflow = lightbox ? 'hidden' : '';
    if (lightbox) {
      opened.current = true;
      closeButton.current?.focus();
    } else if (opened.current) {
      enlargeButton.current?.focus();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [lightbox]);

  useEffect(() => {
    const thumb = strip.current?.children[index];
    if (thumb instanceof HTMLElement) {
      thumb.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }, [index, reduceMotion]);

  /** The dialog floats above the page, so Tab has nowhere sensible to go past its own buttons. */
  const trapFocus = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') return;
    const buttons = event.currentTarget.querySelectorAll('button');
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    if (!first || !last) return;
    const active = document.activeElement;
    const outside = !event.currentTarget.contains(active);
    if (event.shiftKey && (active === first || outside)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || outside)) {
      event.preventDefault();
      first.focus();
    }
  };

  if (count === 0) return null;

  const progressPct = ((index + 1) / count) * 100;

  return (
    <>
      <div
        className="relative touch-pan-y overflow-hidden border border-ivory/10 bg-surface"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => { touchStart.current = null; }}
      >
        <div className="aspect-4/3">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={index}
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.3, ease: 'easeOut' }}
              className="h-full w-full"
            >
              <VehicleImage
                image={images[index]}
                sizes={MAIN_SIZES}
                priority={index === 0}
                className="h-full w-full object-cover"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink/70 via-ink/25 to-transparent"
        />

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label={copy.previousPhoto}
              className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-ivory/15 bg-ink/75 text-ivory backdrop-blur-sm transition-colors hover:border-champagne hover:text-champagne active:scale-95 sm:left-4"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label={copy.nextPhoto}
              className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-ivory/15 bg-ink/75 text-ivory backdrop-blur-sm transition-colors hover:border-champagne hover:text-champagne active:scale-95 sm:right-4"
            >
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => setLightbox(true)}
          ref={enlargeButton}
          aria-label={copy.enlargePhoto}
          className="absolute bottom-3 right-3 inline-flex h-11 w-11 items-center justify-center border border-ivory/15 bg-ink/75 text-ivory backdrop-blur-sm transition-colors hover:border-champagne hover:text-champagne active:scale-95 sm:bottom-4 sm:right-4"
        >
          <Maximize2 className="h-4 w-4" aria-hidden />
        </button>

        <p aria-live="polite" className="pointer-events-none absolute bottom-3 left-3 border border-ivory/15 bg-ink/75 px-3 py-1.5 text-[11px] tabular-nums tracking-[0.2em] uppercase text-ivory/90 backdrop-blur-sm sm:bottom-4 sm:left-4">
          {index + 1} / {count}
        </p>

        {count > 1 && (
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-ivory/15">
            <div
              className="h-full bg-gradient-to-r from-bronze to-champagne transition-[width] duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}
      </div>

      {count > 1 && (
        <div ref={strip} className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-1 sm:mt-4 sm:gap-3">
          {images.map((image, i) => (
            <button
              key={image.file}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${locale === 'en' ? 'View photo' : 'Shiko fotografinë'} ${i + 1} ${locale === 'en' ? 'of' : 'të'} ${name}`}
              aria-current={i === index}
              className={`relative h-16 w-24 shrink-0 overflow-hidden bg-surface transition-all sm:h-20 sm:w-27 ${
                i === index ? 'border border-champagne opacity-100' : 'border border-transparent opacity-50 hover:opacity-90'
              }`}
            >
              <VehicleImage image={image} sizes="108px" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {lightbox && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${copy.galleryDialog} ${name}`}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.25 }}
            onKeyDown={trapFocus}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            onTouchCancel={() => { touchStart.current = null; }}
            className="inset-x-menu fixed inset-0 z-[70] flex touch-pan-y items-center justify-center bg-ink/95 py-4 lg:py-12"
          >
            <button
              type="button"
              onClick={() => setLightbox(false)}
              ref={closeButton}
              aria-label={copy.close}
              className="absolute right-[max(1rem,env(safe-area-inset-right))] top-[max(1rem,env(safe-area-inset-top))] z-10 inline-flex h-11 w-11 items-center justify-center border border-ivory/15 bg-surface/80 text-ivory transition-colors hover:border-champagne hover:text-champagne active:scale-95 lg:right-8 lg:top-8"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label={copy.previousPhoto}
                  className="absolute left-[max(0.75rem,env(safe-area-inset-left))] top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-ivory/15 bg-surface/80 text-ivory transition-colors hover:border-champagne hover:text-champagne active:scale-95 lg:left-8"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label={copy.nextPhoto}
                  className="absolute right-[max(0.75rem,env(safe-area-inset-right))] top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-ivory/15 bg-surface/80 text-ivory transition-colors hover:border-champagne hover:text-champagne active:scale-95 lg:right-8"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden />
                </button>
              </>
            )}

            <div className="max-h-full max-w-5xl px-2 sm:px-6">
              <VehicleImage
                image={images[index]}
                sizes="100vw"
                className="max-h-viewport-82 w-auto object-contain"
              />
              <p className="mt-4 text-center text-[12px] tabular-nums tracking-[0.2em] uppercase text-muted">
                {index + 1} / {count}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

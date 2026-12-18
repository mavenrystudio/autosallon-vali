'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { SORT_OPTIONS } from '@/lib/catalog';
import { getMessages, localizeHref, type Locale } from '@/lib/i18n';

const KEYS = [
  'q',
  'marka',
  'modeli',
  'status',
  'karburanti',
  'transmisioni',
  'vitiNga',
  'vitiDeri',
  'cmimiNga',
  'cmimiDeri',
  'kmDeri',
] as const;

type Key = (typeof KEYS)[number] | 'rendit';
type Draft = Record<Key, string>;

function fromParams(params: URLSearchParams): Draft {
  const draft = {} as Draft;
  for (const key of KEYS) draft[key] = params.get(key) ?? '';
  draft.rendit = params.get('rendit') ?? 'newest';
  return draft;
}

function toQuery(draft: Draft): string {
  const params = new URLSearchParams();
  for (const key of KEYS) if (draft[key]) params.set(key, draft[key]);
  if (draft.rendit && draft.rendit !== 'newest') params.set('rendit', draft.rendit);
  return params.toString();
}

interface Props {
  brands: string[];
  models: string[];
  fuels: string[];
  transmissions: string[];
  minYear: number;
  maxYear: number;
  locale: Locale;
}

export function CatalogFilters({ brands, models, fuels, transmissions, minYear, maxYear, locale }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [draft, setDraft] = useState<Draft>(() => fromParams(params));
  const current = toQuery(fromParams(params));
  const skipFirst = useRef(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);
  const copy = getMessages(locale);
  const sortLabels = {
    newest: copy.newest,
    'price-asc': copy.priceLow,
    'price-desc': copy.priceHigh,
    'year-desc': copy.yearNew,
    'year-asc': copy.yearOld,
  };
  const sheetCount = KEYS.filter((key) => key !== 'q' && Boolean(draft[key])).length;

  useEffect(() => {
    setDraft(fromParams(params));
  }, [params]);

  useEffect(() => {
    if (skipFirst.current) {
      skipFirst.current = false;
      return;
    }
    const next = toQuery(draft);
    if (next === current) return;
    const timer = setTimeout(() => {
      const path = next ? `/veturat?${next}` : '/veturat';
      startTransition(() => router.replace(localizeHref(path, locale), { scroll: false }));
    }, 350);
    return () => clearTimeout(timer);
  }, [draft, current, locale, router]);

  const set = (key: Key, value: string) => setDraft((d) => ({ ...d, [key]: value }));
  const active = KEYS.some((k) => draft[k]);

  const reset = () => setDraft({ ...fromParams(new URLSearchParams()), rendit: draft.rendit });
  const apply = () => {
    const next = toQuery(draft);
    if (next !== current) {
      const path = next ? `/veturat?${next}` : '/veturat';
      startTransition(() => router.replace(localizeHref(path, locale), { scroll: false }));
    }
    if (mobileOpen) {
      setMobileOpen(false);
    }
  };

  useEffect(() => {
    if (!mobileOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        mobileTriggerRef.current?.focus();
      }
      return;
    }

    wasOpenRef.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    mobileCloseRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!panelRef.current?.contains(document.activeElement)) {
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
  }, [mobileOpen]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileOpen(false);
    };
    mediaQuery.addEventListener('change', closeOnDesktop);
    return () => mediaQuery.removeEventListener('change', closeOnDesktop);
  }, []);

  const field = 'mt-2 w-full border border-ivory/15 bg-ink px-3.5 py-3 text-base text-ivory transition-colors focus:border-champagne';
  const selectField = 'mt-2 w-full border border-ivory/15 bg-ink py-3 pl-3.5 pr-10 text-base text-ivory transition-colors focus:border-champagne';
  const modelChoices =
    draft.modeli && !models.includes(draft.modeli) ? [...models, draft.modeli].sort() : models;

  return (
    <div className={`transition-opacity duration-300 ${isPending ? 'opacity-65' : ''}`}>
      {/* Mobile / Tablet quick search, filter sheet trigger & sort toolbar */}
      <div className="space-y-3 lg:hidden">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bronze" aria-hidden />
          <input
            id="f-q-mobile"
            type="search"
            aria-label={copy.search}
            value={draft.q}
            onChange={(e) => set('q', e.target.value)}
            placeholder={copy.searchPlaceholder}
            className="min-h-12 w-full border border-ivory/15 bg-surface/65 py-3 pl-10 pr-11 text-base text-ivory placeholder:text-muted/75 transition-colors focus:border-champagne"
          />
          {draft.q && (
            <button
              type="button"
              onClick={() => set('q', '')}
              aria-label={copy.clearFilters}
              className="absolute right-1 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center text-muted hover:text-ivory"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            ref={mobileTriggerRef}
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="catalog-filters"
            onClick={() => setMobileOpen((value) => !value)}
            className="inline-flex min-h-12 items-center justify-between gap-2 border border-ivory/15 bg-surface/65 px-3.5 text-sm text-ivory transition-colors active:border-champagne"
          >
            <span className="inline-flex items-center gap-2.5 truncate">
              <SlidersHorizontal className="h-4 w-4 shrink-0 text-champagne" aria-hidden />
              <span className="truncate">{copy.filterTitle}</span>
            </span>
            {sheetCount > 0 && (
              <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-champagne px-1.5 text-[11px] font-medium tabular-nums text-ink">
                {sheetCount}
              </span>
            )}
          </button>

          <select
            id="f-rendit-mobile"
            aria-label={copy.sort}
            value={draft.rendit}
            onChange={(e) => set('rendit', e.target.value)}
            className="min-h-12 w-full border border-ivory/15 bg-surface/65 py-2.5 pl-3.5 pr-9 text-sm text-ivory transition-colors focus:border-champagne"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {sortLabels[o.value]}
              </option>
            ))}
          </select>
        </div>

        {isPending && (
          <p aria-live="polite" className="text-xs text-bronze">
            {locale === 'en' ? 'Updating inventory…' : 'Duke përditësuar…'}
          </p>
        )}
      </div>

      {mobileOpen && (
        <button
          type="button"
          aria-label={copy.close}
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-50 bg-ink/80 backdrop-blur-xs lg:hidden"
        />
      )}

      <div
        ref={panelRef}
        id="catalog-filters"
        role={mobileOpen ? 'dialog' : undefined}
        aria-modal={mobileOpen ? true : undefined}
        aria-labelledby={mobileOpen ? 'catalog-filters-title' : undefined}
        className={`${mobileOpen ? 'inset-x-sheet fixed inset-x-0 bottom-0 z-[60] max-h-viewport-85 flex flex-col border-t border-bronze/40 bg-ink pt-5 pb-[calc(1.25rem_+_env(safe-area-inset-bottom))] shadow-[0_-24px_60px_rgba(0,0,0,0.85)]' : 'hidden'} lg:static lg:flex lg:max-h-none lg:flex-col lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
      >
        <div className="mb-5 flex items-center justify-between border-b border-ivory/10 pb-4 lg:hidden">
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-bronze">{copy.inventory}</p>
            <h2 id="catalog-filters-title" className="mt-1 font-display text-2xl text-ivory">{copy.filterTitle}</h2>
          </div>
          <button
            ref={mobileCloseRef}
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label={copy.close}
            className="inline-flex h-11 w-11 items-center justify-center border border-ivory/15 bg-surface/65 text-ivory active:border-champagne"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto lg:overflow-visible">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="hidden sm:col-span-2 lg:col-span-2 lg:block">
              <label htmlFor="f-q" className="eyebrow block">
                {copy.search}
              </label>
              <div className="relative mt-2">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
                <input
                  id="f-q"
                  type="search"
                  value={draft.q}
                  onChange={(e) => set('q', e.target.value)}
                  placeholder={copy.searchPlaceholder}
                  className={`${field} pl-10`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="f-marka" className="eyebrow block">
                {copy.brand}
              </label>
              <select
                id="f-marka"
                value={draft.marka}
                onChange={(e) => setDraft((d) => ({ ...d, marka: e.target.value, modeli: '' }))}
                className={selectField}
              >
                <option value="">{copy.allOptions}</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="f-modeli" className="eyebrow block">
                {copy.model}
              </label>
              <select id="f-modeli" value={draft.modeli} onChange={(e) => set('modeli', e.target.value)} className={selectField}>
                <option value="">{copy.allOptions}</option>
                {modelChoices.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="hidden lg:block">
              <label htmlFor="f-rendit" className="eyebrow block">
                {copy.sort}
              </label>
              <select id="f-rendit" value={draft.rendit} onChange={(e) => set('rendit', e.target.value)} className={selectField}>
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {sortLabels[o.value]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="f-status" className="eyebrow block">
                {copy.availability}
              </label>
              <select id="f-status" value={draft.status} onChange={(e) => set('status', e.target.value)} className={selectField}>
                <option value="">{copy.allOptions}</option>
                <option value="available">{copy.available}</option>
                <option value="reserved">{copy.reserved}</option>
                <option value="sold">{copy.sold}</option>
                <option value="unverified">{copy.unverified}</option>
              </select>
            </div>

            <div>
              <label htmlFor="f-karburanti" className="eyebrow block">
                {copy.fuel}
              </label>
              <select id="f-karburanti" value={draft.karburanti} onChange={(e) => set('karburanti', e.target.value)} className={selectField}>
                <option value="">{copy.allOptions}</option>
                {fuels.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="f-transmisioni" className="eyebrow block">
                {copy.transmission}
              </label>
              <select id="f-transmisioni" value={draft.transmisioni} onChange={(e) => set('transmisioni', e.target.value)} className={selectField}>
                <option value="">{copy.allOptions}</option>
                {transmissions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="f-viti-nga" className="eyebrow block">
                  {copy.yearFrom}
                </label>
                <input
                  id="f-viti-nga"
                  type="number"
                  inputMode="numeric"
                  min={minYear}
                  max={maxYear}
                  value={draft.vitiNga}
                  onChange={(e) => set('vitiNga', e.target.value)}
                  placeholder={String(minYear)}
                  className={field}
                />
              </div>
              <div>
                <label htmlFor="f-viti-deri" className="eyebrow block">
                  {copy.yearTo}
                </label>
                <input
                  id="f-viti-deri"
                  type="number"
                  inputMode="numeric"
                  min={minYear}
                  max={maxYear}
                  value={draft.vitiDeri}
                  onChange={(e) => set('vitiDeri', e.target.value)}
                  placeholder={String(maxYear)}
                  className={field}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="f-cmimi-nga" className="eyebrow block">
                  {copy.priceFrom}
                </label>
                <input
                  id="f-cmimi-nga"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={500}
                  value={draft.cmimiNga}
                  onChange={(e) => set('cmimiNga', e.target.value)}
                  className={field}
                />
              </div>
              <div>
                <label htmlFor="f-cmimi-deri" className="eyebrow block">
                  {copy.priceTo}
                </label>
                <input
                  id="f-cmimi-deri"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={500}
                  value={draft.cmimiDeri}
                  onChange={(e) => set('cmimiDeri', e.target.value)}
                  className={field}
                />
              </div>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="f-km" className="eyebrow block">
                {copy.mileageTo}
              </label>
              <input
                id="f-km"
                type="number"
                inputMode="numeric"
                min={0}
                step={10000}
                value={draft.kmDeri}
                onChange={(e) => set('kmDeri', e.target.value)}
                placeholder={copy.mileageExample}
                className={field}
              />
            </div>
          </div>
        </div>

        <div className="mt-5 flex shrink-0 items-stretch gap-3 border-t border-ivory/10 pt-4 lg:hidden">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 border border-ivory/25 px-3 text-center text-[12px] leading-tight tracking-[0.14em] uppercase text-ivory transition-colors hover:border-champagne hover:text-champagne disabled:opacity-40"
            disabled={!active}
          >
            <X className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {copy.resetFilters}
          </button>
          <button
            type="button"
            onClick={apply}
            className="inline-flex min-h-12 flex-1 items-center justify-center bg-ivory px-3 text-center text-[12px] leading-tight font-medium tracking-[0.14em] uppercase text-ink transition-colors hover:bg-champagne active:bg-champagne"
          >
            {copy.applyFilters}
          </button>
        </div>
      </div>
    </div>
  );
}

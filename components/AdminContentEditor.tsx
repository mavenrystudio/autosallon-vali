'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RotateCcw } from 'lucide-react';
import { PAGE_LABELS, type CopyPage } from '@/lib/content-keys';
import type { Locale } from '@/lib/i18n';

export interface CopyField {
  key: string;
  default: string;
  stored: string | null;
}

export interface CopyGroup {
  page: CopyPage;
  locale: Locale;
  fields: CopyField[];
}

const PAGES = Object.keys(PAGE_LABELS) as CopyPage[];
const LOCALES: { value: Locale; label: string }[] = [
  { value: 'sq', label: 'Shqip' },
  { value: 'en', label: 'English' },
];
const PREVIEW: Record<CopyPage, Record<Locale, string>> = {
  home: { sq: '/', en: '/en' },
  about: { sq: '/rreth-nesh', en: '/en/rreth-nesh' },
  services: { sq: '/sherbimet', en: '/en/sherbimet' },
  contact: { sq: '/kontakt', en: '/en/kontakt' },
};

const tab = (active: boolean) =>
  `inline-flex min-h-11 items-center px-4 text-[12px] tracking-[0.16em] uppercase transition-colors ${
    active ? 'bg-ivory text-ink' : 'border border-ivory/15 text-muted hover:border-champagne hover:text-ivory'
  }`;

export function AdminContentEditor({ groups }: { groups: CopyGroup[] }) {
  const router = useRouter();
  const [page, setPage] = useState<CopyPage>('home');
  const [locale, setLocale] = useState<Locale>('sq');
  // Keyed by page|locale|key so an unsaved edit survives switching tabs.
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const fields = groups.find((entry) => entry.page === page && entry.locale === locale)?.fields ?? [];

  const draftKey = (key: string) => `${page}|${locale}|${key}`;
  const current = (field: CopyField) => drafts[draftKey(field.key)] ?? field.stored ?? field.default;
  const isDirty = (field: CopyField) =>
    drafts[draftKey(field.key)] !== undefined && drafts[draftKey(field.key)] !== (field.stored ?? field.default);
  const dirtyCount = fields.filter(isDirty).length;

  async function save() {
    const values: Record<string, string> = {};
    for (const field of fields) {
      if (isDirty(field)) values[field.key] = current(field);
    }
    setBusy(true);
    setNotice(null);
    try {
      const response = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page, locale, values }),
      });
      const result = (await response.json()) as { saved?: number; cleared?: number; error?: string };
      const detail = typeof result.error === 'string' ? result.error : null;
      if (!response.ok) throw new Error(detail ?? 'Ruajtja dështoi.');
      setDrafts((previous) => {
        const next = { ...previous };
        for (const key of Object.keys(values)) delete next[draftKey(key)];
        return next;
      });
      const parts: string[] = [];
      if (result.saved) parts.push(`u ruajt ${result.saved} fushë`);
      if (result.cleared) parts.push(`u kthyen ${result.cleared} tek teksti i kodit`);
      setNotice({ kind: 'ok', text: parts.length ? `Përditësim: ${parts.join(' · ')}.` : 'Nuk kishte ndryshime.' });
      router.refresh();
    } catch (reason) {
      setNotice({ kind: 'error', text: reason instanceof Error ? reason.message : 'Ruajtja dështoi.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center gap-2">
        {PAGES.map((entry) => (
          <button key={entry} type="button" onClick={() => setPage(entry)} aria-pressed={page === entry} className={tab(page === entry)}>
            {PAGE_LABELS[entry]}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {LOCALES.map((entry) => (
          <button
            key={entry.value}
            type="button"
            onClick={() => setLocale(entry.value)}
            aria-pressed={locale === entry.value}
            className={tab(locale === entry.value)}
          >
            {entry.label}
          </button>
        ))}
        <a
          href={PREVIEW[page][locale]}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center px-2 text-[12px] tracking-[0.16em] uppercase text-muted transition-colors hover:text-champagne"
        >
          Hap faqen
        </a>
      </div>

      <div className="mt-8 border border-ivory/10 bg-surface">
        {fields.map((field, index) => {
          const value = current(field);
          const overridden = field.stored !== null;
          return (
            <div key={field.key} className={index === 0 ? 'p-5 sm:p-6' : 'border-t border-ivory/10 p-5 sm:p-6'}>
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <label htmlFor={`${page}-${locale}-${field.key}`} className="text-[12px] tracking-[0.16em] uppercase text-ivory">
                  {field.key}
                </label>
                <span className={`text-[11px] tracking-[0.16em] uppercase ${overridden ? 'text-champagne' : 'text-muted'}`}>
                  {overridden ? 'Në databazë' : 'Teksti i kodit'}
                </span>
              </div>
              <textarea
                id={`${page}-${locale}-${field.key}`}
                value={value}
                rows={3}
                onChange={(event) => setDrafts((previous) => ({ ...previous, [draftKey(field.key)]: event.target.value }))}
                className="mt-3 w-full resize-y border border-ivory/15 bg-ink px-3.5 py-3 text-base leading-relaxed text-ivory focus:border-champagne"
              />
              {overridden && (
                <p className="mt-2 max-w-[80ch] text-xs leading-relaxed text-muted">Origjinali: {field.default}</p>
              )}
              {isDirty(field) && (
                <p className="mt-2 text-xs text-champagne">Ndryshim i paruajtur.</p>
              )}
              {field.stored !== null && value !== '' && (
                <button
                  type="button"
                  onClick={() => setDrafts((previous) => ({ ...previous, [draftKey(field.key)]: '' }))}
                  className="mt-3 inline-flex min-h-11 items-center gap-2 text-[12px] tracking-[0.16em] uppercase text-muted transition-colors hover:text-champagne"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                  Kthe tek origjinali
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={save}
          disabled={busy || dirtyCount === 0}
          className="inline-flex min-h-11 items-center bg-ivory px-6 text-[12px] tracking-[0.18em] uppercase text-ink transition-colors hover:bg-champagne disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy ? 'Duke ruajtur…' : `Ruaj${dirtyCount ? ` (${dirtyCount})` : ''}`}
        </button>
        {dirtyCount > 0 && (
          <button
            type="button"
            onClick={() =>
              setDrafts((previous) => {
                const next = { ...previous };
                for (const field of fields) delete next[draftKey(field.key)];
                return next;
              })
            }
            className="inline-flex min-h-11 items-center border border-ivory/20 px-5 text-[12px] tracking-[0.18em] uppercase text-muted transition-colors hover:border-champagne hover:text-ivory"
          >
            Hiq ndryshimet
          </button>
        )}
        {notice && (
          <p role="status" className={`text-sm ${notice.kind === 'ok' ? 'text-champagne' : 'text-signal'}`}>
            {notice.text}
          </p>
        )}
      </div>
    </div>
  );
}

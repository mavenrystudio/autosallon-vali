'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { SiteSettingsInput } from '@/lib/site-settings';

const fieldClass = 'mt-2 w-full border border-ivory/15 bg-ink px-3.5 py-3 text-base text-ivory focus:border-champagne';

export function AdminSettingsEditor({ settings }: { settings: SiteSettingsInput }) {
  const router = useRouter();
  const [values, setValues] = useState(settings);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  function update<K extends keyof SiteSettingsInput>(key: K, value: SiteSettingsInput[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = result && typeof result === 'object' && 'error' in result && typeof result.error === 'string'
          ? result.error
          : 'Ruajtja e cilësimeve dështoi.';
        throw new Error(message);
      }
      setNotice('Cilësimet u ruajtën.');
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Ruajtja e cilësimeve dështoi.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-8">
      <section className="grid gap-5 border-y border-ivory/10 py-8 sm:grid-cols-2 lg:grid-cols-3">
        {([
          ['phoneDisplay', 'Numri kryesor (shfaqet)'],
          ['phone', 'Numri kryesor (tel)'],
          ['whatsapp', 'Numri WhatsApp'],
          ['secondaryPhoneDisplay', 'Numri dytësor (shfaqet)'],
          ['secondaryPhone', 'Numri dytësor (tel)'],
          ['location', 'Adresa'],
          ['facebookUrl', 'Lidhja Facebook'],
          ['instagramUrl', 'Lidhja Instagram'],
        ] as const).map(([key, label]) => (
          <label key={key} className="block">
            <span className="eyebrow">{label}</span>
            <input
              type={key.endsWith('Url') ? 'url' : 'text'}
              maxLength={key === 'location' ? 240 : key.endsWith('Url') ? 500 : 60}
              value={values[key] ?? ''}
              onChange={(event) => update(key, event.target.value)}
              className={fieldClass}
            />
          </label>
        ))}
      </section>

      <fieldset>
        <legend className="eyebrow">Gjuhët e faqes</legend>
        <div className="mt-3 flex flex-wrap gap-6 text-sm text-ivory/80">
          {([
            ['sq', 'Shqip'],
            ['en', 'English'],
          ] as const).map(([language, label]) => (
            <label key={language} className="inline-flex min-h-11 items-center gap-3">
              <input
                type="checkbox"
                checked={values.availableLanguages.includes(language)}
                onChange={(event) => {
                  const languages = event.target.checked
                    ? [...values.availableLanguages, language]
                    : values.availableLanguages.filter((item) => item !== language);
                  update('availableLanguages', languages);
                }}
                className="h-6 w-6 shrink-0 accent-champagne"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      {notice && <p role="status" className="text-sm text-champagne">{notice}</p>}
      <button
        type="submit"
        disabled={pending || values.availableLanguages.length === 0}
        className="min-h-11 bg-ivory px-7 py-3 text-xs tracking-[0.18em] uppercase text-ink transition-colors hover:bg-champagne disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? 'Duke ruajtur…' : 'Ruaj cilësimet'}
      </button>
    </form>
  );
}

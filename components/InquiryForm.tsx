'use client';

import { useState, type FormEvent } from 'react';
import { getMessages, type Locale } from '@/lib/i18n';

export function InquiryForm({ vehicleSlug, locale = 'sq' }: { vehicleSlug?: string; locale?: Locale }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const copy = getMessages(locale);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError('');
    setMessage('');
    const form = event.currentTarget;
    const data = new FormData(form);

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-UI-Locale': locale },
        body: JSON.stringify({
          name: data.get('name'),
          phone: data.get('phone'),
          email: data.get('email'),
          message: data.get('message'),
          vehicleSlug,
          website: data.get('website'),
        }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const detail =
          result && typeof result === 'object' && 'error' in result && typeof result.error === 'string'
            ? result.error
            : copy.requestFailed;
        throw new Error(detail);
      }
      form.reset();
      setMessage(copy.requestSent);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : copy.requestFailed);
    } finally {
      setPending(false);
    }
  }

  const field =
    'mt-2 w-full border border-ivory/15 bg-ink px-3.5 py-3 text-base text-ivory focus:border-champagne';

  return (
    <form onSubmit={submit} className="mt-8 space-y-5">
      <label className="block">
        <span className="eyebrow">{copy.name}</span>
        <input name="name" required maxLength={100} autoComplete="name" className={field} />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="eyebrow">{copy.phone}</span>
          <input name="phone" type="tel" inputMode="tel" required maxLength={30} autoComplete="tel" className={field} />
        </label>
        <label className="block">
          <span className="eyebrow">{copy.emailOptional}</span>
          <input name="email" type="email" maxLength={254} autoComplete="email" className={field} />
        </label>
      </div>
      <label className="block">
        <span className="eyebrow">{copy.message}</span>
        <textarea name="message" required maxLength={5000} rows={4} className={`${field} resize-y`} />
      </label>
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label>
          {copy.honeypotLabel}
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      {message && <p role="status" className="text-sm text-champagne">{message}</p>}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-12 w-full items-center justify-center bg-ivory px-7 text-xs font-medium tracking-[0.18em] uppercase text-ink transition-colors hover:bg-champagne active:bg-champagne disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
      >
        {pending ? copy.sending : copy.sendRequest}
      </button>
      <p className="text-xs leading-relaxed text-muted">
        {copy.privacyNote}
      </p>
    </form>
  );
}

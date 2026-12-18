'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { formatTimestamp } from '@/lib/format';

type LeadNoteData = { id: string; note: string; createdAt: string };

export function AdminLeadNotes({ leadId, notes }: { leadId: string; notes: LeadNoteData[] }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError('');
    const form = event.currentTarget;
    const data = new FormData(form);

    try {
      const response = await fetch(`/api/admin/inquiries/${encodeURIComponent(leadId)}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note: data.get('note') }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const detail =
          result && typeof result === 'object' && 'error' in result && typeof result.error === 'string'
            ? result.error
            : 'Ruajtja e shënimit dështoi.';
        throw new Error(detail);
      }
      form.reset();
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Ruajtja e shënimit dështoi.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mt-6 border-t border-ivory/10 pt-5">
      <h3 className="eyebrow">Shënime të brendshme</h3>
      {notes.length > 0 && (
        <ul className="mt-3 space-y-3">
          {notes.map((note) => (
            <li key={note.id} className="border-l border-champagne/50 pl-3">
              <p className="whitespace-pre-wrap text-sm text-ivory/80">{note.note}</p>
              <time dateTime={note.createdAt} className="mt-1 block text-[12px] text-muted">
                {formatTimestamp(note.createdAt)}
              </time>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor={`lead-note-${leadId}`}>Shënim i brendshëm</label>
        <input
          id={`lead-note-${leadId}`}
          name="note"
          required
          minLength={2}
          maxLength={5000}
          placeholder="Shto një shënim vetëm për stafin"
          className="min-h-11 min-w-0 flex-1 border border-ivory/15 bg-ink px-3 py-2 text-base text-ivory focus:border-champagne"
        />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center border border-ivory/25 px-4 py-2 text-xs uppercase tracking-[0.15em] text-ivory hover:border-champagne disabled:opacity-50"
        >
          Shto shënim
        </button>
      </form>
      {error && <p role="alert" className="mt-2 text-xs text-red-300">{error}</p>}
    </section>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowUp, X } from 'lucide-react';

export interface FeaturedCandidate {
  id: string;
  brand: string;
  model: string;
  year: number | null;
  featured: boolean;
  featuredOrder: number | null;
}

const FEATURE_LIMIT = 5;

export function HomepageFeaturedEditor({ vehicles }: { vehicles: FeaturedCandidate[] }) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState(() =>
    vehicles
      .filter((vehicle) => vehicle.featured)
      .sort((left, right) => (left.featuredOrder ?? Number.MAX_SAFE_INTEGER) - (right.featuredOrder ?? Number.MAX_SAFE_INTEGER))
      .map((vehicle) => vehicle.id),
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const selected = selectedIds.map((id) => vehicles.find((vehicle) => vehicle.id === id)).filter((vehicle) => vehicle != null);
  const available = vehicles.filter((vehicle) => !selectedIds.includes(vehicle.id));

  function move(index: number, direction: -1 | 1) {
    setSelectedIds((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function save() {
    setPending(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin/homepage-featured', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedIds }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = result && typeof result === 'object' && 'error' in result && typeof result.error === 'string'
          ? result.error
          : 'Ruajtja e përzgjedhjes dështoi.';
        throw new Error(message);
      }
      setNotice('Përzgjedhja e faqes kryesore u ruajt.');
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Ruajtja e përzgjedhjes dështoi.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mt-8 max-w-3xl">
      <p className="text-sm leading-relaxed text-muted">
        Përzgjidhni deri në pesë vetura. Renditja këtu përcakton renditjen në faqen kryesore; heqja i lë
        veturat të miratuara dhe të publikuara.
      </p>

      <label className="mt-6 block">
        <span className="eyebrow">Shto veturë të publikuar</span>
        <select
          value=""
          disabled={pending || selectedIds.length >= FEATURE_LIMIT || available.length === 0}
          onChange={(event) => {
            if (event.target.value) setSelectedIds((current) => [...current, event.target.value]);
          }}
          className="mt-2 w-full border border-ivory/15 bg-ink px-3 py-3 text-sm text-ivory focus:border-champagne disabled:opacity-50"
        >
          <option value="">
            {available.length ? 'Zgjidhni një veturë' : 'Nuk ka vetura të tjera të publikuara'}
          </option>
          {available.map((vehicle) => (
            <option key={vehicle.id} value={vehicle.id}>
              {vehicle.brand} {vehicle.model} {vehicle.year ?? ''}
            </option>
          ))}
        </select>
      </label>

      {selected.length ? (
        <ol className="mt-6 divide-y divide-ivory/10 border-y border-ivory/10">
          {selected.map((vehicle, index) => (
            <li key={vehicle.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span className="font-display text-lg text-ivory">
                {vehicle.brand} {vehicle.model} {vehicle.year ?? ''}
              </span>
              <span className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label={`Zhvendos ${vehicle.brand} ${vehicle.model} më lart`}
                  disabled={pending || index === 0}
                  onClick={() => move(index, -1)}
                  className="inline-flex h-11 w-11 items-center justify-center text-muted hover:text-ivory disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label={`Zhvendos ${vehicle.brand} ${vehicle.model} më poshtë`}
                  disabled={pending || index === selected.length - 1}
                  onClick={() => move(index, 1)}
                  className="inline-flex h-11 w-11 items-center justify-center text-muted hover:text-ivory disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label={`Hiq ${vehicle.brand} ${vehicle.model} nga faqja kryesore`}
                  disabled={pending}
                  onClick={() => setSelectedIds((current) => current.filter((id) => id !== vehicle.id))}
                  className="inline-flex h-11 w-11 items-center justify-center text-muted hover:text-red-300 disabled:opacity-30"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-6 border-y border-ivory/10 py-5 text-sm text-muted">
          Nuk ka vetura të përzgjedhura. Shtoni vetura të miratuara dhe të publikuara më sipër.
        </p>
      )}

      {error && <p role="alert" className="mt-5 text-sm text-red-300">{error}</p>}
      {notice && <p role="status" className="mt-5 text-sm text-champagne">{notice}</p>}
      <button
        type="button"
        disabled={pending}
        onClick={save}
        className="mt-6 min-h-11 bg-ivory px-6 py-3 text-xs tracking-[0.16em] uppercase text-ink transition-colors hover:bg-champagne disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? 'Duke ruajtur…' : 'Ruaj përzgjedhjen'}
      </button>
    </section>
  );
}

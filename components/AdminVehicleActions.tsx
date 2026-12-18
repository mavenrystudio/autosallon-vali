'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { STATUS_LABEL } from '@/lib/format';
import type { VehicleStatus } from '@/lib/vehicle-schema';

const statuses: VehicleStatus[] = ['unverified', 'available', 'reserved', 'sold'];

export function AdminVehicleActions({
  id,
  slug,
  status,
  archived,
  canArchive,
  canDelete,
}: {
  id: string;
  slug: string;
  status: VehicleStatus;
  archived: boolean;
  canArchive: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const endpoint = `/api/admin/vehicles/${encodeURIComponent(id)}`;

  async function send(method: 'PATCH' | 'DELETE', body: unknown) {
    setPending(true);
    setError('');
    try {
      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        const result = (await response.json()) as { error?: string };
        throw new Error(result.error || 'Ndryshimi dështoi.');
      }
      setConfirming(false);
      setConfirmation('');
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Ndryshimi dështoi.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <label className="sr-only" htmlFor={`status-${id}`}>
          Statusi
        </label>
        <select
          id={`status-${id}`}
          value={status}
          disabled={pending}
          onChange={(event) => send('PATCH', { status: event.target.value })}
          className="min-h-11 border border-ivory/15 bg-ink py-2 pl-3 pr-9 text-xs text-ivory focus:border-champagne disabled:opacity-50"
        >
          {statuses.map((value) => (
            <option key={value} value={value}>
              {STATUS_LABEL[value]}
            </option>
          ))}
        </select>
        {canArchive && (
          <button
            type="button"
            disabled={pending}
            onClick={() => send('PATCH', { archived: !archived })}
            className="inline-flex min-h-11 items-center px-2 text-xs tracking-wide text-muted transition-colors hover:text-champagne disabled:opacity-50"
          >
            {pending ? 'Duke ruajtur…' : archived ? 'Rikthe' : 'Arkivo'}
          </button>
        )}
        {canDelete && !confirming && (
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirming(true)}
            className="inline-flex min-h-11 items-center px-2 text-xs tracking-wide text-muted transition-colors hover:text-red-300 disabled:opacity-50"
          >
            Fshi
          </button>
        )}
      </div>

      {confirming && (
        <div className="border border-red-400/30 bg-ink p-3">
          <p className="text-xs leading-relaxed text-ivory/80">
            Fshirja është e përhershme dhe heq edhe fotografitë, pajisjet dhe përkthimet e kësaj veture.
            Shkruani <span className="text-ivory">{slug}</span> për ta konfirmuar.
          </p>
          <input
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            aria-label="Konfirmo fshirjen"
            autoComplete="off"
            className="mt-2 w-full border border-ivory/15 bg-ink px-3 py-2 text-xs text-ivory focus:border-champagne"
          />
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              disabled={pending || confirmation.trim() !== slug}
              onClick={() => send('DELETE', { confirm: confirmation.trim() })}
              className="min-h-11 bg-red-400/90 px-4 text-xs tracking-[0.16em] uppercase text-ink transition-colors hover:bg-red-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Fshi përgjithmonë
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                setConfirming(false);
                setConfirmation('');
              }}
              className="inline-flex min-h-11 items-center px-2 text-xs text-muted hover:text-ivory"
            >
              Anulo
            </button>
          </div>
        </div>
      )}

      {error && <span role="alert" className="text-xs text-red-300">{error}</span>}
    </div>
  );
}

'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { LeadStatus } from '@/prisma/generated/client';

function isLeadStatus(value: string): value is LeadStatus {
  return ['NEW', 'READ', 'CONTACTED', 'NEGOTIATING', 'COMPLETED', 'CLOSED'].includes(value);
}

export function AdminInquiryActions({
  id,
  status,
}: {
  id: string;
  status: LeadStatus;
}) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [nextStatus, setNextStatus] = useState<LeadStatus>(status);

  useEffect(() => setNextStatus(status), [status]);

  async function update(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!response.ok) {
        const result = (await response.json()) as { error?: string };
        throw new Error(result.error || 'Përditësimi dështoi.');
      }
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Përditësimi dështoi.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={update} className="flex flex-wrap items-center gap-3">
      <label className="sr-only" htmlFor={`lead-status-${id}`}>Statusi i kërkesës</label>
      <select
        id={`lead-status-${id}`}
        value={nextStatus}
        onChange={(event) => {
          const value = event.target.value;
          if (isLeadStatus(value)) setNextStatus(value);
        }}
        className="min-h-11 border border-ivory/15 bg-ink py-2 pl-3 pr-10 text-base text-ivory"
      >
        <option value="NEW">E re</option>
        <option value="READ">E lexuar</option>
        <option value="CONTACTED">E kontaktuar</option>
        <option value="NEGOTIATING">Në negociata</option>
        <option value="COMPLETED">Përfunduar</option>
        <option value="CLOSED">E mbyllur</option>
      </select>
      <button type="submit" disabled={pending || nextStatus === status} className="inline-flex min-h-11 items-center text-xs text-champagne disabled:opacity-50">
        Ruaj statusin
      </button>
      {error && <span role="alert" className="text-xs text-red-300">{error}</span>}
    </form>
  );
}

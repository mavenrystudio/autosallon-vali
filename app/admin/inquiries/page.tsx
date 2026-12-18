import { redirect } from 'next/navigation';
import type { LeadStatus } from '@/prisma/generated/client';
import { AdminInquiryActions } from '@/components/AdminInquiryActions';
import { AdminLeadNotes } from '@/components/AdminLeadNotes';
import { getAdminSession } from '@/lib/admin';
import { formatTimestamp, telHref } from '@/lib/format';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const labels: Record<LeadStatus, string> = {
  NEW: 'E re',
  READ: 'E lexuar',
  CONTACTED: 'E kontaktuar',
  NEGOTIATING: 'Në negociata',
  COMPLETED: 'Përfunduar',
  CLOSED: 'E mbyllur',
};

export default async function AdminInquiriesPage() {
  if (!(await getAdminSession())) redirect('/admin/login');
  if (!process.env.DATABASE_URL) {
    return (
      <>
        <p className="eyebrow">Administrimi</p>
        <h1 className="mt-4 font-display text-4xl text-ivory sm:text-5xl">Kërkesat</h1>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          Kutia e kërkesave kërkon PostgreSQL. Konfiguroni DATABASE_URL dhe aplikoni migrimet.
        </p>
      </>
    );
  }

  const inquiries = await prisma.lead.findMany({
    include: { notes: { orderBy: { createdAt: 'desc' }, take: 20 } },
    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    take: 500,
  });

  return (
    <>
      <p className="eyebrow">Administrimi</p>
      <h1 className="mt-4 font-display text-5xl text-ivory">Kërkesat</h1>
      <p className="mt-3 text-sm text-muted">{inquiries.length} kërkesa të fundit</p>
      <div className="mt-10 divide-y divide-ivory/10 border-y border-ivory/10">
        {inquiries.length === 0 ? (
          <p className="py-12 text-sm text-muted">Nuk ka kërkesa ende.</p>
        ) : inquiries.map((inquiry) => (
          <article key={inquiry.id} className="grid gap-5 py-7 lg:grid-cols-[1fr_auto]">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl text-ivory">{inquiry.name}</h2>
                <span className="eyebrow text-champagne">{labels[inquiry.status]}</span>
                <time dateTime={inquiry.createdAt.toISOString()} className="text-xs text-muted">
                  {formatTimestamp(inquiry.createdAt)}
                </time>
              </div>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
                <a href={telHref(inquiry.phone)} className="inline-flex min-h-11 items-center transition-colors hover:text-champagne">{inquiry.phone}</a>
                {inquiry.email && <a href={`mailto:${inquiry.email}`} className="inline-flex min-h-11 items-center transition-colors hover:text-champagne">{inquiry.email}</a>}
                {inquiry.vehicleSlug && <span className="inline-flex min-h-11 items-center">Vetura: {inquiry.vehicleSlug}</span>}
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-ivory/80">{inquiry.message}</p>
              <AdminLeadNotes
                leadId={inquiry.id}
                notes={inquiry.notes.map((note) => ({
                  id: note.id,
                  note: note.note,
                  createdAt: note.createdAt.toISOString(),
                }))}
              />
            </div>
            <AdminInquiryActions id={inquiry.id} status={inquiry.status} />
          </article>
        ))}
      </div>
    </>
  );
}

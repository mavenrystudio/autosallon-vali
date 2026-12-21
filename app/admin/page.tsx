import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Archive, ArrowUpRight, Car, Inbox, Star } from 'lucide-react';
import { getAdminSession } from '@/lib/admin';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function AdminHome() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  if (!process.env.DATABASE_URL) {
    return (
      <>
        <p className="eyebrow">Administrimi</p>
        <h1 className="mt-4 font-display text-4xl text-ivory sm:text-5xl">Pamje</h1>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          Paneli i administrimit kërkon PostgreSQL. Konfiguroni DATABASE_URL, aplikoni migrimet dhe
          ekzekutoni seed-in para se të menaxhoni listimet.
        </p>
      </>
    );
  }

  const [total, archived, featured, published, newInquiries, openInquiries] = await Promise.all([
    prisma.vehicle.count(),
    prisma.vehicle.count({ where: { archived: true } }),
    prisma.vehicle.count({ where: { featured: true, published: true, archived: false } }),
    prisma.vehicle.count({ where: { published: true, archived: false } }),
    prisma.lead.count({ where: { status: 'NEW' } }),
    prisma.lead.count(),
  ]);

  const stats = [
    { label: 'Vetura gjithsej', value: total, icon: Car },
    { label: 'Të publikuara', value: published, icon: ArrowUpRight },
    { label: 'Të arkivuara', value: archived, icon: Archive },
    { label: 'Të përzgjedhura', value: featured, icon: Star },
    { label: 'Kërkesa të reja', value: newInquiries, icon: Inbox },
  ];

  return (
    <>
      <p className="eyebrow">Administrimi</p>
      <h1 className="mt-4 font-display text-5xl text-ivory">Pamje</h1>
      <p className="mt-3 text-sm text-muted">Pasqyrë e inventarit dhe e kërkesave</p>

      <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <li key={stat.label} className="border border-ivory/10 bg-surface p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="eyebrow">{stat.label}</span>
                <Icon className="h-4 w-4 shrink-0 text-champagne" aria-hidden />
              </div>
              <p className="mt-3 font-sans text-4xl font-light tabular-nums text-ivory">{stat.value}</p>
            </li>
          );
        })}
      </ul>

      <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Link
          href="/admin/veturat"
          className="flex min-h-11 items-center justify-between gap-4 border border-ivory/10 bg-surface px-5 py-5 text-sm text-ivory transition-colors hover:border-champagne"
        >
          <span>
            <span className="eyebrow block">Inventari</span>
            <span className="mt-2 block">Menaxho listimet dhe fotografitë</span>
          </span>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-champagne" aria-hidden />
        </Link>
        <Link
          href="/admin/featured"
          className="flex min-h-11 items-center justify-between gap-4 border border-ivory/10 bg-surface px-5 py-5 text-sm text-ivory transition-colors hover:border-champagne"
        >
          <span>
            <span className="eyebrow block">Faqja kryesore</span>
            <span className="mt-2 block">Përzgjidh dhe rendit veturat e publikuara</span>
          </span>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-champagne" aria-hidden />
        </Link>
        <Link
          href="/admin/inquiries"
          className="flex min-h-11 items-center justify-between gap-4 border border-ivory/10 bg-surface px-5 py-5 text-sm text-ivory transition-colors hover:border-champagne"
        >
          <span>
            <span className="eyebrow block">Kërkesat</span>
            <span className="mt-2 block">{openInquiries} kërkesa gjithsej · {newInquiries} të reja</span>
          </span>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-champagne" aria-hidden />
        </Link>
      </div>
    </>
  );
}

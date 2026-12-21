import { redirect } from 'next/navigation';
import { HomepageFeaturedEditor } from '@/components/HomepageFeaturedEditor';
import { getAdminSession } from '@/lib/admin';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function AdminFeaturedPage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');
  if (session.user.role !== 'ADMIN') {
    return <p className="text-sm text-muted">Vetëm administratori mund të ndryshojë përzgjedhjen e faqes kryesore.</p>;
  }
  if (!process.env.DATABASE_URL) {
    return <p className="text-sm text-muted">Kurimi i faqes kryesore kërkon DATABASE_URL.</p>;
  }

  const vehicles = await prisma.vehicle.findMany({
    where: { published: true, archived: false },
    select: { id: true, brand: true, model: true, year: true, featured: true, featuredOrder: true },
    orderBy: [{ featuredOrder: 'asc' }, { brand: 'asc' }, { model: 'asc' }, { id: 'asc' }],
  });

  return (
    <>
      <p className="eyebrow">Administrimi</p>
      <h1 className="mt-4 font-display text-4xl text-ivory sm:text-5xl">Faqja kryesore</h1>
      <h2 className="mt-8 font-display text-2xl text-ivory">Veturat e përzgjedhura</h2>
      <HomepageFeaturedEditor vehicles={vehicles} />
    </>
  );
}

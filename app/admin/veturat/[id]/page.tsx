import { notFound, redirect } from 'next/navigation';
import { VehicleEditor } from '@/components/VehicleEditor';
import { getAdminSession } from '@/lib/admin';
import { fromDatabaseVehicle } from '@/lib/inventory';
import { prisma } from '@/lib/prisma';

type Props = { params: Promise<{ id: string }> };

export const dynamic = 'force-dynamic';

export default async function EditVehiclePage({ params }: Props) {
  if (!(await getAdminSession())) redirect('/admin/login');
  if (!process.env.DATABASE_URL) {
    return <p className="text-sm text-muted">Administrimi kërkon DATABASE_URL.</p>;
  }

  const { id } = await params;
  const row = await prisma.vehicle.findUnique({ where: { id } });
  if (!row) notFound();

  const vehicle = fromDatabaseVehicle(row);
  return (
    <>
      <p className="eyebrow">Administrimi / Veturat</p>
      <h1 className="mt-4 break-words font-display text-4xl text-ivory sm:text-5xl">Ndrysho veturën</h1>
      <VehicleEditor vehicle={vehicle} />
    </>
  );
}

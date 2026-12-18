import { redirect } from 'next/navigation';
import { VehicleEditor } from '@/components/VehicleEditor';
import { getAdminSession } from '@/lib/admin';

export default async function NewVehiclePage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  return (
    <>
      <p className="eyebrow">Administrimi / Veturat</p>
      <h1 className="mt-4 break-words font-display text-4xl text-ivory sm:text-5xl">Shto veturë</h1>
      <VehicleEditor />
    </>
  );
}

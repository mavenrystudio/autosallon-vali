import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/admin';
import { AdminLoginForm } from '@/components/AdminLoginForm';

export default async function AdminLoginPage() {
  if (await getAdminSession()) redirect('/admin');

  return (
    <main className="flex min-h-viewport items-center justify-center px-4 py-10 sm:px-6 sm:py-20">
      <div className="w-full max-w-md border border-ivory/10 bg-surface p-5 sm:p-10">
        <p className="eyebrow">Auto Salloni VALI</p>
        <h1 className="mt-4 font-display text-4xl text-ivory">Hyrje për stafin</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Hyni me llogarinë e administrimit të krijuar gjatë konfigurimit të serverit.
        </p>
        <AdminLoginForm />
      </div>
    </main>
  );
}

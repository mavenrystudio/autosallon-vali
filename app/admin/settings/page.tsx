import { redirect } from 'next/navigation';
import { AdminSettingsEditor } from '@/components/AdminSettingsEditor';
import { getAdminSession } from '@/lib/admin';
import { prisma } from '@/lib/prisma';
import { siteSettingsInputSchema } from '@/lib/site-settings';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');
  if (session.user.role !== 'ADMIN') {
    return <p className="text-sm text-muted">Vetëm administratori mund të ndryshojë cilësimet e faqes.</p>;
  }
  if (!process.env.DATABASE_URL) {
    return (
      <>
        <p className="eyebrow">Administrimi</p>
        <h1 className="mt-4 font-display text-4xl text-ivory sm:text-5xl">Cilësimet e faqes</h1>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          Menaxhimi i kontaktit kërkon PostgreSQL. Konfiguroni databazën dhe krijoni cilësimet bazë
          përmes procesit të instalimit.
        </p>
      </>
    );
  }

  const settings = await prisma.siteSettings.findUnique({ where: { id: 'default' } });
  if (!settings) {
    return (
      <>
        <p className="eyebrow">Administrimi</p>
        <h1 className="mt-4 font-display text-4xl text-ivory sm:text-5xl">Cilësimet e faqes</h1>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          Cilësimet bazë nuk ekzistojnë. Përgatitni databazën dhe ekzekutoni seed-in vetëm pasi
          instalimi të jetë miratuar.
        </p>
      </>
    );
  }

  const initialSettings = siteSettingsInputSchema.parse({
    phone: settings.phone,
    phoneDisplay: settings.phoneDisplay,
    whatsapp: settings.whatsapp,
    secondaryPhone: settings.secondaryPhone,
    secondaryPhoneDisplay: settings.secondaryPhoneDisplay,
    location: settings.location,
    facebookUrl: settings.facebookUrl ?? '',
    instagramUrl: settings.instagramUrl ?? '',
    availableLanguages: settings.availableLanguages,
  });

  return (
    <>
      <p className="eyebrow">Administrimi</p>
      <h1 className="mt-4 font-display text-4xl text-ivory sm:text-5xl">Cilësimet e faqes</h1>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted">
        Ndryshimet zbatohen në kontaktet publike, WhatsApp, lidhjet sociale dhe hartën e faqes.
      </p>
      <AdminSettingsEditor settings={initialSettings} />
    </>
  );
}

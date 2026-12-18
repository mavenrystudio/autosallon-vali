import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/admin';
import { COPY_PAGES, PAGE_KEYS, baseCopy, type CopyPage } from '@/lib/content';
import { prisma } from '@/lib/prisma';
import { AdminContentEditor, type CopyGroup } from '@/components/AdminContentEditor';
import type { Locale } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

const LOCALES = ['sq', 'en'] as const;

export default async function AdminContentPage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  if (!process.env.DATABASE_URL) {
    return (
      <>
        <p className="eyebrow">Administrimi</p>
        <h1 className="mt-4 font-display text-5xl text-ivory">Teksti i faqeve</h1>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          Ky panel kërkon PostgreSQL pa të cilin teksti ruhet në databazë. Pa të, faqet përdorin
          tekstet e kodit.
        </p>
      </>
    );
  }

  if (session.user.role !== 'ADMIN') {
    return (
      <>
        <p className="eyebrow">Administrimi</p>
        <h1 className="mt-4 font-display text-5xl text-ivory">Teksti i faqeve</h1>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">
          Ndryshimi i teksteve të faqeve bëhet vetëm nga llogaria e administratorit. Inventari dhe
          fotografitë menaxhohen te <Link href="/admin/veturat" className="text-champagne hover:underline">Veturat</Link>.
        </p>
      </>
    );
  }

  const rows = await prisma.pageCopy.findMany({ select: { page: true, locale: true, key: true, value: true } });
  const stored = new Map(rows.map((row) => [`${row.page}|${row.locale}|${row.key}`, row.value]));

  const groups: CopyGroup[] = [];
  for (const page of COPY_PAGES) {
    for (const locale of LOCALES) {
      const defaults = baseCopy(locale as Locale);
      groups.push({
        page: page as CopyPage,
        locale: locale as Locale,
        fields: PAGE_KEYS[page].map((key) => ({
          key,
          default: defaults[key],
          stored: stored.get(`${page}|${locale}|${key}`) ?? null,
        })),
      });
    }
  }

  const editable = groups.reduce((sum, group) => sum + group.fields.length, 0);

  return (
    <>
      <p className="eyebrow">Administrimi</p>
      <h1 className="mt-4 font-display text-5xl text-ivory">Teksti i faqeve</h1>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted">
        Shkruani këtu tekstin e Ballines, Rreth nesh, Shërbimeve dhe Kontaktit. Fusha bosh kthehet te
        teksti i kodit, dhe numrat e gjallë (vetura, fotografi, marka) mbeten ato të inventarit:
        fjalët në kllapa, si {'{total}'}, duhen ruajtur në tekstin e ri.
      </p>

      <p className="mt-6 text-sm text-muted">
        {editable} fusha të redaktueshme · {rows.length} tekste të ruajtura në databazë
      </p>

      <AdminContentEditor groups={groups} />
    </>
  );
}

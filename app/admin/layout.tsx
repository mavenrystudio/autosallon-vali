import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import { AdminShell } from '@/components/AdminShell';
import { getAdminSession } from '@/lib/admin';
import '../globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = {
  title: 'Administrimi | Auto Salloni VALI',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0b0d0f',
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();

  return (
    <html lang="sq" className={`${cormorant.variable} ${inter.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="min-h-screen bg-ink text-ivory">
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.setAttribute('data-scripted','1')",
          }}
        />
        {session ? (
          <AdminShell isAdmin={session.user.role === 'ADMIN'}>{children}</AdminShell>
        ) : (
          <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-12 lg:py-16">{children}</main>
        )}
      </body>
    </html>
  );
}

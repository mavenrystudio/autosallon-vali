import { NextResponse, type NextRequest } from 'next/server';

function withLocale(request: NextRequest, locale: 'sq' | 'en', pathname: string) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-site-locale', locale);

  if (locale === 'en') {
    const url = request.nextUrl.clone();
    url.pathname = pathname;
    return NextResponse.rewrite(url, { request: { headers: requestHeaders } });
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    return withLocale(request, 'en', pathname.slice(3) || '/');
  }

  return withLocale(request, 'sq', pathname);
}

export const config = {
  matcher: ['/', '/veturat/:path*', '/en', '/en/:path*'],
};

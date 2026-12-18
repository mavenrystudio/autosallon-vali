function requestOrigins(request: Request): string[] {
  const origins = new Set<string>();

  try {
    origins.add(new URL(request.url).origin);
  } catch {
    // A request URL that cannot be parsed is not usable as an origin.
  }

  // The URL Next rebuilds from a request uses the address the server is bound to, which
  // is not the address the visitor used. The Host header is the one the browser sent, so
  // it is what the Origin header has to be compared against.
  const host = (request.headers.get('x-forwarded-host') ?? request.headers.get('host'))
    ?.split(',')[0]
    .trim();
  const proto = request.headers.get('x-forwarded-proto')?.split(',')[0].trim() ?? 'http';
  if (host) origins.add(`${proto}://${host}`);

  return [...origins];
}

export function getOriginProblem(request: Request): 'invalid' | 'mismatch' | null {
  const origin = request.headers.get('origin');
  if (!origin) return null;

  let parsed: URL;
  try {
    parsed = new URL(origin);
  } catch {
    return 'invalid';
  }

  return requestOrigins(request).includes(parsed.origin) ? null : 'mismatch';
}

import { NextResponse } from 'next/server';

const GATEWAY_BASE =
  process.env.NEXT_PUBLIC_GATEWAY_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  '';

export const revalidate = 0;

export async function GET(request: Request) {
  return proxy(request);
}

export async function POST(request: Request) {
  return proxy(request);
}

export async function PUT(request: Request) {
  return proxy(request);
}

export async function PATCH(request: Request) {
  return proxy(request);
}

export async function DELETE(request: Request) {
  return proxy(request);
}

async function proxy(request: Request): Promise<NextResponse> {
  if (!GATEWAY_BASE || GATEWAY_BASE.trim() === '' || GATEWAY_BASE === 'undefined') {
    return NextResponse.json(
      { error: 'NX-001 GATEWAY_NOT_CONFIGURED', message: 'NEXT_PUBLIC_GATEWAY_BASE_URL is not set.' },
      { status: 500 }
    );
  }

  const { pathname, search } = new URL(request.url);
  const segments = pathname.split('/').filter(Boolean);

  if ((segments[0] || '') !== 'v1') {
    return NextResponse.json({ error: 'NX-002 PATH_NOT_PROXYED', path: pathname }, { status: 404 });
  }

  const targetUrl = `${GATEWAY_BASE}${pathname}${search}`;

  const target = new Request(targetUrl, {
    method: request.method,
    headers: new Headers({
      'content-type': request.headers.get('content-type') || 'application/json',
      accept: request.headers.get('accept') || 'application/json',
    }),
    body: request.method === 'GET' || request.method === 'DELETE' ? undefined : await request.text().catch(() => undefined),
  });

  const response = await fetch(target, {
    next: { revalidate: 0 },
  });

  return new NextResponse(response.body, {
    status: response.status,
    headers: new Headers(response.headers),
  });
}

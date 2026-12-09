import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/** Dev browser calls /api/remote. Forward them and drop Origin, which the API answers with 500. */
export function proxy(request: NextRequest) {
	if (process.env.NODE_ENV === 'production') {
		return NextResponse.next();
	}
	const headers = new Headers(request.headers);
	headers.delete('origin');
	const destination = new URL(
		request.nextUrl.pathname.replace(/^\/api\/remote/, '/api') + request.nextUrl.search,
		process.env.NEXT_PUBLIC_BACKEND_URL
	);
	return NextResponse.rewrite(destination, { request: { headers } });
}

export const config = { matcher: '/api/remote/:path*' };

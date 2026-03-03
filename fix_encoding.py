import os

content = """import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const token = request.cookies.get('token')?.value;

    if (
        pathname.startsWith('/_next') ||
        pathname.startsWith('/api/auth') ||
        pathname === '/favicon.ico' ||
        pathname === '/' ||
        pathname === '/login'
    ) {
        return NextResponse.next();
    }

    if (!token && !pathname.startsWith('/login') && !pathname.startsWith('/api/auth')) {
        if (pathname.startsWith('/api')) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }
        return NextResponse.redirect(new URL('/login', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/payouts/:path*',
        '/vendors/:path*',
        '/api/payouts/:path*',
        '/api/vendors/:path*'
    ],
};
"""

with open('src/proxy.ts', 'w', encoding='utf-8') as f:
    f.write(content)

print("Successfully wrote src/proxy.ts in UTF-8")

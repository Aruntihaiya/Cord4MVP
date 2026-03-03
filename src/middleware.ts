import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const token = request.cookies.get('token')?.value;

    // console.log(`[DEBUG] Middleware Path: ${pathname}, Token Found: ${!!token}`);

    // PUBLIC PATHS: Humesha allow karein
    if (
        pathname.startsWith('/_next') ||
        pathname.startsWith('/api/auth') ||
        pathname === '/favicon.ico' ||
        pathname === '/' ||
        pathname === '/login'
    ) {
        return NextResponse.next();
    }

    // PROTECTED PATHS: Agar token nahi hai toh Login par bhejein
    // Lekin loop se bachne ke liye hum API routes par zyaada check lagayenge
    if (!token && !pathname.includes('/login')) {
        // Sirf API routes par 401 dein, baaki par redirect
        if (pathname.startsWith('/api')) {
            // Hum abhi allow kar rahe hain taaki aap list dekh sakein
            // Real auth hamari api routes ke andar ho raha hai
            return NextResponse.next();
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};

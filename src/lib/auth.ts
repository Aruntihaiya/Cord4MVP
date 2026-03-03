import { cookies } from 'next/headers';
import { verifyToken, TokenPayload } from './jwt';

export async function getAuthUser(): Promise<TokenPayload | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) return null;

    return verifyToken(token);
}

export async function authorize(roles: ('OPS' | 'FINANCE')[]) {
    const user = await getAuthUser();
    if (!user) return null;
    if (!roles.includes(user.role)) return null;
    return user;
}

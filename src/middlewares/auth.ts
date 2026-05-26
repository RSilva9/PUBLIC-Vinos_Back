import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/config';

export const isAuthenticated = (requiredRole: string[]) => {
    return async ({ headers, set, store }: { headers: { cookie?: string }, set: any, store: { user?: { username: string; role: string } } }) => {
        const cookieHeader = headers.cookie;
        if (!cookieHeader) {
            set.status = 401;
            throw new Error('No Autorizado: falta la cookie de autorización');
        }

        // const token = cookieHeader.split(';').find(c => c.startsWith('token='))?.split('=')[1];
        const token = getTokenFromCookie(cookieHeader);
        if (!token) {
            set.status = 401;
            throw new Error('No Autorizado: falta el token');
        }

        try {
            const payload = jwt.verify(token, JWT_SECRET || 'default_secret') as { username: string; role: string };
            if (!requiredRole.includes(payload.role)) {
                set.status = 403;
                throw new Error('No Autorizado: rol insuficiente');
            }
            store.user = { username: payload.username, role: payload.role };
        } catch (error) {
            set.status = 401;
            if (error instanceof jwt.JsonWebTokenError) {
                throw new Error('Token inválido o expirado');
            }
            throw new Error('No Autorizado');
        }
    };
};

export const getTokenFromCookie = (cookieHeader?: string): string | null => {
    if (!cookieHeader) return null;
    
    const cookies = cookieHeader.split(';');
    for (const cookie of cookies) {
        const [name, value] = cookie.trim().split('=');
        if (name === 'token') {
        return value || null;
        }
    }
    return null;
};
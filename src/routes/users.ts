import { Elysia } from 'elysia';
import { createUserController, deleteUserController, getUserByUsernameController, loginController, updateUserRoleController, getAllUsersController } from '../controllers/usersController';
import type { CreateUserData, LoginData } from '../models/validations/user.schema';
import { getTokenFromCookie, isAuthenticated } from '../middlewares/auth';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/config';
import { number } from 'zod/v4';
import { rolesEnum } from '../db/schema/users';

const userRoutes = new Elysia({ prefix: '/usuarios' })
    .post('/crear-usuario', async({body, set}: 
        {
            body: CreateUserData,
            set: any
        }
    )=>{
        try {
            const newUser = await createUserController(body);
            set.status = 201;
            return newUser;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    }, {
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

    .get('/lista-de-usuarios', async(set: any
    )=>{
        try {
            const userList = await getAllUsersController();
            set.status = 201;
            return userList;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    }, {
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

    .post('/eliminar-usuario', async({body, set}:
        {
            body: {
                userId: number
            },
            set: any
        }
    )=>{
        try {
            const deletedUser = await deleteUserController(body.userId);
            set.status = 201;
            return deletedUser;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    }, {
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

    .put('/cambiar-rol', async({body, set}:
        {
            body: { 
                userId: number,
                newRole: 'sales' | 'admin' | 'superadmin'
            },
            set: any
        }
    )=>{
        try {
            const updatedUser = await updateUserRoleController(body);
            set.status = 201;
            return updatedUser
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    }, {
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

    .post('/iniciar-sesion', async({body, set}:
        {
            body: LoginData,
            set: any
        }
    )=>{
        try {
            const { user, token } = await loginController(body);
            set.headers['Set-Cookie'] = `token=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=7200`;
            set.status = 201;
            return { user };
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

    .get('/cerrar-sesion', async({ set, headers }: { set: any, headers: { cookie?: string } }
    )=>{
        try {
            const cookieHeader = headers.cookie;
            if (!cookieHeader) {
                set.status = 400;
                return { error: 'No se encontró la cookie de sesión.' };
            }
            const token = cookieHeader.split('; ').find(c => c.startsWith('token='))?.split('=')[1];
            if (!token) {
                set.status = 400;
                return { error: 'No se encontró el token en la cookie.' };
            }
            set.headers['Set-Cookie'] = 'token=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0';
            set.status = 200;
            return { message: 'Sesión cerrada correctamente.' };
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: 'Error al cerrar sesión.' };
        }
    })

    .get('/refresh', async({ set, headers }: { set: any, headers: { cookie?: string } }) => {
        try {
            const cookieHeader = headers.cookie;
            if (!cookieHeader) {
                set.status = 401;
                throw new Error('No Autorizado: falta la cookie de autorización');
            }
    
            // const token = cookieHeader.split('; ').find(c => c.startsWith('token='))?.split('=')[1];
            const token = getTokenFromCookie(cookieHeader);
            if (!token) {
                set.status = 401;
                throw new Error('No Autorizado: falta el token');
            }

            const isValid = await verifyToken(token);
            if (!isValid) {
                set.status = 401;
                return { error: 'Token inválido o expirado.' };
            }
    
            const payload = decodeToken(token);
            if (!payload) {
                set.status = 401;
                return { error: 'Error al decodificar el token.' };
            }

            set.status = 200;
            return { user: { id: payload.id, username: payload.username, role: payload.role } };
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: 'Error al refrescar los datos del usuario.' };
        }
    })

async function verifyToken(token: string): Promise<boolean> {
    try {
        const secretKey = process.env.JWT_SECRET || 'defaultSecret';
        jwt.verify(token, secretKey);
        return true;
    } catch (error) {
        return false;
    }
}

function decodeToken(token: string): { id: number, username: string; role: string } | null {
    try {
        const payload = jwt.decode(token) as { id: number, username: string; role: string };
        return payload || null;
    } catch (error) {
        console.error('Error al decodificar el token:', error);
        return null;
    }
}

export default userRoutes;
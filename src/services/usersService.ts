import { db } from '../db';
import { users } from '../db/schema/users';
import bcrypt from 'bcrypt';
import { desc, eq } from 'drizzle-orm';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/config';
import type { CreateUserData, LoginData } from '../models/validations/user.schema';

export async function createUser(data: CreateUserData){
    try {
        const hashedPassword = await bcrypt.hash(data.password, 10);
        const [user] = await db.insert(users).values({
            username: data.username,
            password: hashedPassword,
            role: data.role as 'sales' | 'admin' | 'superadmin'
        }).onConflictDoNothing({ target: users.username }).returning();

        if (!user) {
            throw new Error("Ya existe un usuario con este nombre");
        }
        
        return { user };
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function loginUser(data: LoginData){
    try {
        const user = await db.select().from(users).where(eq(users.username, data.username)).limit(1);
        if(!user.length)
            throw new Error('Usuario inválido');
        
        const foundUser = user[0];
        if (!foundUser?.password) {
            throw new Error('Usuario o contraseña incorrectos');
        }

        const isPasswordValid:boolean = await bcrypt.compare(data.password, foundUser.password);
        if(!isPasswordValid)
            throw new Error('Usuario o contraseña incorrectos');

        const token = jwt.sign(
            { id: foundUser.id, username: foundUser.username, role: foundUser.role },
            JWT_SECRET || 'default_secret',
            {
                expiresIn: '2h'
            }
        );
        return { foundUser, token };
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function getAllUsers(){
    try {
        const allUsers = await db.select().from(users).orderBy(desc(users.id));
        if(!allUsers.length)
            throw new Error('La lista de usuarios no existe o está vacía.');

        return allUsers
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function getUserByUsername(username: string){
    try {
        const fetchedUser = await db.select().from(users).where(eq(users.username, username));
        if(!fetchedUser)
            throw new Error('El usuario no existe o no pudo ser encontrado. Intentá nuevamente o contactá al soporte.');
        
        return fetchedUser;
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function deleteUser(data: number){
    try {
        const deletedUser = await db.delete(users).where(eq(users.id, data));
        if(!deletedUser)
            throw new Error('El usuario no existe o no pudo ser eliminado. Intentá nuevamente o contactá al soporte.');
        
        return deletedUser;
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function updateUserRole(data: { userId: number, newRole: string}){
    try {
        const updatedUser = await db.update(users).set({ role: data.newRole as 'sales' | 'admin' | 'superadmin' }).where(eq(users.id, data.userId));
        if(!updatedUser)
            throw new Error('El usuario no existe o no pudo ser actualizado. Intentá nuevamente o contactá al soporte.');
    
        return updatedUser;
    } catch (error) {
        throw new Error(`${error}`);
    }
}
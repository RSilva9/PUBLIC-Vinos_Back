import { createUserSchema, loginSchema, type CreateUserData, type LoginData } from '../models/validations/user.schema';
import { createUser, deleteUser, getAllUsers, getUserByUsername, loginUser, updateUserRole } from '../services/usersService';

export async function createUserController(body: CreateUserData){
    const data = createUserSchema.parse(body);
    return await createUser(data);
}

export async function loginController(body: LoginData){
    const data = loginSchema.parse(body);
    const loginResult = await loginUser(data);
    const { foundUser, token } = loginResult;
    return { 
        user: { 
            id: foundUser.id,
            username: foundUser.username, 
            role: String(foundUser.role), 
        },
        token: token 
    };
}

export async function getAllUsersController() {
    const fetchedUsers = await getAllUsers();
    return fetchedUsers.map(user=>({
        id: user.id,
        username: user.username,
        role: user.role,
        createdAt: new Date(user.created_at).toLocaleString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).replace(',', '')
    }));
}

export async function deleteUserController(userId: number){
    const deletedUser = await deleteUser(userId);
    return deletedUser;
}

export async function updateUserRoleController(body: { userId: number, newRole: string }){
    const updatedUser = await updateUserRole(body);
    return updatedUser;
}

export async function getUserByUsernameController(userName: string){
    const fetchedUser = await getUserByUsername(userName);
    return fetchedUser
}
import { z } from 'zod';

export const createUserSchema = z.object({
    username: z.string().max(60),
    password: z.string().max(255),
    role: z.string()
});

export const loginSchema = z.object({
    username: z.string().max(60),
    password: z.string().max(255)
});

export type CreateUserData = z.infer<typeof createUserSchema>;
export type LoginData = z.infer<typeof loginSchema>;

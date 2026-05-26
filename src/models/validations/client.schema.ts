import { z } from 'zod';

export const createClientSchema = z.object({
    name: z.string().max(60),
    docType: z.string().max(30),
    document: z.string().max(50),
    address: z.string().max(80),
    email: z.string().max(60),
    phone: z.string().max(40)
});

export type CreateClientData = z.infer<typeof createClientSchema>;
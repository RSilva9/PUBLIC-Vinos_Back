import { z } from 'zod';

export const createSupplierSchema = z.object({
    name: z.string().max(60),
    docType: z.string().max(30),
    document: z.string().max(50),
    address: z.string().max(80),
    email: z.string().max(60),
    phone: z.string(),
    paymentContact: z.string().max(255)
});

export type CreateSupplierData = z.infer<typeof createSupplierSchema>;
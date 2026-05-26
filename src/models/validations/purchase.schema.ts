import { z } from 'zod';

export const createPurchaseSchema = z.object({
    supplierId: z.number(),
    products: z.array(
        z.object({
            productId: z.number(),
            quantity: z.number().positive(),
            depositId: z.number(),
            cost: z.number().positive()
        })
    ),
    received: z.boolean(),
    totalPrice: z.number().positive()
});

export type CreatePurchaseData = z.infer<typeof createPurchaseSchema>;
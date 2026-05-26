import { z } from 'zod';

export const createSaleSchema = z.object({
    clientId: z.number(),
    products: z.array(
        z.object({
            productId: z.number(),
            quantity: z.number().positive(),
            depositId: z.number(),
            discount: z.number(),
            unitPrice: z.number().positive()
        })
    ),
    facturado: z.boolean(),
    delivered: z.boolean(),
    totalPrice: z.number().positive(),
    seller: z.string().nullable()
});

export type CreateSaleData = z.infer<typeof createSaleSchema>;
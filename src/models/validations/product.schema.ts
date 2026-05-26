import { z } from 'zod';

export const createProductSchema = z.object({
    code: z.string().max(20),
    name: z.string().max(60),
    cepa: z.string().max(50),
    type: z.string().max(50),
    country: z.string().max(70),
    cost: z.number(),
    price: z.number(),
    imageRef: z.string()
})

export const modifyStockSchema = z.object({
    productId: z.number(),
    depositId: z.number(),
    newStockValue: z.number()
})

export type CreateProductData = z.infer<typeof createProductSchema>;
export type ModifyStockData = z.infer<typeof modifyStockSchema>;
import { z } from 'zod';

export const createDepositSchema = z.object({
    name: z.string().max(50),
    address: z.string().max(70)
})

export type CreateDepositData = z.infer<typeof createDepositSchema>;
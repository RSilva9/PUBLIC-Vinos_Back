import { z } from 'zod';

export const createTaskSchema = z.object({
    title: z.string().max(80),
    description: z.string(),
    endDate: z.string(),
    ownerId: z.number(),
    assigned: z.array(z.number()),
    state: z.enum(['Pendiente', 'En proceso', 'Terminado'])
});

export type CreateTaskData = z.infer<typeof createTaskSchema>;
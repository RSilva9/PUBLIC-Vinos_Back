import * as t from 'drizzle-orm/pg-core';
import { timestamps } from '../../utils/dbHelpers';

export const taskStatesEnum = t.pgEnum('task_states', ['Pendiente', 'En proceso', 'Terminado']);

export const tasks = t.pgTable('tasks', {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    title: t.varchar().notNull(),
    description: t.varchar(),
    ownerId: t.integer('owner_id'),
    // endDate: t.timestamp('end_date', { withTimezone: true }),
    endDate: t.varchar(),
    state: taskStatesEnum().default('Pendiente'),
    isDeleted: t.boolean('is_deleted').default(false),
    ...timestamps
});
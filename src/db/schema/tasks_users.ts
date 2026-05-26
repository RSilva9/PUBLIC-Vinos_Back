import * as t from 'drizzle-orm/pg-core';
import { tasks } from './tasks';
import { users } from './users';
import { timestamps } from '../../utils/dbHelpers';

export const tasksUsers = t.pgTable('tasks_users', {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    taskId: t.integer('task_id').references(() => tasks.id).notNull(),
    userId: t.integer('user_id').references(() => users.id).notNull(),
    ...timestamps
});
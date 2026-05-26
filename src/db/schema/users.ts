import * as t from 'drizzle-orm/pg-core';
import { timestamps } from '../../utils/dbHelpers';

export const rolesEnum = t.pgEnum('roles', ['sales', 'admin', 'superadmin'])

export const users = t.pgTable('users', {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    username: t.varchar('username', { length: 60 }).notNull(),
    password: t.varchar('password', { length: 255 }).notNull(),
    role: rolesEnum().default('admin'),
    ...timestamps
},
    (table) => [
        t.uniqueIndex('username_idx').on(table.username)
    ]
);
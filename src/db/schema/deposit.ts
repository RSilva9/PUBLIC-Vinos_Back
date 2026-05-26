import * as t from 'drizzle-orm/pg-core';
import { timestamps } from '../../utils/dbHelpers';

export const deposits = t.pgTable('deposits', {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    name: t.varchar({length: 50}).notNull(),
    address: t.varchar({length: 70}),
    isDeleted: t.boolean('is_deleted').default(false),
    ...timestamps
})
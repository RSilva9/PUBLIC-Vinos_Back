import * as t from 'drizzle-orm/pg-core';
import { timestamps } from '../../utils/dbHelpers';

export const products = t.pgTable('products', {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    code: t.varchar('code', { length: 20 }).notNull(),
    name: t.varchar('name', { length: 70 }).notNull(),
    cepa: t.varchar('cepa', { length: 50 }),
    type: t.varchar('type', { length: 50 }),
    country: t.varchar('country', { length: 70 }),
    cost: t.doublePrecision(),
    price: t.doublePrecision(),
    imageRef: t.varchar('image_ref'),
    isDeleted: t.boolean('is_deleted').default(false),
    ...timestamps
},
    (table) => [
        t.uniqueIndex('code_idx').on(table.code)
    ]
);
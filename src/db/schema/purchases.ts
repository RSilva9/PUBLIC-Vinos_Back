import * as t from 'drizzle-orm/pg-core';
import { timestamps } from '../../utils/dbHelpers';
import { suppliers } from './suppliers';

export const purchases = t.pgTable('purchases', {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    supplierId: t.integer('supplier_id').references(() => suppliers.id).notNull(),
    received: t.boolean().default(false),
    totalPrice: t.doublePrecision('total_price'),
    isDeleted: t.boolean('is_deleted').default(false),
    ...timestamps
});
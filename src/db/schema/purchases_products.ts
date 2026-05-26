import * as t from 'drizzle-orm/pg-core';
import { products } from './products';
import { purchases } from './purchases';
import { timestamps } from '../../utils/dbHelpers';
import { deposits } from './deposit';

export const purchasesProducts = t.pgTable('purchases_products', {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    purchaseId: t.integer('purchase_id').references(() => purchases.id).notNull(),
    productId: t.integer('product_id').references(() => products.id).notNull(),
    cost: t.doublePrecision('cost').notNull(),
    quantity: t.integer('quantity').notNull(),
    depositId: t.integer('deposit_id').references(() => deposits.id).notNull(),
    ...timestamps
}
    // (table) => [
    //     t.uniqueIndex('purchaseId_idx').on(table.purchaseId)
    // ]
);
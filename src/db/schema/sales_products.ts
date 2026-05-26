import * as t from 'drizzle-orm/pg-core';
import { sales } from './sales';
import { products } from './products';
import { timestamps } from '../../utils/dbHelpers';
import { deposits } from './deposit';

export const salesProducts = t.pgTable('sales_products', {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    saleId: t.integer('sale_id').references(() => sales.id).notNull(),
    productId: t.integer('product_id').references(() => products.id).notNull(),
    unitPrice: t.doublePrecision('unit_price').notNull(),
    discount: t.doublePrecision(),
    quantity: t.integer('quantity').notNull(),
    depositId: t.integer('deposit_id').references(() => deposits.id).notNull(),
    ...timestamps
}
    // (table) => [
    //     t.uniqueIndex('saleId_idx').on(table.saleId),
    //     t.uniqueIndex('productId_idx').on(table.productId)
    // ]
);
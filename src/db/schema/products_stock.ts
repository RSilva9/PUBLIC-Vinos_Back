import * as t from 'drizzle-orm/pg-core';
import { products } from './products';
import { timestamps } from '../../utils/dbHelpers';
import { deposits } from './deposit';

export const productsStock = t.pgTable('products_stock', {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    productId: t.integer('product_id').references(() => products.id).notNull(),
    depositId: t.integer('deposit_id').references(() => deposits.id).notNull(),
    stock: t.integer(),
    ...timestamps
});
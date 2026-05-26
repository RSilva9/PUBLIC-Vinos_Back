import * as t from 'drizzle-orm/pg-core';
import { timestamps } from '../../utils/dbHelpers';
import { clients } from './clients';
import { facturas } from './facturas';

export const sales = t.pgTable('sales', {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    clientId: t.integer('client_id').references(()=> clients.id),
    facturado: t.boolean().default(false),
    delivered: t.boolean().default(false),
    totalPrice: t.doublePrecision('total_price'),
    isDeleted: t.boolean('is_deleted').default(false),
    seller: t.varchar({length: 50}),
    ...timestamps
});
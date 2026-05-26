import * as t from 'drizzle-orm/pg-core';
import { sales } from './sales';

export const facturas = t.pgTable('facturas', {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    date: t.timestamp({ withTimezone: true }),
    saleId: t.integer('sale_id').references(()=> sales.id).notNull(),
    pdfUrl: t.varchar('pdf_url'),
    type: t.integer().notNull(),
    number: t.integer().notNull(),
    ptoVta: t.integer('pto_vta').notNull(),
});

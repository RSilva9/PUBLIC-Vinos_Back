import * as t from 'drizzle-orm/pg-core';
import { timestamps } from '../../utils/dbHelpers';

export const clients = t.pgTable('clients', {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    name: t.varchar('name', { length: 60 }),
    docType: t.varchar('doc_type', { length: 30 }),
    document: t.varchar('document', { length: 50 }),
    address: t.varchar('address', { length: 80 }),
    email: t.varchar({ length: 60 }).notNull(),
    phone: t.varchar('phone', { length: 40 }),
    isDeleted: t.boolean('is_deleted').default(false),
    ...timestamps
},
    (table) => [
        t.uniqueIndex('client_email_idx').on(table.email)
    ]
);
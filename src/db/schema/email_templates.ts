import * as t from 'drizzle-orm/pg-core';
import { timestamps } from '../../utils/dbHelpers';

export const emailTemplates = t.pgTable('email_templates', {
    id: t.integer().primaryKey().generatedAlwaysAsIdentity(),
    name: t.varchar({length: 50}).notNull(),
    templateJson: t.jsonb('template_json').notNull(),
    ...timestamps
});
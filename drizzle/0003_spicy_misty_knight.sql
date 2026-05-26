DROP INDEX "name_idx";--> statement-breakpoint
CREATE UNIQUE INDEX "code_idx" ON "products" USING btree ("code");
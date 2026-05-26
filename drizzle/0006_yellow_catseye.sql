ALTER TABLE "sales_products" ADD COLUMN "unit_price" integer NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "productId_idx" ON "sales_products" USING btree ("product_id");
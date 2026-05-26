ALTER TABLE "sales" DROP CONSTRAINT "sales_supplier_id_suppliers_id_fk";
--> statement-breakpoint
ALTER TABLE "purchases_products" ADD COLUMN "supplier_id" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "purchases_products" ADD CONSTRAINT "purchases_products_supplier_id_suppliers_id_fk" FOREIGN KEY ("supplier_id") REFERENCES "public"."suppliers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales" DROP COLUMN "supplier_id";
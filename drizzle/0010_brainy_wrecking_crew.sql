ALTER TABLE "purchases_products" DROP CONSTRAINT "purchases_products_supplier_id_suppliers_id_fk";
--> statement-breakpoint
ALTER TABLE "purchases" ADD COLUMN "supplier_id" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_supplier_id_suppliers_id_fk" FOREIGN KEY ("supplier_id") REFERENCES "public"."suppliers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchases_products" DROP COLUMN "supplier_id";
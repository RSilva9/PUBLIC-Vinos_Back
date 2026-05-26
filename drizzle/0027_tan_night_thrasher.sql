CREATE TABLE "facturas" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "facturas_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"date" timestamp with time zone DEFAULT now() NOT NULL,
	"sale_id" integer NOT NULL,
	"type" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "purchases_products" RENAME COLUMN "unit_price" TO "cost";--> statement-breakpoint
ALTER TABLE "deposits" ADD COLUMN "is_deleted" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "deposits" ADD COLUMN "updated_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "deposits" ADD COLUMN "created_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "deposits" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "cost" double precision;--> statement-breakpoint
ALTER TABLE "purchases_products" ADD COLUMN "deposit_id" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "facturas" ADD CONSTRAINT "facturas_sale_id_sales_id_fk" FOREIGN KEY ("sale_id") REFERENCES "public"."sales"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchases_products" ADD CONSTRAINT "purchases_products_deposit_id_deposits_id_fk" FOREIGN KEY ("deposit_id") REFERENCES "public"."deposits"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales" DROP COLUMN "factura_date";
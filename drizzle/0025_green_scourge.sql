ALTER TYPE "public"."roles" ADD VALUE 'superadmin';--> statement-breakpoint
CREATE TABLE "deposits" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "deposits_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" varchar(50) NOT NULL,
	"address" varchar(70)
);
--> statement-breakpoint
ALTER TABLE "products_stock" ADD COLUMN "deposit_id" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "products_stock" ADD CONSTRAINT "products_stock_deposit_id_deposits_id_fk" FOREIGN KEY ("deposit_id") REFERENCES "public"."deposits"("id") ON DELETE no action ON UPDATE no action;
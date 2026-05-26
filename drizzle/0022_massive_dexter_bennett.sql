ALTER TABLE "products" ALTER COLUMN "price" SET DATA TYPE double precision;--> statement-breakpoint
ALTER TABLE "purchases" ALTER COLUMN "totalPrice" SET DATA TYPE double precision;--> statement-breakpoint
ALTER TABLE "purchases_products" ALTER COLUMN "unit_price" SET DATA TYPE double precision;--> statement-breakpoint
ALTER TABLE "sales" ALTER COLUMN "totalPrice" SET DATA TYPE double precision;--> statement-breakpoint
ALTER TABLE "sales_products" ALTER COLUMN "unit_price" SET DATA TYPE double precision;--> statement-breakpoint
ALTER TABLE "sales_products" ALTER COLUMN "discount" SET DATA TYPE double precision;
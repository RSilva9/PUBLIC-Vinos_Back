import { db } from '../db';
import type { CreateSaleData } from '../models/validations/sale.schema';
import { sales } from '../db/schema/sales';
import { salesProducts } from '../db/schema/sales_products';
import { products } from '../db/schema/products';
import { and, desc, eq, sql } from 'drizzle-orm';
import { productsStock } from '../db/schema/products_stock';
import { clients } from '../db/schema/clients';
import { facturas } from '../db/schema/facturas';

export async function getAllSales(){
    try {
        const rows = await db
        .select({
            id: sales.id,
            clientId: clients.id,
            clientName: clients.name,
            delivered: sales.delivered,
            totalPrice: sales.totalPrice,
            facturado: sales.facturado,
            createdAt: sales.created_at,
            seller: sales.seller,
            productId: products.id,
            productCode: products.code,
            productName: products.name,
            productStock: productsStock.stock,
            unitPrice: salesProducts.unitPrice,
            quantity: salesProducts.quantity,
            discount: salesProducts.discount,
            facturas: sql<Array<{ id: number, pdfUrl: string }>>`
                COALESCE(
                    (
                        SELECT json_agg(json_build_object('id', f.id, 'pdfUrl', f.pdf_url))
                        FROM ${facturas} f
                        WHERE f.sale_id = ${sales.id}
                    ),
                    '[]'
                )`
            })
        .from(sales)
        .innerJoin(salesProducts, eq(salesProducts.saleId, sales.id))
        .innerJoin(products, eq(products.id, salesProducts.productId))
        .innerJoin(clients, eq(clients.id, sales.clientId))
        .innerJoin(productsStock, and(eq(products.id, productsStock.productId), eq(salesProducts.depositId, productsStock.depositId)))
        .orderBy(desc(sales.id));
        // .limit(20);
        if(!rows)
            throw new Error('La lista de ventas no existe o está vacía.');
    
        const salesMap = new Map<number, any>();

        for (const row of rows) {
            if (!salesMap.has(row.id)) {
                salesMap.set(row.id, {
                    id: row.id,
                    clientId: row.clientId,
                    clientName: row.clientName,
                    facturado: row.facturado,
                    delivered: row.delivered,
                    totalPrice: row.totalPrice,
                    createdAt: row.createdAt,
                    seller: row.seller,
                    facturas: row.facturas,
                    products: []
                });
            }
        
            salesMap.get(row.id).products.push({
                productCode: row.productCode,
                productName: row.productName,
                unitPrice: row.unitPrice,
                quantity: row.quantity,
                discount: row.discount,
                productStock: row.productStock
            });
        }
        
        return Array.from(salesMap.values());
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function createSale(data: CreateSaleData){
    try {
        return await db.transaction(async (trx)=>{
            const [sale] = await trx.insert(sales).values({
                clientId: data.clientId,
                facturado: data.facturado,
                delivered: data.delivered,
                totalPrice: data.totalPrice,
                seller: data.seller
            }).returning();
            if(!sale)
                throw new Error('No se pudo crear la venta.');
        
            const salesProductsValues = data.products.map(prod => ({
                saleId: sale?.id ?? 0,
                productId: prod.productId,
                depositId: prod.depositId,
                unitPrice: prod.unitPrice,
                quantity: prod.quantity
            }));
        
            const [saleProducts] = await trx.insert(salesProducts).values(salesProductsValues)
                .returning();
        
            const values = salesProductsValues.map(
                (p) => `(${p.productId}, ${p.depositId},${p.quantity})`
            ).join(', ');
        
            const newStock = await trx.execute(
                sql.raw(`
                    UPDATE products_stock AS ps
                    SET stock = ps.stock - pp.quantity
                    FROM (VALUES ${values}) AS pp(product_id, deposit_id, quantity)
                    WHERE ps.product_id = pp.product_id
                        AND ps.deposit_id = pp.deposit_id
                `)
            );
            if(!newStock)
                throw new Error('Error al actualizar el stock.');
        
            return { sale, saleProducts };
        });
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function updateDeliveryState(data: { saleId: number }){
    try {
        const updatedSale = await db.update(sales)
        .set(
            { 
                delivered: sql`
                CASE
                    WHEN ${sales.delivered} = true THEN false
                    ELSE true
                END
                `
            }
        )
        .where(eq(sales.id, data.saleId));
        if(!updatedSale)
            throw new Error('La venta no existe o no pudo ser actualizada. Intentá nuevamente o contactá al soporte.');
        
        return updatedSale;
    } catch (error) {
        throw new Error(`${error}`);
    }
}
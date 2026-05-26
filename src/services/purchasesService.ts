import { db } from '../db';
import type { CreatePurchaseData } from '../models/validations/purchase.schema';
import { purchases } from '../db/schema/purchases';
import { purchasesProducts } from '../db/schema/purchases_products';
import { products } from '../db/schema/products';
import { desc, eq, sql } from 'drizzle-orm';
import { productsStock } from '../db/schema/products_stock';
import { suppliers } from '../db/schema/suppliers';

export async function getAllPurchases(){
    try {
        const rows = await db
            .select({
                id: purchases.id,
                supplierId: purchases.supplierId,
                supplierName: suppliers.name,
                received: purchases.received,
                totalPrice: purchases.totalPrice,
                createdAt: purchases.created_at,
                productId: purchasesProducts.productId,
                cost: purchasesProducts.cost,
                quantity: purchasesProducts.quantity,
                productCode: products.code,
                productName: products.name
            })
            .from(purchases)
            .innerJoin(purchasesProducts, eq(purchasesProducts.purchaseId, purchases.id))
            .innerJoin(products, eq(products.id, purchasesProducts.productId))
            .innerJoin(suppliers, eq(suppliers.id, purchases.supplierId))
            .orderBy(desc(purchases.id));
        if(!rows)
            throw new Error('La lista de compras no existe o está vacía.');

        const purchasesMap = new Map<number, any>();
    
        for(const row of rows){
            if(!purchasesMap.has(row.id)){
                purchasesMap.set(row.id, {
                    id: row.id,
                    supplierId: row.supplierId,
                    supplierName: row.supplierName,
                    received: row.received,
                    totalPrice: row.totalPrice,
                    createdAt: row.createdAt,
                    products: []
                });
            }
    
            purchasesMap.get(row.id).products.push({
                productId: row.productId,
                productCode: row.productCode,
                productName: row.productName,
                cost: row.cost,
                quantity: row.quantity
            })
        }
    
        return Array.from(purchasesMap.values());
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function createPurchase(data: CreatePurchaseData){
    try {
        await db.transaction(async (trx)=>{
            const [purchase] = await trx.insert(purchases).values({
                supplierId: data.supplierId,
                received: data.received,
                totalPrice: data.totalPrice
            }).returning();
            if(!purchase)
                throw new Error('No se pudo crear la compra.');

            const purchasesProductsValues = data.products.map(prod => ({
                purchaseId: purchase?.id ?? 0,
                productId: prod.productId,
                depositId: prod.depositId,
                cost: prod.cost,
                quantity: prod.quantity
            }));
        
            const [purchaseProducts] = await trx.insert(purchasesProducts).values(purchasesProductsValues)
                .returning();
            if(!purchase)
                throw new Error('Error al cargar los productos de la compra.');
        
            const values = purchasesProductsValues.map(
                (p) => `(${p.productId}, ${p.depositId},${p.quantity})`
            ).join(', ');
        
            const newStock = await trx.execute(
                sql.raw(`
                    UPDATE products_stock AS ps
                    SET stock = ps.stock + pp.quantity
                    FROM (VALUES ${values}) AS pp(product_id, deposit_id, quantity)
                    WHERE ps.product_id = pp.product_id
                        AND ps.deposit_id = pp.deposit_id
                `)
            );
            if(!newStock)
                throw new Error('Error al actualizar el stock.');
        
            return { purchase, purchaseProducts };
        })
    } catch (error) {
        throw new Error(`${error}`);
    }
    
}

export async function updateDeliveryState(data: { purchaseId: number }){
    try {
        const updatedPurchase = await db.update(purchases)
        .set(
            { 
                received: sql`
                CASE
                    WHEN ${purchases.received} = true THEN false
                    ELSE true
                END
                `
            }
        )
        .where(eq(purchases.id, data.purchaseId));
        if(!updatedPurchase)
            throw new Error('La compra no existe o no pudo ser actualizada. Intentá nuevamente o contactá al soporte.');
    
        return updatedPurchase;
    } catch (error) {
        throw new Error(`${error}`);
    }
}
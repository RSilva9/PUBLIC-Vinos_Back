import { db } from '../db'
import type { CreateProductData } from '../models/validations/product.schema';
import { products } from '../db/schema/products';
import { productsStock } from '../db/schema/products_stock';
import { eq, desc, and, ne, sum } from 'drizzle-orm';
import { deposits } from '../db/schema/deposit';

export async function createProduct(data: CreateProductData){
    try {
        await db.transaction(async (trx)=>{
            const [product] = await trx.insert(products).values({
                code: data.code,
                name: data.name,
                cepa: data.cepa,
                type: data.type,
                country: data.country,
                cost: data.cost,
                price: data.price,
                imageRef: data.imageRef
            }).returning();
            if(!product)
                throw new Error('Ya existe un producto con este nombre.')

            const allDeposits = await trx.select().from(deposits);

            const newStock = await Promise.all(
                allDeposits.map((deposit) =>
                    trx.insert(productsStock).values({
                        productId: product?.id ?? (() => { throw new Error('Product ID is undefined'); })(),
                        stock: 0,
                        depositId: deposit.id
                    })
                )
            );
            if(!newStock)
                throw new Error('Error al actualizar el stock.');
        
            return { product };
        })
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function deleteProduct(productId: number){
    try {
        const deletedProduct = await db.update(products).set({ isDeleted: true }).where(eq(products.id, productId));
        if(!deletedProduct)
            throw new Error('Error al eliminar el producto.');
        return deletedProduct;
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function updateProduct(data: CreateProductData, productId: number){
    try {
        const existingProduct = await db.select().from(products).where(and(eq(products.name, data.name), ne(products.id, productId), eq(products.isDeleted, false)));
        if(existingProduct.length)
            throw new Error('Ya existe un producto con este nombre.');
        const updatedProduct = await db.update(products).set(data).where(eq(products.id, productId));
        if(!updatedProduct)
            throw new Error('Error al actualizar el producto.');
        return updatedProduct;
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function getAllProducts(){
    try {
        const allProducts = await db.select().from(products).where(eq(products.isDeleted, false)).orderBy(products.id);
        if(!allProducts)
            throw new Error('La lista de usuarios no existe o está vacía.');
        return allProducts;
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function getAllStock(){
    try {
        var allStock = await db.select({
            imageRef: products.imageRef,
            id: products.id,
            code: products.code,
            name: products.name,
            cepa: products.cepa,
            type: products.type,
            country: products.country,
            cost: products.cost,
            price: products.price,
            stock: productsStock.stock,
            depositId: productsStock.depositId,
            depositName: deposits.name
        })
        .from(products)
        .innerJoin(productsStock, eq(products.id, productsStock.productId))
        .innerJoin(deposits, eq(productsStock.depositId, deposits.id))
        .where(eq(products.isDeleted, false))
        .orderBy(desc(productsStock.stock));

        if(!allStock)
            throw new Error('Error al cargar el stock de los productos.');

        return allStock;
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function modifyStock(productId: number, depositId: number, newStockValue: number){
    try {
        const [currentStockRow] = await db
            .select({ stock: productsStock.stock })
            .from(productsStock)
            .where(and(eq(productsStock.productId, productId), eq(productsStock.depositId, depositId)));
        const currentStock = currentStockRow?.stock ?? 0;

        if(currentStock === 0 && newStockValue < 0){
            throw new Error('No se puede restar el stock de este producto ya que no quedan unidades en este depósito.');
        }

        const updatedStock = await db.update(productsStock)
            .set({ stock: currentStock + newStockValue })
            .where(and(eq(productsStock.productId, productId), eq(productsStock.depositId, depositId)));

        if(!updatedStock)
            throw new Error('Error al actualizar el stock.');
        return updatedStock;
    } catch (error) {
        throw new Error(`${error}`);
    }
}
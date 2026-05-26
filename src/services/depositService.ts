import { and, eq, ne } from 'drizzle-orm';
import { db } from '../db';
import { deposits } from '../db/schema/deposit';
import type { CreateDepositData } from '../models/validations/deposit.schema';
import { products } from '../db/schema/products';
import { productsStock } from '../db/schema/products_stock';

export async function getAllDeposits(){
    try {
        const allDeposits = await db.select().from(deposits).where(eq(deposits.isDeleted, false));
        if(!allDeposits)
            throw new Error ('La lista de depósitos no existe o está vacía');

        return allDeposits;
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function createDeposit(data: CreateDepositData) {
    return await db.transaction(async (trx) => {
        const existingDeposit = await trx
            .select()
            .from(deposits)
            .where(eq(deposits.name, data.name));

        if (existingDeposit.length) {
            throw new Error('Ya existe un depósito con este nombre');
        }

        const [deposit] = await trx
            .insert(deposits)
            .values({
                name: data.name,
                address: data.address,
            })
            .returning();

        if (!deposit) {
            throw new Error('Error al crear el depósito');
        }

        const allProducts = await trx
            .select({ id: products.id })
            .from(products)
            .where(eq(products.isDeleted, false));

        if (allProducts.length) {
            const stockValues = allProducts.map((p) => ({
                productId: p.id,
                depositId: deposit.id,
                stock: 0,
            }));

            await trx.insert(productsStock).values(stockValues);
        }

        return { deposit };
    });
}

export async function updateDeposit(data: CreateDepositData, depositId: number){
    try {
        const existingDeposit = await db.select().from(deposits).where(and(eq(deposits.name, data.name), ne(deposits.id, depositId), eq(deposits.isDeleted, false)));
            if(existingDeposit.length)
                throw new Error('Ya existe un depósito con este nombre.');

        const updatedDeposit = await db.update(deposits).set(data).where(eq(deposits.id, depositId));
            if(!updatedDeposit)
                throw new Error('Error al actualizar el depósito.');
    
            return updatedDeposit;
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function deleteDeposit(depositId: number){
    try {
        const deletedDeposit = await db.update(deposits).set({ isDeleted: true }).where(eq(deposits.id, depositId));
        if(!deletedDeposit)
            throw new Error('Error al eliminar el deposito.');  
        
        return deletedDeposit;
    } catch (error) {
        throw new Error(`${error}`);
    }
}
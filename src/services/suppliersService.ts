import { and, desc, eq, ne } from 'drizzle-orm';
import { db } from '../db';
import { suppliers } from '../db/schema/suppliers';
import type { CreateSupplierData } from '../models/validations/supplier.schema';

export async function getAllSuppliers(){
    try {
        const allSuppliers = await db.select().from(suppliers).where(eq(suppliers.isDeleted, false)).orderBy(desc(suppliers.id));
        if(!allSuppliers)
            throw new Error('No se pudo obtener la lista de proveedores.');
        return allSuppliers;
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function createSupplier(data: CreateSupplierData){
    try {
        const [supplier] = await db.insert(suppliers).values({
            name: data.name,
            docType: data.docType,
            document: data.document,
            address: data.address,
            email: data.email,
            phone: data.phone,
            paymentContact: data.paymentContact
        }).onConflictDoNothing({ target: suppliers.document }).returning();
        if(!supplier)
            throw new Error('Ya existe un proveedor con este documento.')
        
        return { supplier };
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function updateSupplier(data: CreateSupplierData, supplierId: number){
    try {
        const existingSupplier = await db.select().from(suppliers).where(and(eq(suppliers.document, data.document), ne(suppliers.id, supplierId), eq(suppliers.isDeleted, false)));
        if(existingSupplier.length)
            throw new Error('Ya existe un proveedor con este documento.');
        const updatedSupplier = await db.update(suppliers).set(data).where(eq(suppliers.id, supplierId));
        if(!updatedSupplier)
            throw new Error('No se pudo actualizar el proveedor.')

        return updatedSupplier;
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function deleteSupplier(supplierId: number){
    const deletedSupplier = await db.update(suppliers).set({ isDeleted: true }).where(eq(suppliers.id, supplierId));
    return deletedSupplier;
}
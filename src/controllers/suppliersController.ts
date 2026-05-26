import { createSupplier, getAllSuppliers, updateSupplier, deleteSupplier } from "../services/suppliersService";
import { type CreateSupplierData, createSupplierSchema } from "../models/validations/supplier.schema";

export async function getAllSuppliersController(){
    return await getAllSuppliers();
}

export async function createSupplierController(body: CreateSupplierData){
    const data = createSupplierSchema.parse(body);
    return await createSupplier(data);
}

export async function updateSupplierController(data: CreateSupplierData, supplierId: number){
    return await updateSupplier(data, supplierId);
}

export async function deleteSupplierController(supplierId: number){
    return await deleteSupplier(supplierId);
}
import { createPurchaseSchema, type CreatePurchaseData } from "../models/validations/purchase.schema";
import { getAllPurchases, createPurchase, updateDeliveryState } from "../services/purchasesService";

export async function getAllPurchasesController(){
    const fetchedPurchases = await getAllPurchases();
    return fetchedPurchases.map(purchase=>({
        ...purchase,
        createdAt: new Date(purchase.createdAt).toLocaleString('es-AR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).replace(',', '')
    }))
};

export async function createPurchaseController(body: CreatePurchaseData){
    const data = createPurchaseSchema.parse(body);
    return await createPurchase(data);
};

export async function updateDeliveryStateController(data: { purchaseId: number }){
    const updatedPurchase = await updateDeliveryState(data);
    return updatedPurchase;
}
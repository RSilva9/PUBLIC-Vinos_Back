import { createSaleSchema, type CreateSaleData } from "../models/validations/sale.schema";
import { getAllSales, createSale, updateDeliveryState } from "../services/salesService";

export async function getAllSalesController(){
    const fetchedSales = await getAllSales();
    return fetchedSales.map(sale=>({
        ...sale,
        createdAt: new Date(sale.createdAt).toLocaleString('es-AR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        }).replace(',', '')
    }))
};

export async function createSaleController(body: CreateSaleData){
    const data = createSaleSchema.parse(body);
    return await createSale(data);
};

export async function updateDeliveryStateController(data: { saleId: number }){
    const updatedSale = await updateDeliveryState(data);
    return updatedSale;
}
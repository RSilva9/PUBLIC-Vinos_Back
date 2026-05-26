import { Elysia } from 'elysia';
import type { CreatePurchaseData } from '../models/validations/purchase.schema';
import { createPurchaseController, getAllPurchasesController, updateDeliveryStateController } from '../controllers/purchasesController';

const purchaseRoutes = new Elysia({ prefix: '/compras' })
    .get('/lista-de-compras', async(set: any   
    )=>{
        try {
            const allPurchases = await getAllPurchasesController();
            set.status = 201;
            return allPurchases;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

    .post('/cargar-compra', async({body, set}:
        {
            body: CreatePurchaseData,
            set: any
        }
    )=>{
        try {
            const newPurchase = await createPurchaseController(body);
            set.status = 201;
            return newPurchase;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

    .put('/toggle-recibido', async({body, set}:
        {
            body: { 
                purchaseId: number
            },
            set: any
        }
    )=>{
        try {
            const updatedPurchase = await updateDeliveryStateController(body);
            set.status = 201;
            return updatedPurchase
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

export default purchaseRoutes;
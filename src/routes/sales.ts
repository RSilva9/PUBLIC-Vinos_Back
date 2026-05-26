import { Elysia } from 'elysia';
import type { CreateSaleData } from '../models/validations/sale.schema';
import { createSaleController, getAllSalesController, updateDeliveryStateController } from '../controllers/salesController';
import { isAuthenticated } from '../middlewares/auth';

const saleRoutes = new Elysia({ prefix: '/ventas' })
    .get('/lista-de-ventas', async(set: any
    )=>{
        try {
            const allSales = await getAllSalesController();
            set.status = 201;
            return allSales;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

    .post('/cargar-venta', async({body, set}:
        {
            body: CreateSaleData,
            set: any
        }
    )=>{
        try {
            const newSale = await createSaleController(body);
            set.status = 201;
            return newSale;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    }, {
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

    .put('/toggle-enviado', async({body, set}:
        {
            body: { 
                saleId: number
            },
            set: any
        }
    )=>{
        try {
            const updatedSale = await updateDeliveryStateController(body);
            set.status = 201;
            return updatedSale
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    }, {
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

export default saleRoutes;
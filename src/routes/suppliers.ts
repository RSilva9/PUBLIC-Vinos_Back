import { Elysia } from 'elysia';
import { isAuthenticated } from '../middlewares/auth';
import { createSupplierController, deleteSupplierController, getAllSuppliersController, updateSupplierController } from '../controllers/suppliersController';
import type { CreateSupplierData } from '../models/validations/supplier.schema';

const supplierRoutes = new Elysia({ prefix: '/proveedores' })
    .get('/lista-de-proveedores', async(set: any
    )=>{
        try {
            const allSuppliers = await getAllSuppliersController();
            set.status = 201;
            return allSuppliers;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

    .post('/crear-proveedor', async({body, set}: 
        {
            body: CreateSupplierData,
            set: any
        }
    )=>{
        try {
            const newSupplier = await createSupplierController(body);
            set.status = 201;
            return newSupplier;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    }, {
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

    .post('/eliminar-proveedor', async({body, set}: 
        {
            body: { supplierId: number },
            set: any
        }
    )=>{
        try {
            const deletedSupplier = await deleteSupplierController(body.supplierId);
            set.status = 201;
            return deletedSupplier;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    },{
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

    .put('/editar-proveedor', async({body, set}:
        {
            body: 
            { 
                data: CreateSupplierData,
                supplierId: number
            },
            set: any
        }
    )=>{
        try {
            const updatedSupplier = await updateSupplierController(body.data, body.supplierId);
            set.status = 201;
            return updatedSupplier;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    },{
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

export default supplierRoutes;
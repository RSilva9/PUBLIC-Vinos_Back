import { Elysia } from 'elysia';
import type { CreateProductData, ModifyStockData } from '../models/validations/product.schema';
import { createProductController, deleteProductController, getAllProductsController, getAllStockController, modifyStockController, updateProductController } from '../controllers/productsController';
import { isAuthenticated } from '../middlewares/auth';

const productRoutes = new Elysia({ prefix: '/productos' })
    .get('/lista-de-productos', async(set: any
    )=>{
        try {
            const allProducts = await getAllProductsController();
            set.status = 201;
            return allProducts;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

    .get('/productos-stock', async(set: any
    )=>{
        try {
            const allStock = await getAllStockController();
            set.status = 201;
            return allStock;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

    .post('/crear-producto', async({body, set}:
        {
            body: CreateProductData,
            set: any
        }
    )=>{
        try {
            const newProduct = await createProductController(body);
            set.status = 201;
            return newProduct;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    }, {
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

    .post('/eliminar-producto', async({body, set}:
        {
            body: { productId: number },
            set: any
        }
    )=>{
        try {
            const deletedProduct = await deleteProductController(body.productId);
            set.status = 201;
            return deletedProduct;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    }, {
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

    .put('/editar-producto', async({body, set}:
        {
            body: 
            { 
                data: CreateProductData,
                productId: number
            },
            set: any
        }
    )=>{
        try {
            const updatedProduct = await updateProductController(body.data, body.productId);
            set.status = 201;
            return updatedProduct;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    }, {
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

    .put('/modificar-stock', async({body, set}: 
        {
            body: ModifyStockData,
            set: any
        }
    )=> {
        try {
            const updatedStock = await modifyStockController(body);
            set.status = 201;
            return updatedStock;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

export default productRoutes;
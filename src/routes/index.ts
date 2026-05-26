import userRoutes from './users';
import productRoutes from './products';
import clientRoutes from './clients';
import saleRoutes from './sales'
import supplierRoutes from './suppliers';
import purchaseRoutes from './purchases';
import afipRoutes from './afip';
import mailingRoutes from './mailing';
import taskRoutes from './tasks';
import depositRoutes from './deposits';

export default 
    [
        userRoutes, 
        productRoutes, 
        clientRoutes, 
        saleRoutes, 
        supplierRoutes, 
        purchaseRoutes, 
        afipRoutes,
        mailingRoutes,
        taskRoutes,
        depositRoutes
    ];
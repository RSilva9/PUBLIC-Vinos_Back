import { Elysia } from 'elysia';
import { isAuthenticated } from '../middlewares/auth';
import { getAllDepositsController, createDepositController, deleteDepositController, updateDepositController } from '../controllers/depositController';
import type { CreateDepositData } from '../models/validations/deposit.schema';

const depositRoutes = new Elysia({ prefix: '/depositos' })
    .get('/lista-de-depositos', async(set: any
    )=>{
        try {
            const allDeposits = await getAllDepositsController();
            set.status = 201;
            return allDeposits;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

    .post('/crear-deposito', async({body, set}:
        {
            body: CreateDepositData,
            set: any
        }
    )=>{
        try {
            const newDeposit = await createDepositController(body);
            set.status = 201;
            return newDeposit;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

    .put('/editar-deposito', async({body, set}:
        {
            body: 
            { 
                data: CreateDepositData,
                depositId: number
            },
            set: any
        }
    )=>{
        try {
            const updatedDeposit = await updateDepositController(body.data, body.depositId);
            set.status = 201;
            return updatedDeposit;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    },{
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

    .post('/eliminar-deposito', async({body, set}: 
        {
            body: { depositId: number },
            set: any
        }
    )=>{
        try {
            const deletedDeposit = await deleteDepositController(body.depositId);
            set.status = 201;
            return deletedDeposit;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    },{
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

export default depositRoutes;
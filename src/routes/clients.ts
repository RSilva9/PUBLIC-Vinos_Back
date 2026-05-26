import { Elysia } from 'elysia';
import { isAuthenticated } from '../middlewares/auth';
import { createClientController, deleteClientController, getAllClientsController, updateClientController } from '../controllers/clientsController';
import type { CreateClientData } from '../models/validations/client.schema';

const clientRoutes = new Elysia({ prefix: '/clientes' })
    .get('/lista-de-clientes', async(set: any
    )=>{
        try {
            const allClients = await getAllClientsController();
            set.status = 201;
            return allClients;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

    .post('/crear-cliente', async({body, set}: 
        {
            body: CreateClientData,
            set: any
        }
    )=>{
        try {
            const newClient = await createClientController(body);
            set.status = 201;
            return newClient;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    },{
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

    .post('/eliminar-cliente', async({body, set}: 
        {
            body: { clientId: number },
            set: any
        }
    )=>{
        try {
            const deletedClient = await deleteClientController(body.clientId);
            set.status = 201;
            return deletedClient;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    },{
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

    .put('/editar-cliente', async({body, set}:
        {
            body: 
            { 
                data: CreateClientData,
                clientId: number
            },
            set: any
        }
    )=>{
        try {
            const updatedClient = await updateClientController(body.data, body.clientId);
            set.status = 201;
            return updatedClient;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    },{
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

export default clientRoutes;
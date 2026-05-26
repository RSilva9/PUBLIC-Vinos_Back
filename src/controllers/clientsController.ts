import { createClientSchema, type CreateClientData } from '../models/validations/client.schema';
import { createClient, deleteClient, getAllClients, updateClient } from '../services/clientsService';

export async function getAllClientsController(){
    return await getAllClients();
}

export async function createClientController(body: CreateClientData){
    const data = createClientSchema.parse(body);
    return await createClient(data);
}

export async function updateClientController(data: CreateClientData, clientId: number){
    return await updateClient(data, clientId);
}

export async function deleteClientController(clientId: number){
    return await deleteClient(clientId);
}
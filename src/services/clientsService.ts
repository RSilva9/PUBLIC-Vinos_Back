import { db } from '../db';
import { clients } from '../db/schema/clients';
import type { CreateClientData } from '../models/validations/client.schema';
import { and, desc, eq, ne } from 'drizzle-orm';

export async function getAllClients(){
    try {
        const allClients = await db.select().from(clients).where(eq(clients.isDeleted, false)).orderBy(desc(clients.id));
        if(!allClients)
            throw new Error('La lista de plantillas no existe o está vacía.');

        return allClients
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function createClient(data: CreateClientData){
    try {
        const existingClient = await db.select().from(clients).where(and(eq(clients.document, data.document), eq(clients.isDeleted, false)));
        if (existingClient.length)
            throw new Error('Ya existe un usuario con este documento.');

        const [client] = await db.insert(clients).values({
            name: data.name,
            docType: data.docType,
            document: data.document,
            address: data.address,
            email: data.email,
            phone: data.phone
        }).returning();
        if (!client)
            throw new Error('Error al crear el usuario.');

        return { client };
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function updateClient(data: CreateClientData, clientId: number){
    try {
        const existingClient = await db.select().from(clients).where(and(eq(clients.document, data.document), ne(clients.id, clientId), eq(clients.isDeleted, false)));
        if(existingClient.length)
            throw new Error('Ya existe un cliente con este documento.');
        
        const updatedClient = await db.update(clients).set(data).where(eq(clients.id, clientId));
        if(!updatedClient)
            throw new Error('Error al actualizar el cliente.');

        return updatedClient;
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function deleteClient(clientId: number){
    try {
        const deletedClient = await db.update(clients).set({ isDeleted: true}).where(eq(clients.id, clientId));
        if(!deletedClient)
            throw new Error('Error al eliminar el cliente.');  
        
        return deletedClient;
    } catch (error) {
        throw new Error(`${error}`);
    }
}


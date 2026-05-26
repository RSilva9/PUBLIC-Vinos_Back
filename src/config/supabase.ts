import { afip, CUIT } from './config';
import { promises as fs } from 'fs';
import path from 'path';

const STORAGE_DIR = '/app/storage/';
const TICKETS_DIR = path.join(STORAGE_DIR, 'tickets');
const FACTURAS_DIR = path.join(STORAGE_DIR, 'facturasEmitidas');

const TICKET_PATH = path.join(TICKETS_DIR, `ticket-${CUIT}.json`);

console.log(`📂 Storage configurado en: ${STORAGE_DIR}`);
console.log(`🎫 Ruta del ticket: ${TICKET_PATH}`);

async function ensureStorageDirs(): Promise<void> {
    try {
        await fs.mkdir(TICKETS_DIR, { recursive: true });
        await fs.mkdir(FACTURAS_DIR, { recursive: true });
    } catch (error) {
        console.error('Error creando directorios de storage:', error);
        throw error;
    }
}

async function readTicket(): Promise<any | null> {
    try {
        console.log(`🔍 Intentando leer ticket desde: ${TICKET_PATH}`);
        const data = await fs.readFile(TICKET_PATH, 'utf-8');
        console.log(`✅ Ticket leído exitosamente (${data.length} caracteres)`);
        return JSON.parse(data);
    } catch (error: any) {
        if (error.code === 'ENOENT') {
            console.log(`❌ Archivo no existe: ${TICKET_PATH}`);
            return null; // Archivo no existe
        }
        console.error('❌ Error leyendo ticket:', error);
        throw error;
    }
}

async function saveTicket(ticket: any): Promise<void> {
    try {
        console.log(`📝 Intentando guardar ticket en: ${TICKET_PATH}`);
        await ensureStorageDirs();
        const ticketJSON = JSON.stringify(ticket, null, 2);
        await fs.writeFile(TICKET_PATH, ticketJSON, 'utf-8');
        console.log(`✅ Ticket guardado exitosamente en: ${TICKET_PATH}`);
        
        // Verificar que se guardó
        const exists = await fs.access(TICKET_PATH).then(() => true).catch(() => false);
        if (!exists) {
            throw new Error('El archivo se escribió pero no existe después');
        }
    } catch (error) {
        console.error('❌ Error guardando ticket:', error);
        throw error;
    }
}

export async function obtainOrCreateTicket(): Promise<void> {
    console.log(`🔍 Buscando ticket en: ${TICKET_PATH}`);
    await ensureStorageDirs();
    
    const existingTicket = await readTicket();
    
    if (existingTicket) {
        console.log("📄 Ticket encontrado, verificando validez...");
        afip.electronicBillingService.setCredentials(existingTicket);
        const stillValid = afip.electronicBillingService.isCredentialStillValid();
        
        if (stillValid) {
            console.log("✅ Ticket vigente cargado desde storage local");
            return;
        }
        
        console.log("⚠️ Ticket expirado, se generará uno nuevo");
    } else {
        console.log("ℹ️ No hay ticket previo, se generará uno nuevo");
    }
    
    try {
        console.log("🔐 Solicitando nuevo ticket a AFIP...");
        const newTicket = await afip.electronicBillingService.login();
        afip.electronicBillingService.setCredentials(newTicket);
        
        // Guardar el nuevo ticket
        await saveTicket(newTicket);
        
        console.log("✅ Nuevo ticket generado y guardado en storage local");
    } catch (error: any) {
        if (error.message && error.message.includes('alreadyAuthenticated')) {
            console.log("⚠️ AFIP indica que ya hay un ticket válido. Reintentando en 1 minuto...");
            console.log("💡 Tip: Este error se resuelve solo esperando unos minutos.");
            return;
        }
        throw error;
    }
}

export async function savePdfFactura(fileName: string, pdfBuffer: Buffer): Promise<string> {
    try {
        await ensureStorageDirs();
        const filePath = path.join(FACTURAS_DIR, fileName);
        await fs.writeFile(filePath, pdfBuffer);
        return `facturasEmitidas/${fileName}`;
    } catch (error) {
        console.error('Error guardando PDF:', error);
        throw new Error('No se pudo guardar el PDF');
    }
}

export async function getPdfFactura(pdfUrl: string): Promise<Buffer> {
    try {
        const filePath = path.join(STORAGE_DIR, pdfUrl);
        return await fs.readFile(filePath);
    } catch (error) {
        console.error('Error leyendo PDF:', error);
        throw new Error('No se pudo leer el PDF');
    }
}

export async function pdfExists(pdfUrl: string): Promise<boolean> {
    try {
        const filePath = path.join(STORAGE_DIR, pdfUrl);
        await fs.access(filePath);
        return true;
    } catch {
        return false;
    }
}

export { STORAGE_DIR, TICKETS_DIR, FACTURAS_DIR };
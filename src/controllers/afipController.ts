import { afipInfoService, emitirFactura, getFacturas, getPdfUrl } from "../services/afipService";
import { type FacturaRequestData, type ClienteRequestData, facturaRequestSchema, clienteRequestSchema } from "../models/validations/afip.schema";

export async function emitirFacturaController(factura: FacturaRequestData, cliente: ClienteRequestData, saleId: number){
    const facturaData = facturaRequestSchema.parse(factura);
    const clienteData = clienteRequestSchema.parse(cliente);
    return await emitirFactura(facturaData, clienteData, saleId);
}

export async function getFacturasController(saleId: number){
    return await getFacturas(saleId);
}

export async function getPdfUrlController(facturaId: number){
    return await getPdfUrl(facturaId);
} 

export async function getAfipInfoController(requestedInfo: string){
    switch(requestedInfo){
        case "documentos":
            return afipInfoService.obtenerTiposDeDocumentos();
        case "comprobantes":
            return afipInfoService.obtenerTiposDeComprobantes();
        case "alicuotas":
            return afipInfoService.obtenerTiposDeAlicuotas();
        case "conceptos":
            return afipInfoService.obtenerTiposDeConceptos();
        case "tributos":
            return afipInfoService.obtenerTiposDeTributos();
    }
}
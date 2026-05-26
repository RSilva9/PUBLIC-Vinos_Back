import { Elysia } from 'elysia';
import { emitirFacturaController, getAfipInfoController, getFacturasController, getPdfUrlController } from '../controllers/afipController';
import type { FacturaRequestData, ClienteRequestData } from '../models/validations/afip.schema';
import { generarFacturaPDF, getPdfUrl } from '../services/afipService';

const afipRoutes = new Elysia({ prefix: '/afip'})
    .post('/emitir-factura', async({body, set}:
        {
            body: {
                factura: FacturaRequestData,
                cliente: ClienteRequestData,
                saleId: number
            },
            set: any
        }
    )=>{
        try {
            const newFactura = await emitirFacturaController(body.factura, body.cliente, body.saleId);
            set.status = 201;
            return newFactura;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

    .get('/lista-de-facturas/:saleId', async({params, set}   
    )=>{
        try {
            const { saleId } = params;
            const requestedFacturas = await getFacturasController(Number(saleId));
            set.status = 201;
            return requestedFacturas;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

    .get('/facturaPdfUrl/:facturaId', async({params, set}
    )=>{
        try {
            const facturaId = parseInt(params.facturaId);
            const requestedUrl = await getPdfUrlController(facturaId);
            set.status = 201;
            return requestedUrl;
        } catch (error: any) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

    .get('/obtener-info/:requestedInfo', async({ params, set }
    )=>{
        try {
            const { requestedInfo } = params;
            const requestedAfipInfo = await getAfipInfoController(requestedInfo);
            set.status = 201;
            return requestedAfipInfo
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

export default afipRoutes;
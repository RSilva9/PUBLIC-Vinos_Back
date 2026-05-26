import { afip } from '../config/config';
import type { ClienteRequestData, FacturaRequestData } from '../models/validations/afip.schema';
import fs from 'fs';
import path from 'path';
import qrcode from 'qrcode';
import htmlPdf from 'html-pdf'
import type { ICreateVoucherResult } from 'afip.ts';
import { handleCondicionIVA, handleTipoComprobante } from '../utils/afipHelpers';
import { DateTime } from 'luxon';
import { db } from '../db';
import { sales } from '../db/schema/sales';
import { and, eq } from 'drizzle-orm';
import { savePdfFactura, obtainOrCreateTicket, getPdfFactura, pdfExists } from '../config/supabase';
import { facturas } from '../db/schema/facturas';
import puppeteer from 'puppeteer';

export async function emitirFactura(factura: FacturaRequestData, cliente: ClienteRequestData, saleId: number){
    try {
        await obtainOrCreateTicket();
    
        const date = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
        .toISOString()
        .split("T")[0] || '';

        const lastVoucher = await afipInfoService.obtenerUltimoNumeroDeFactura(factura.ptoVta, factura.tipoCbte);
        const nextCbteNro = (lastVoucher?.CbteNro ?? 0) + 1;

        const baseData: any = {
            CantReg: 1,
            PtoVta: factura.ptoVta,
            CbteTipo: factura.tipoCbte,
            Concepto: 1,
            DocTipo: cliente.tipoDocumento,
            DocNro: cliente.documento,
            CbteDesde: nextCbteNro,
            CbteHasta: nextCbteNro,
            CbteFch: date.replace(/-/g, ""),
            ImpTotal: factura.importeTotal,
            ImpTotConc: factura.importeNetoNoGravado,
            ImpNeto: factura.importeNetoGravado,
            ImpOpEx: factura.importeExentoIVA,
            ImpIVA: factura.importeIVA,
            ImpTrib: factura.importeTotalTributos,
            MonId: "PES",
            MonCotiz: 1,
            CondicionIVAReceptorId: cliente.condIva,
            Iva: [
                {
                    Id: 5, // 21%
                    BaseImp: factura.importeNetoGravado,
                    Importe: factura.importeIVA,
                },
            ]
        };

        if (factura.tipoCbte === 8) {
            const fetchedFactura = await db
                .select({
                    ptoVta: facturas.ptoVta,
                    numero: facturas.number,
                    tipo: facturas.type,
                })
                .from(facturas)
                .where(eq(facturas.saleId, saleId));

            const asoc = fetchedFactura?.[0];

            if (asoc) {
                baseData.CbtesAsoc = [
                    {
                        Tipo: asoc.tipo,
                        PtoVta: asoc.ptoVta,
                        Nro: asoc.numero
                    },
                ];
            }
        }

        const data: any = baseData;

        // Tip: .createInvoice() es un alias de .createVoucher()
        const res = await afip.electronicBillingService.createVoucher(data);
        if(!res)
            throw new Error('Error al emitir la factura.');

        if(res.response.FeCabResp.Resultado === 'R')
            throw new Error('Los datos de la factura fueron rechazados por ARCA. Revisalos e intentá de nuevo.');

        const facturaTransaction = await db.transaction(async (trx) => {
            const newFactura = await trx.insert(facturas).values({
                type: factura.tipoCbte,
                saleId: saleId,
                date: DateTime.now().setZone('America/Argentina/Buenos_Aires').toJSDate(),
                number: data.CbteHasta + 1,
                ptoVta: data.PtoVta
            });

            await trx.update(sales).set({facturado: true}).where(eq(sales.id, saleId)).returning();
            return newFactura;
        })

        if(!facturaTransaction)
            throw new Error('Error al marcar la venta como facturada.');

        const pdfUrl = await generarFacturaPDF(factura, cliente, res, saleId);

        return { res, facturaTransaction, pdfUrl };
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function generarFacturaPDF(factura: FacturaRequestData, cliente: ClienteRequestData, res: ICreateVoucherResult, saleId: number): Promise<string>{
    const date = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0] || '';

    const datosFactura = {
        tipo: await handleTipoComprobante(factura.tipoCbte),
        empresa: 'Mi Empresa S.A.',
        razonSocial: 'Mi Empresa S.A.',
        domicilio: 'Av. Inventada 123',
        condicionIVA: 'Responsable Inscripto',
        puntoVenta: factura.ptoVta,
        numero: ((await afipInfoService.obtenerUltimoNumeroDeFactura(factura.ptoVta, factura.tipoCbte)).CbteNro + 1).toString().padStart(8, '0'),
        fecha: date.replace(/-/g, "/"),
        cuit: '20-44363811-4',
        iibb: '123456789',
        inicioActividades: '01/01/2022',
        clienteNombre: cliente.razonSocial,
        clienteCUIT: cliente.documento,
        clienteCondIVA: handleCondicionIVA(cliente.condIva),
        clienteDomicilio: cliente.domicilio,
        condicionVenta: factura.condVenta,
        productos: factura.productosFactura,
        subtotal: factura.importeNetoGravado,
        otrosTributos: factura.importeTotalTributos,
        importeIVA: factura.importeIVA,
        total: factura.importeTotal,
        cae: res.cae,
        caeVto: res.caeFchVto,
        qrBase64: '<IMAGEN_QR_AQUI>',
        comprobanteAsociado: '',
        mostrarComprobanteAsociado: false
    };

    const dataAFIP = {
        ver: 1,
        fecha: date,
        cuit: 20443638114,
        ptoVta: factura.ptoVta,
        tipoCmp: factura.tipoCbte,
        nroCmp: (await afipInfoService.obtenerUltimoNumeroDeFactura(factura.ptoVta, factura.tipoCbte)).CbteNro + 1,
        importe: factura.importeTotal,
        moneda: 'PES',
        ctz: 1,
        tipoDocRec: cliente.tipoDocumento,
        nroDocRec: cliente.documento,
        tipoCodAut: 'E',
        codAut: res.cae
    };

    const dataAFIPBase64 = Buffer.from(JSON.stringify(dataAFIP)).toString('base64');
    const qrUrl = 'https://www.afip.gob.ar/fe/qr/?p=' + dataAFIPBase64;
    const qrBase64 = await qrcode.toDataURL(qrUrl);
    datosFactura.qrBase64 = qrBase64;

    let html = fs.readFileSync(path.resolve('./src/config/afip/bill.html'), 'utf-8');

    // Si es nota de crédito (tipo 8), buscamos la información del comprobante asociado
    if (factura.tipoCbte === 8) {
        const fetchedFactura = await db
            .select({
                ptoVta: facturas.ptoVta,
                numero: facturas.number,
                tipo: facturas.type,
            })
            .from(facturas)
            .where(eq(facturas.saleId, saleId));

        const asoc = fetchedFactura?.[0];
        if (asoc) {
            datosFactura.comprobanteAsociado = `Factura ${await handleTipoComprobante(asoc.tipo)} ${asoc.ptoVta.toString().padStart(4, '0')}-${asoc.numero.toString().padStart(8, '0')}`;
            datosFactura.mostrarComprobanteAsociado = true;
        }
    }

    html = html
        .replace('B', datosFactura.tipo ?? "")
        .replace('Factura B', `Factura ${datosFactura.tipo}`)
        .replace(/Empresa imaginaria S\.A\./g, datosFactura.empresa)
        .replace('CALLECLIENTE', datosFactura.clienteDomicilio)
        .replace('Responsable inscripto', datosFactura.condicionIVA)
        .replace('0001', datosFactura.puntoVenta.toString())
        .replace('000000032', datosFactura.numero)
        .replace('25/10/2023', datosFactura.fecha.replace(/(\d{4})(\d{2})(\d{2})/, '$3/$2/$1'))
        .replace('CUILCLIENTE', datosFactura.clienteCUIT.toString())
        .replace('12345432', datosFactura.iibb)
        .replace('Pepe perez', datosFactura.clienteNombre)
        .replace('Consumidor final', datosFactura.clienteCondIVA ?? "")
        .replace('Efectivo', datosFactura.condicionVenta)
        .replace('COMPROBASOC', datosFactura.comprobanteAsociado)
        .replace('12345678912345', datosFactura.cae)
        .replace('05/11/2023', datosFactura.caeVto.replace(/(\d{4})(\d{2})(\d{2})/, '$3/$2/$1'))
        .replace('srcqr', datosFactura.qrBase64)

    if (datosFactura.mostrarComprobanteAsociado) {
        html = html.replace('class="comprobante-asoc"', 'class="comprobante-asoc show"');
    }

    const detalleHTML = datosFactura.productos.map(p => `
    <tr>
        <td>${p.codigo}</td>
        <td>${p.descripcion}</td>
        <td>${p.cantidad}</td>
        <td>Unidad</td>
        <td>${p.precioUnit}</td>
        <td>${p.bonif}</td>
        <td>${p.impBonif}</td>
        <td>${p.subtotal}</td>
    </tr>`).join('\n');
    
    html = html.replace(
        /<tr>\s*<td>321<\/td>[\s\S]*?<\/tr>/,
        detalleHTML
    );
    
    html = html
        .replace(/<strong>Subtotal: \$<\/strong>\s*<\/p>\s*<p class="col-2 margin-b-0">\s*<strong>150,00<\/strong>/,
                `<strong>Subtotal: $</strong></p><p class="col-2 margin-b-0"><strong>${datosFactura.subtotal}</strong>`)
        .replace(/<strong>Importe Otros Tributos: \$<\/strong>\s*<\/p>\s*<p class="col-2 margin-b-0">\s*<strong>0,00<\/strong>/,
                `<strong>Importe Otros Tributos: $</strong></p><p class="col-2 margin-b-0"><strong>${datosFactura.otrosTributos}</strong>`)
        .replace(/<strong>Importe IVA \(21%\): \$<\/strong>\s*<\/p>\s*<p class="col-2 margin-b-0">\s*<strong>IMPORTEIVA<\/strong>/,
            `<strong>Importe IVA (21%): $</strong></p><p class="col-2 margin-b-0"><strong>${datosFactura.importeIVA}</strong>`)
        .replace(/<strong>Importe total: \$<\/strong>\s*<\/p>\s*<p class="col-2 margin-b-0">\s*<strong>150,00<\/strong>/,
                `<strong>Importe total: $</strong></p><p class="col-2 margin-b-0"><strong>${datosFactura.total}</strong>`)

    const newFacturaDate = await db.select({date: facturas.date}).from(facturas).where(eq(facturas.saleId, saleId));

    const invoiceDate = newFacturaDate?.[0]?.date ?? new Date();
    const formattedDate = DateTime.fromJSDate(invoiceDate, { zone: 'America/Argentina/Buenos_Aires' }).toFormat("yyyyLLdd-HHmmss");

    const formattedClientName = cliente.razonSocial
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9 ]/g, "")
        .replace(/\s+/g, "-")
        .toLowerCase();

    const fileName = `factura-${formattedDate}-${formattedClientName}-${factura.tipoCbte}-${datosFactura.numero}.pdf`;

    try {
        const browser = await puppeteer.launch({
            headless: true,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-gpu'
            ]
        });

        const page = await browser.newPage();
        
        await page.setContent(html, {
            waitUntil: 'networkidle0'
        });

        const pdfBuffer = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: {
                top: '15px',
                right: '10px',
                bottom: '10px',
                left: '10px'
            },
            scale: 0.9
        });

        await browser.close();

        const pdfUrl = await savePdfFactura(fileName, Buffer.from(pdfBuffer));

        await db.update(facturas)
            .set({ pdfUrl })
            .where(and(
                eq(facturas.saleId, saleId), 
                eq(facturas.type, factura.tipoCbte)
            ));

        console.log('✅ PDF generado con Puppeteer y guardado en storage local');
        return pdfUrl;

    } catch (error) {
        console.error("Error generando PDF:", error);
        throw new Error("No se pudo generar el PDF");
    }
}

export async function getFacturas(saleId: number){
    try {
        const requestedFacturas = await db.select().from(facturas).where(eq(facturas.saleId, saleId));
        if(!requestedFacturas)
            throw new Error('No existen facturas para esta venta.');

        return requestedFacturas;
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function getPdfUrl(facturaId: number): Promise<string> {
    try {
        const requestedFactura = await db
            .select()
            .from(facturas)
            .where(eq(facturas.id, facturaId));
        
        if (!requestedFactura[0]?.pdfUrl) {
            throw new Error('Factura no tiene PDF asociado');
        }

        // Verificar que el archivo exista
        const exists = await pdfExists(requestedFactura[0].pdfUrl);
        if (!exists) {
            throw new Error('Archivo PDF no encontrado');
        }

        const baseUrl = process.env.BASE_URL || 'http://localhost:8000';
        return `${baseUrl}/${requestedFactura[0]?.pdfUrl}`;
    } catch (error) {
        console.error('Error generando URL del PDF:', error);
        throw new Error(`Error generando URL: ${error}`);
    }
}

export const afipInfoService = {
    async obtenerUltimoNumeroDeFactura(ptoVta: number, tipoCbte: number){
        try {
            const lastVoucher = await afip.electronicBillingService.getLastVoucher(ptoVta, tipoCbte);
            return lastVoucher;
        } catch (error) {
            throw new Error(`No se pudo obtener el número de comprobante: ${error}`);
        }
    },
    
    async obtenerInformacionComprobante(numCbte: number, ptoVta: number, tipoCbte: number){
        try {
            const voucherInfo = await afip.electronicBillingService.getVoucherInfo(numCbte, ptoVta, tipoCbte);
            return voucherInfo;
        } catch (error) {
            throw new Error(`No se pudo obtener la información del comprobante: ${error}`);
        }
    },
    
    async obtenerPuntosDeVenta(){
        try {
            const salesPoints = await afip.electronicBillingService.getSalesPoints();
            return salesPoints;
        } catch (error) {
            throw new Error(`No se pudieron obtener los puntos de venta: ${error}`);
        }
    },
    
    async obtenerTiposDeComprobantes(){
        try {
            const voucherTypes = await afip.electronicBillingService.getVoucherTypes();
            return voucherTypes;
        } catch (error) {
            throw new Error(`No se pudieron obtener los tipos de comprobantes: ${error}`);
        }
    },
    
    async obtenerTiposDeConceptos(){
        try {
            const conceptTypes = await afip.electronicBillingService.getConceptTypes();
            return conceptTypes;
        } catch (error) {
            throw new Error(`No se pudieron obtener los tipos de conceptos: ${error}`)
        }
    },
    
    async obtenerTiposDeDocumentos(){
        try {
            const documentTypes = await afip.electronicBillingService.getDocumentTypes();
            return documentTypes;
        } catch (error) {
            throw new Error(`No se pudieron obtener los tipos de documentos: ${error}`);
        }
    },
    
    async obtenerTiposDeAlicuotas(){
        try {
            const aliquotTypes = await afip.electronicBillingService.getAliquotTypes();
            return aliquotTypes;
        } catch (error) {
            throw new Error(`No se pudieron obtener los tipos de alícuotas : ${error}`);
        }
    },

    async obtenerTiposDeMonedas(){
        try {
            const currencyTypes = await afip.electronicBillingService.getCurrenciesTypes();
            return currencyTypes;
        } catch (error) {
            throw new Error(`No se pudieron obtener los tipos de monedas : ${error}`);
        }
    },

    async obtenerTiposDeOpcionesParaComprobantes(){
        try {
            const optionTypes = await afip.electronicBillingService.getOptionsTypes();
            return optionTypes;
        } catch (error) {
            throw new Error(`No se pudieron obtener los tipos de opciones para comprobantes: ${error}`);
        }
    },

    async obtenerTiposDeTributos(){
        try {
            const taxTypes = await afip.electronicBillingService.getTaxTypes();
            return taxTypes;
        } catch (error) {
            throw new Error(`No se pudieron obtener los tipos de tributos: ${error}`);
        }
    },

    async obtenerEstadoDelServidor(){
        try {
            const serverStatus = await afip.electronicBillingService.getServerStatus();
            return serverStatus;
        } catch (error) {
            throw new Error(`No se pudo obtener el estado del servidor: ${error}`);
        }
    }

}
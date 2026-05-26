import { z } from 'zod';

export const facturaRequestSchema = z.object({
    ptoVta: z.number(), // !FACTURA
    tipoCbte: z.number(), // !FACTURA
    condVenta: z.string(), // ?PDF
    vendedor: z.string().nullable(), // ?PDF
    productosFactura: z.array(z.object({ // ?PDF
        codigo: z.string(), // code
        descripcion: z.string(), // name
        cantidad: z.number(),
        precioUnit: z.number(),
        bonif: z.number(),
        impBonif: z.number(),
        subtotal: z.number()
    })),
    mediosDePago: z.array(z.string()), // ?PDF
    importeTotal: z.number(), // !FACTURA
    importeNetoNoGravado: z.number(), // !FACTURA
    importeNetoGravado: z.number(), // !FACTURA
    importeExentoIVA: z.number(), // !FACTURA
    importeIVA: z.number(), // !FACTURA
    importeTotalTributos: z.number(), // !FACTURA
    Iva: z.array(z.object({
        Id: z.number(),
        BaseImp: z.number(),
        Importe: z.number()
    }))
});

export const clienteRequestSchema = z.object({
    tipoDocumento: z.number(), // !FACTURA
    documento: z.number(), // !FACTURA
    razonSocial: z.string(), // ?PDF
    email: z.string(), // ?PDF
    domicilio: z.string(), // ?PDF
    condIva: z.number(), // !FACTURA
});

export type FacturaRequestData = z.infer<typeof facturaRequestSchema>;
export type ClienteRequestData = z.infer<typeof clienteRequestSchema>;
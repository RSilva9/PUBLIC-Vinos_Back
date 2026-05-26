import { afipInfoService } from '../services/afipService';

const condicionesIva = [
    {
        desc: 'IVA Responsable Inscripto',
        id: 1,
        doc: 'A'
    },
    {
        desc: 'IVA Sujeto Exento',
        id: 4,
        doc: 'B'
    },
    {
        desc: 'Consumidor Final',
        id: 5,
        doc: 'B'
    },
    {
        desc: 'Responsable Monotributo',
        id: 6,
        doc: 'A'
    },
    {
        desc: 'Sujeto No Categorizado',
        id: 7,
        doc: 'B'
    },
    {
        desc: 'Proveedor del Exterior',
        id: 8,
        doc: 'B'
    },
    {
        desc: 'Cliente del Exterior',
        id: 9,
        doc: 'B'
    },
    {
        desc: 'IVA Liberado - Ley N° 19.640',
        id: 10,
        doc: 'B'
    },
    {
        desc: 'Monotributista Social',
        id: 13,
        doc: 'A'
    },
    {
        desc: 'IVA No Alcanzado',
        id: 15,
        doc: 'B'
    },
    {
        desc: 'Monotributo Trabajador Independiente Promovido',
        id: 16,
        doc: 'A'
    }
]

export async function handleTipoComprobante(tipoCbte: number){
    const types = await afipInfoService.obtenerTiposDeComprobantes();

    const type = types.ResultGet.CbteTipo.find((type: any) => type.Id == tipoCbte);
    return type ? type.Desc.split(' ').pop() : undefined;
}

export function handleCondicionIVA(clienteCondIVA: number){
    const cond = condicionesIva.find(cond => cond.id === clienteCondIVA);
    return cond ? cond.desc : undefined;
}
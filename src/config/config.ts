import { Afip } from 'afip.ts';
import dotenv from 'dotenv';
dotenv.config();

export const JWT_SECRET = process.env.JWT_SECRET;
export const DATABASE_URL = process.env.DATABASE_URL;
export const NODEMAILER_KEY = process.env.NODEMAILER_KEY;
export const NODEMAILER_EMAIL = process.env.NODEMAILER_EMAIL;
export const KEYPEM = process.env.AFIP_KEYPEM;
export const CERTPEM = process.env.AFIP_CERTPEM;
export const CUIT = Number(process.env.AFIP_USER_CUIT);
export const PRODUCTION = process.env.PRODUCTION;

export const afip: Afip = new Afip({
    key: KEYPEM!,
    cert: CERTPEM!,
    cuit: CUIT,
    handleTicket: true
});
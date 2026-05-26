import fs from 'fs';
import { db } from '../db';
import { emailTemplates } from '../db/schema/email_templates';
import nodemailer from 'nodemailer';
import { NODEMAILER_EMAIL, NODEMAILER_KEY } from '../config/config';

export async function sendEmail(emailData: string, recipients: string[]){
    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            port: 587,
            auth: {
                user: NODEMAILER_EMAIL,
                pass: NODEMAILER_KEY
            }
        });
    
        const mailOptions = {
            from: NODEMAILER_EMAIL,
            to: recipients,
            subject: "NUEVO CORREO",
            html: emailData
        };
    
        const info = await transporter.sendMail(mailOptions);
        if(!info)
            throw new Error('Error al enviar el correo.');
        return info;
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function saveTemplate(templateName: string, templateData: object){
    try {
        const [template] = await db.insert(emailTemplates).values({
            name: templateName,
            templateJson: templateData
        }).returning();
        if(!template)
            throw new Error('Error al guardar la plantilla.');

        return { template };
    } catch (error) {
        throw new Error(`${error}`);
    }
}

export async function getAllTemplates(){
    try {
        const templates = await db.select().from(emailTemplates);
        if(!templates)
            throw new Error('La lista de plantillas no existe o está vacía.');
        
        return templates;
    } catch (error) {
        throw new Error(`${error}`);
    }
}
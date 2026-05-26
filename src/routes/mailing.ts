import { Elysia } from 'elysia';
import type { MailingTemplateData, SendMailData } from '../models/validations/mailing.schema';
import { isAuthenticated } from '../middlewares/auth';
import { getAllTemplatesController, saveTemplateController, sendEmailController } from '../controllers/mailingController';

const mailingRoutes = new Elysia({ prefix: '/mensajeria' })
    .post('/guardar-plantilla', async({body, set}:
        {
            body: {
                templateData: MailingTemplateData,
                templateName: string
            },
            set: any
        }
    )=>{
        try {
            const newTemplate = await saveTemplateController(body.templateName, body.templateData);
            set.status = 201;
            return newTemplate;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    }, {
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

    .get('/lista-de-plantillas', async({set}
    )=>{
        try {
            const templates = await getAllTemplatesController();
            set.status = 201;
            return templates;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    })

    .post('/enviar-correo', async({body, set}:
        {
            body: SendMailData,
            set: any
        }
    )=>{
        try {
            const sentEmail = await sendEmailController(body.emailData, body.recipients);
            set.status = 201;
            return sentEmail;
        } catch (error) {
            console.error(error);
            set.status = 500;
            return { error: (error instanceof Error) ? error.message : 'Error desconocido' };
        }
    }, {
        beforeHandle: isAuthenticated(['admin', 'superadmin'])
    })

export default mailingRoutes;
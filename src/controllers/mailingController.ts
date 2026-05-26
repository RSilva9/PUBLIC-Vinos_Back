import { getAllTemplates, saveTemplate, sendEmail } from "../services/mailingService";

export async function sendEmailController(emailData: string, recipients: string[]){
    return await sendEmail(emailData, recipients);
}

export async function saveTemplateController(templateName: string, templateData: object){
    return await saveTemplate(templateName, templateData);
}

export async function getAllTemplatesController(){
    const allTemplates = await getAllTemplates();
    return allTemplates.map(template=>({
        templateName: template.name,
        templateData: template.templateJson
    }));
}
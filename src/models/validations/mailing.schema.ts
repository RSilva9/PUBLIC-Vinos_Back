import { z } from 'zod';

export const mailingTemplateSchema = z.object({
    name: z.string().max(50),
    templateJson: z.record(z.any())
});

export const sendMailSchema = z.object({
    recipients: z.array(z.string()),
    emailData: z.string()
});

export type MailingTemplateData = z.infer<typeof mailingTemplateSchema>;
export type SendMailData = z.infer<typeof sendMailSchema>;

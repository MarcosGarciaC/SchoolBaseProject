import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_PORT == 465,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

/**
 * Valida si un email tiene formato válido
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Filtra y valida una lista de emails
 */
function validateEmails(emails) {
    const validEmails = [];
    const invalidEmails = [];

    emails.forEach(email => {
        if (isValidEmail(email)) {
            validEmails.push(email);
        } else {
            invalidEmails.push(email);
        }
    });

    return { validEmails, invalidEmails };
}

/**
 * Envía correo a un destinatario específico
 */
async function sendEmail(to, subject, text, html) {
    // Validar email antes de enviar
    if (!isValidEmail(to)) {
        throw new Error(`Email inválido: ${to}`);
    }

    const mailOptions = {
        from: process.env.EMAIL_FROM,
        to: to,
        subject: subject,
        text: text,
        html: html,
    };

    try {
        let info = await transporter.sendMail(mailOptions);
        console.log("Mensaje enviado: %s", info.messageId);
        return { 
            success: true, 
            messageId: info.messageId,
            recipient: to
        };
    } catch (error) {
        console.error("Error al enviar el correo a", to, ":", error);
        throw new Error(`Fallo al enviar a ${to}: ${error.message}`);
    }
}

/**
 * Envía correo a múltiples destinatarios con manejo de errores individuales
 */
async function sendBulkEmail(recipients, subject, text, html) {
    // Asegurarnos de que recipients es un array
    if (!Array.isArray(recipients)) {
        throw new Error("Recipients debe ser un array de emails");
    }

    // Validar y filtrar emails
    const { validEmails, invalidEmails } = validateEmails(recipients);
    
    console.log(`Emails válidos: ${validEmails.length}, Inválidos: ${invalidEmails.length}`);
    
    if (invalidEmails.length > 0) {
        console.log('Emails inválidos detectados:', invalidEmails);
    }

    if (validEmails.length === 0) {
        throw new Error("No hay emails válidos para enviar");
    }

    const results = {
        success: [],
        failed: [],
        invalidEmails: invalidEmails
    };

    // Enviar a cada email individualmente para mejor control de errores
    for (const email of validEmails) {
        try {
            const result = await sendEmail(email, subject, text, html);
            results.success.push({
                email: email,
                messageId: result.messageId
            });
        } catch (error) {
            results.failed.push({
                email: email,
                error: error.message
            });
        }
    }

    console.log(`Resultados del envío masivo: 
        - Exitosos: ${results.success.length}
        - Fallidos: ${results.failed.length}
        - Inválidos: ${results.invalidEmails.length}
    `);

    return {
        success: results.success.length > 0,
        totalRecipients: recipients.length,
        validEmailsCount: validEmails.length,
        sentCount: results.success.length,
        failedCount: results.failed.length,
        invalidCount: results.invalidEmails.length,
        details: {
            successful: results.success,
            failed: results.failed,
            invalidEmails: results.invalidEmails
        }
    };
}

export default {
    sendEmail,
    sendBulkEmail,
    isValidEmail
};
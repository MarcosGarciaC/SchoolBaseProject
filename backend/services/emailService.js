// services/emailService.js
import nodemailer from 'nodemailer';
//poner un correo y sacar variables de entorno de esa cuenta y conectarlas aca para que funcione 
// 1. Configurar el "transporter" con tus credenciales SMTP
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_PORT == 465, // True si usas 465, false para otros (587)
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

/**
 * Función que encapsula la lógica de envío de correo.
 * @param {string} to - Dirección de correo del destinatario.
 * @param {string} subject - Asunto del correo.
 * @param {string} text - Contenido del correo en texto plano (opcional).
 * @param {string} html - Contenido del correo en HTML (opcional).
 */
async function sendEmail(to, subject, text, html) {
    const mailOptions = {
        from: process.env.EMAIL_FROM, // Remitente definido
        to: to,
        subject: subject,
        text: text,
        html: html,
    };

    try {
        let info = await transporter.sendMail(mailOptions);
        console.log("Mensaje enviado: %s", info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error("Error al enviar el correo:", error);
        throw new Error("Fallo en el servicio de correo.");
    }
}

export default {
    sendEmail
};
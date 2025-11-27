// controllers/emailController.js
import emailService from '../services/emailService.js';

/**
 * Maneja la solicitud del administrador para enviar un correo.
 * Espera 'to', 'subject', y 'body' en el cuerpo de la solicitud (req.body).
 */
async function handleSendEmail(req, res) {
    const { to, subject, body } = req.body;

    // 1. Validación básica de campos
    if (!to || !subject || !body) {
        return res.status(400).json({ error: "Faltan campos requeridos: to, subject, y body." });
    }

    try {
        // 2. Llamada al servicio
        const result = await emailService.sendEmail(
            to, 
            subject, 
            body, // Podrías crear una versión HTML aquí si lo deseas
            `<h1>${subject}</h1><p>${body}</p>` // Ejemplo de cuerpo en HTML
        );
        
        return res.status(200).json({ 
            message: "Correo enviado exitosamente.", 
            details: result 
        });

    } catch (error) {
        // 3. Manejo de errores
        return res.status(500).json({ 
            error: "Error interno del servidor al intentar enviar el correo.", 
            detail: error.message 
        });
    }
}

export default {
    handleSendEmail
};
import emailService from '../services/emailService.js';
import axios from 'axios';

/**
 * Maneja el envío de correos individuales o masivos
 */
async function handleSendEmail(req, res) {
    const { to, subject, body, sendToAll } = req.body;

    console.log('Datos recibidos:', { to, subject, body, sendToAll });

    // Validación básica de campos
    if (!subject || !body) {
        return res.status(400).json({ 
            error: "Faltan campos requeridos: subject y body." 
        });
    }

    if (!sendToAll && !to) {
        return res.status(400).json({ 
            error: "Debe especificar un destinatario o seleccionar 'Enviar a todos'." 
        });
    }

    try {
        let result;

        if (sendToAll) {
            // Usar URL directa en lugar de variable de entorno del frontend
            const baseUrl = `http://localhost:${process.env.PORT || 4000}`;
            const response = await axios.get(`${baseUrl}/api/teachers`);
            
            const activeTeachers = (response.data || []).filter(teacher => 
                teacher.status !== false && teacher.email_address
            );

            const allEmails = activeTeachers.map(teacher => teacher.email_address);

            if (allEmails.length === 0) {
                return res.status(400).json({
                    error: "No se encontraron profesores activos con email registrado."
                });
            }

            console.log('Enviando a todos los profesores. Total emails:', allEmails.length);
            console.log('Emails:', allEmails);

            result = await emailService.sendBulkEmail(
                allEmails,
                subject,
                body,
                `<div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h1 style="color: #333;">${subject}</h1>
                    <div style="background: #f5f5f5; padding: 15px; border-radius: 5px;">
                        ${body.replace(/\n/g, '<br>')}
                    </div>
                    <p style="color: #666; margin-top: 20px;">
                        <small>Este es un mensaje enviado a todos los profesores activos del colegio.</small>
                    </p>
                </div>`
            );

            // Construir mensaje detallado
            let message = `Correo procesado para ${result.totalRecipients} profesores. `;
            
            if (result.sentCount > 0) {
                message += `✅ Enviado exitosamente a ${result.sentCount} profesores. `;
            }
            
            if (result.failedCount > 0) {
                message += `❌ Falló el envío a ${result.failedCount} profesores. `;
            }
            
            if (result.invalidCount > 0) {
                message += `⚠️ ${result.invalidCount} emails con formato inválido.`;
            }

            return res.status(200).json({
                message: message,
                details: result
            });

        } else {
            // Envío individual
            console.log('Enviando a profesor individual:', to);

            result = await emailService.sendEmail(
                to,
                subject,
                body,
                `<div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h1 style="color: #333;">${subject}</h1>
                    <div style="background: #f5f5f5; padding: 15px; border-radius: 5px;">
                        ${body.replace(/\n/g, '<br>')}
                    </div>
                    <p style="color: #666; margin-top: 20px;">
                        <small>Mensaje del director</small>
                    </p>
                </div>`
            );

            return res.status(200).json({
                message: "Correo enviado exitosamente.",
                details: result
            });
        }

    } catch (error) {
        console.error("Error enviando correo:", error);
        return res.status(500).json({
            error: "Error interno del servidor al intentar enviar el correo.",
            detail: error.message
        });
    }
}

/**
 * Diagnóstico de emails de profesores
 */
async function diagnoseTeachersEmails(req, res) {
    try {
        // Usar URL directa en lugar de variable de entorno del frontend
        const baseUrl = `http://localhost:${process.env.PORT || 4000}`;
        const response = await axios.get(`${baseUrl}/api/teachers`);
        
        const teachers = response.data || [];
        
        const diagnosis = teachers.map(teacher => ({
            id: teacher.teacherid,
            name: `${teacher.first_name} ${teacher.last_name}`,
            email: teacher.email_address,
            status: teacher.status,
            isValid: emailService.isValidEmail(teacher.email_address),
            isActive: teacher.status !== false
        }));

        const validActiveEmails = diagnosis.filter(t => t.isValid && t.isActive);
        const invalidEmails = diagnosis.filter(t => !t.isValid && t.email);
        const inactiveTeachers = diagnosis.filter(t => !t.isActive);

        return res.status(200).json({
            success: true,
            summary: {
                totalTeachers: teachers.length,
                activeTeachers: diagnosis.filter(t => t.isActive).length,
                validActiveEmails: validActiveEmails.length,
                invalidEmails: invalidEmails.length,
                inactiveTeachers: inactiveTeachers.length
            },
            details: {
                validActiveEmails,
                invalidEmails,
                inactiveTeachers
            }
        });

    } catch (error) {
        console.error("Error en diagnóstico:", error);
        return res.status(500).json({
            error: "Error al diagnosticar emails de profesores.",
            detail: error.message
        });
    }
}

export default {
    handleSendEmail,
    diagnoseTeachersEmails
};
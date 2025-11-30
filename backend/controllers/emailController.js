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

async function handleSendEmailTutors(req, res) {
    const { to, subject, body, sendToAll } = req.body;

    console.log('Datos recibidos:', { to, subject, body, sendToAll });

    // Validaciones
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
            const baseUrl = `http://localhost:${process.env.PORT || 4000}`;
            const response = await axios.get(`${baseUrl}/api/tutors`);

            const tutors = response.data || [];

            // Solo tutores con email
            const emails = tutors
                .filter(t => t.email_address)
                .map(t => t.email_address);

            if (emails.length === 0) {
                return res.status(400).json({
                    error: "No se encontraron tutores con email registrado."
                });
            }

            console.log("Enviando a todos los tutores:", emails.length);

            // Envío masivo
            result = await emailService.sendBulkEmail(
                emails,
                subject,
                body,
                `<div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h1 style="color: #333;">${subject}</h1>
                    <div style="background: #f5f5f5; padding: 15px; border-radius: 5px;">
                        ${body.replace(/\n/g, '<br>')}
                    </div>
                    <p style="color: #666; margin-top: 20px;">
                        <small>Este mensaje ha sido enviado a todos los padres familia del colegio.</small>
                    </p>
                </div>`
            );

            let message = `Correo procesado para ${result.totalRecipients} tutores. `;
            if (result.sentCount) message += `✅ Enviados: ${result.sentCount}. `;
            if (result.failedCount) message += `❌ Fallidos: ${result.failedCount}. `;
            if (result.invalidCount) message += `⚠️ Inválidos: ${result.invalidCount}.`;

            return res.status(200).json({
                message,
                details: result
            });

        } else {
            // Envío individual
            console.log("Enviando a tutor:", to);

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
        console.error("Error enviando correo a tutores:", error);
        return res.status(500).json({
            error: "Error interno del servidor al intentar enviar el correo.",
            detail: error.message
        });
    }
}

async function diagnoseTutorsEmails(req, res) {
    try {
        const baseUrl = `http://localhost:${process.env.PORT || 4000}`;
        const response = await axios.get(`${baseUrl}/api/tutors`);
        
        const tutors = response.data || [];

        const diagnosis = tutors.map(tutor => ({
            id: tutor.tutorid,
            name: `${tutor.first_name} ${tutor.last_name}`,
            email: tutor.email_address,
            isValid: emailService.isValidEmail(tutor.email_address),
            isActive: true 
        }));

        const validEmails = diagnosis.filter(t => t.isValid);
        const invalidEmails = diagnosis.filter(t => !t.isValid && t.email);

        return res.status(200).json({
            success: true,
            summary: {
                totalTutors: tutors.length,
                validEmails: validEmails.length,
                invalidEmails: invalidEmails.length
            },
            details: {
                validEmails,
                invalidEmails
            }
        });

    } catch (error) {
        console.error("Error en diagnóstico de tutores:", error);
        return res.status(500).json({
            error: "Error al diagnosticar emails de tutores.",
            detail: error.message
        });
    }
}

async function handleSendEmailUsers(req, res) {
    const { to, subject, body, sendToAll } = req.body;

    console.log("Datos recibidos:", { to, subject, body, sendToAll });

    // Validaciones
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
        const baseUrl = `http://localhost:${process.env.PORT || 4000}`;

        // Obtener usuarios desde la nueva ruta
        const response = await axios.get(`${baseUrl}/api/users-with-student`);
        const allUsers = response.data || [];

        // FILTRAR SOLO usuarios válidos
        const validUsers = allUsers.filter(u =>
            u.studentid &&
            typeof u.user_name === "string" &&
            /\S+@\S+\.\S+/.test(u.user_name) &&
            u.user_name.toLowerCase().endsWith("@gmail.com")
        );

        if (sendToAll) {
            if (validUsers.length === 0) {
                return res.status(400).json({
                    error: "No se encontraron usuarios válidos con studentid y correo Gmail."
                });
            }

            const emails = validUsers.map(u => u.user_name);

            console.log("Enviando a todos los estudiantes. Total:", emails.length);

            result = await emailService.sendBulkEmail(
                emails,
                subject,
                body,
                `<div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h1 style="color: #333;">${subject}</h1>
                    <p>Estimado(a) ${validUsers.map(u => `${u.first_name} ${u.last_name}`).join(', ')}</p>
                    <div style="background: #f5f5f5; padding: 15px; border-radius: 5px;">
                        ${body.replace(/\n/g, "<br>")}
                    </div>
                    <p style="color: #666; margin-top: 20px;">
                        <small>Este es un mensaje enviado a todos los estudiantes.</small>
                    </p>
                </div>`
            );

            return res.status(200).json({
                message: `Correos procesados: ${result.totalRecipients}. Correctos: ${result.sentCount}. Fallidos: ${result.failedCount}.`,
                details: result
            });
        } else {
            // Envío individual
            const selectedUser = validUsers.find(u => u.user_name === to);

            if (!selectedUser) {
                return res.status(400).json({
                    error: "El destinatario no es válido o no cumple los requisitos."
                });
            }

            console.log("Enviando a usuario individual:", to);

            result = await emailService.sendEmail(
                to,
                subject,
                body,
                `<div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h1 style="color: #333;">${subject}</h1>
                    <p>Estimado(a) ${selectedUser.first_name} ${selectedUser.last_name}</p>
                    <div style="background: #f5f5f5; padding: 15px; border-radius: 5px;">
                        ${body.replace(/\n/g, "<br>")}
                    </div>
                    <p style="color: #666; margin-top: 20px;">
                        <small>Mensaje del Director.</small>
                    </p>
                </div>`
            );

            return res.status(200).json({
                message: "Correo enviado exitosamente.",
                details: result
            });
        }

    } catch (error) {
        console.error("Error enviando correo a usuarios:", error);
        return res.status(500).json({
            error: "Error interno del servidor al intentar enviar el correo.",
            detail: error.message
        });
    }
}

async function diagnoseUsersEmails(req, res) {
    try {
        const baseUrl = `http://localhost:${process.env.PORT || 4000}`;
        const response = await axios.get(`${baseUrl}/api/users-with-student`);

        const users = response.data || [];
        const emailRegex = /\S+@\S+\.\S+/;

        const diagnosis = users.map(u => ({
            userid: u.userid,
            username: u.user_name,
            studentid: u.studentid,
            first_name: u.first_name,
            last_name: u.last_name,
            isStudentLinked: Boolean(u.studentid),
            isEmail: emailRegex.test(u.user_name),
            isGmail: u.user_name?.toLowerCase().endsWith("@gmail.com"),
            isValid: Boolean(u.studentid && emailRegex.test(u.user_name) && u.user_name.toLowerCase().endsWith("@gmail.com"))
        }));

        return res.status(200).json({
            success: true,
            summary: {
                totalUsers: users.length,
                validForEmail: diagnosis.filter(u => u.isValid).length
            },
            details: diagnosis
        });

    } catch (error) {
        return res.status(500).json({
            error: "Error diagnóstico de emails.",
            detail: error.message
        });
    }
}



export default {
    handleSendEmail,
    diagnoseTeachersEmails,
    handleSendEmailTutors,
    diagnoseTutorsEmails,
    handleSendEmailUsers,
    diagnoseUsersEmails,
    
};
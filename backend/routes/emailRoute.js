import express from 'express';
import emailController from '../controllers/emailController.js';

const router = express.Router();

// POST /api/email/send - Enviar correo (única ruta necesaria) teachers
router.post('/send', emailController.handleSendEmail);

// GET /api/email/diagnose - Diagnóstico de emails
router.get('/diagnose', emailController.diagnoseTeachersEmails);
// get emails de estudiantes del user 
router.get('/diagnoseStudents',emailController.diagnoseStudentsEmails)
router.post('/send/students',emailController.handleSendEmailStudents);
//get emails de tutors 
router.get('/diagnoseTutors',emailController.diagnoseTutorsEmails);
router.post('/send/tutors',emailController.diagnoseTutorsEmails);

export default router;
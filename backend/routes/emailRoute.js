import express from 'express';
import emailController from '../controllers/emailController.js';

const router = express.Router();

// POST /api/email/send - Enviar correo (única ruta necesaria) teachers
router.post('/send', emailController.handleSendEmail);

// GET /api/email/diagnose - Diagnóstico de emails
router.get('/diagnose', emailController.diagnoseTeachersEmails);
//get emails de tutors 
router.get('/diagnoseTutors',emailController.diagnoseTutorsEmails);
router.post('/send/tutors',emailController.handleSendEmailTutors);
//get emails de student 
router.get('/diagnoseUsers',emailController.diagnoseUsersEmails)
router.post('/send/users',emailController.handleSendEmailUsers)

export default router;
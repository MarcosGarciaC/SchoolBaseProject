import express from 'express';
import emailController from '../controllers/emailController.js';

const router = express.Router();

// POST /api/email/send - Enviar correo (única ruta necesaria)
router.post('/send', emailController.handleSendEmail);

// GET /api/email/diagnose - Diagnóstico de emails
router.get('/diagnose', emailController.diagnoseTeachersEmails);

export default router;
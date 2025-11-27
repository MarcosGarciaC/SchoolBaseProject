// routes/emailRoutes.js (Asumiendo Express.js)
import express from 'express';
import emailController from '../controllers/emailController.js';

const router = express.Router();

// POST /api/emails/send

router.post('/send', emailController.handleSendEmail);

export default router;
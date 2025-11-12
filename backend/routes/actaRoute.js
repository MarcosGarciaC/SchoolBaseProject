// routes/actaRoutes.js
import express from 'express';
import {
  getAllActasController,
  getActaByIdController,
  createActaController,
  updateActaController,
  deleteActaController
} from '../controllers/actaController.js';

const router = express.Router();

router.get('/actas', getAllActasController);
router.get('/actas/:id', getActaByIdController);
router.post('/actas', createActaController);
router.put('/actas/:id', updateActaController);
router.delete('/actas/:id', deleteActaController);

export default router;

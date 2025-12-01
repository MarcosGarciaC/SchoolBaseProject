import express from 'express';
import {
  getAssignments,
  getAssignment,
  createAssignment,
  editAssignment,
  removeAssignment,
  getAssignmentsByClassIdController,
  getAssignmentTotalsController,
  validateAssignmentTotalController
} from '../controllers/assignmentController.js';

const router = express.Router();

/* ================================
   📘 Rutas de Asignaciones
   Base: /api/assignments
================================ */

/**
 * ✅ Obtener todas las asignaciones
 * GET /api/assignments
 */
router.get('/', getAssignments);

/**
 * ✅ Obtener una asignación específica por ID
 * GET /api/assignments/:id
 */
router.get('/:id', getAssignment);

/**
 * ✅ Crear una nueva asignación
 * POST /api/assignments
 */
router.post('/', createAssignment);

/**
 * ✅ Actualizar una asignación existente
 * PUT /api/assignments/edit/:id
 */
router.put('/edit/:id', editAssignment);

/**
 * ✅ Eliminar una asignación
 * DELETE /api/assignments/:id
 */
router.delete('/:id', removeAssignment);

/**
 * ✅ Obtener todas las asignaciones de una clase específica
 * GET /api/assignments/class/:classid
 */
router.get('/class/:classid', getAssignmentsByClassIdController);

/**
 * ✅ Obtener totales por parcial para una clase
 * GET /api/assignments/totals/:levelClassId
 */
router.get('/totals/:levelClassId', getAssignmentTotalsController);

/**
 * ✅ Validar suma total antes de crear/actualizar
 * POST /api/assignments/validate-total
 */
router.post('/validate-total', validateAssignmentTotalController);

export default router;
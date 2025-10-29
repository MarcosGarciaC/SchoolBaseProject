// routes/assistances.routes.js
import express from 'express'
import {
  getAssistances,
  getAssistance,
  createAssistance,
  editAssistance,
  removeAssistance,
  getAllAssistancesReport,
  getAssistancesReportByDate,
  getAssistancesByStudent,
  getAssistancesByClass,
} from '../controllers/assistanceController.js'

const router = express.Router()

// Ruta de reporte detallado
router.get('/report', getAllAssistancesReport)
router.get("/report/by-date", getAssistancesReportByDate);
router.get("/student/:studentID", getAssistancesByStudent);
router.get("/class/:className", getAssistancesByClass);
// CRUD de asistencias
router.get('/', getAssistances)
router.get('/:id', getAssistance)
router.post('/', createAssistance)
router.put('/:id', editAssistance)
router.delete('/:id', removeAssistance)

export default router

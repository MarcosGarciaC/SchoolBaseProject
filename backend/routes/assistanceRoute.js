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
  getAssistancesByStudentAndClass,
  getAssistancesByLevelClassCurrentYear,
} from '../controllers/assistanceController.js'

const router = express.Router()


router.get('/report', getAllAssistancesReport)

router.get("/report/by-date", getAssistancesReportByDate)

router.get("/student/:studentID", getAssistancesByStudent)

router.get("/class/:className", getAssistancesByClass)

router.get('/report-class-student/:studentid/:class_name', getAssistancesByStudentAndClass)

router.get("/level-class/:levelClassId/current-year", getAssistancesByLevelClassCurrentYear)


router.get('/', getAssistances)        // Obtener todas las asistencias
router.get('/:id', getAssistance)      // Obtener asistencia por ID
router.post('/', createAssistance)     // Crear nueva asistencia
router.put('/:id', editAssistance)     // Editar asistencia existente
router.delete('/:id', removeAssistance)// Eliminar asistencia por ID

export default router

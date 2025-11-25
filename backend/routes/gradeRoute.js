import express from 'express'
import {
  getGrades,
  getGrade,
  createGrade,
  editGrade,
  removeGrade,
  getStudentsWithGradesByAssignmentController,
  getStudentReportCardsController
} from '../controllers/gradeController.js'

const router = express.Router()

// Rutas existentes
router.get('/', getGrades)
router.get('/:id', getGrade)
router.post('/', createGrade)
router.put('/:id', editGrade)
router.delete('/:id', removeGrade)

router.get('/class/:classID/assignment/:assignmentID', getStudentsWithGradesByAssignmentController)

// Nueva ruta para boletín de notas por estudiante
router.get('/report-cards/:schoolLevelId', getStudentReportCardsController)

export default router

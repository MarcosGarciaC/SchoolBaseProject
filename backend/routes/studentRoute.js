
import express from 'express'
import {
  getStudents,
  getStudent,
  createStudent,
  editStudent,
  removeStudent,
  getAllStudentsReport,
  getStudentTuitionAndGradesByIdController,
  getAllStudentsTuitionAndGradesController
} from '../controllers/studentController.js'

const router = express.Router()

// Nueva ruta para el reporte de estudiantes/
// GET /api/students/report
router.get('/report', getAllStudentsReport);

router.get('/tuition-grades/:id', getStudentTuitionAndGradesByIdController);

router.get('/students/report', getAllStudentsTuitionAndGradesController);

router.get('/', getStudents)
router.get('/:id', getStudent)
router.post('/', createStudent)
router.put('/:id', editStudent)
router.delete('/:id', removeStudent)


export default router

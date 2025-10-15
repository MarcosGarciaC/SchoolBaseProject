
import express from 'express'
import {
  getStudents,
  getStudent,
  createStudent,
  editStudent,
  removeStudent,
  getAllStudentsReport,
} from '../controllers/studentController.js'

const router = express.Router()

// Nueva ruta para el reporte de estudiantes
// GET /api/students/report
router.get('/report', getAllStudentsReport);

router.get('/', getStudents)
router.get('/:id', getStudent)
router.post('/', createStudent)
router.put('/:id', editStudent)
router.delete('/:id', removeStudent)

export default router

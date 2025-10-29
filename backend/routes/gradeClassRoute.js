
import express from 'express'
import {
  getGradeClasses,
  getGradeClass,
  createGradeClass,
  editGradeClass,
  removeGradeClass,
  getStudentGradesLatest,
} from '../controllers/gradeClassController.js'

const router = express.Router()

router.get('/', getGradeClasses)
// Ruta para obtener las notas de la matrícula más reciente de un estudiante
// Debe estar antes de la ruta ":id" para evitar que 'student' sea interpretado como un id
router.get('/student/:studentId/latest', getStudentGradesLatest)
router.get('/student/:studentId/latest/:className', getStudentGradesLatest)
router.get('/:id', getGradeClass)
router.post('/', createGradeClass)
router.put('/:id', editGradeClass)
router.delete('/:id', removeGradeClass)

export default router

import express from 'express'
import {
  getStudentsTutors,
  getStudentTutor,
  createStudentTutor,
  editStudentTutor,
  removeStudentTutor,
  getAllTutorsWithStudents,
  getStudentsForTutor,
  getTutorsForStudent // 👈 Nuevo controlador
} from '../controllers/studentTutorController.js'

const router = express.Router()

// 🔹 Rutas específicas
router.get('/tutors-with-students', getAllTutorsWithStudents)
router.get('/tutor/:tutorId/students', getStudentsForTutor)
router.get('/student/:studentId/tutors', getTutorsForStudent) // 👈 Nueva ruta

// 🔹 CRUD base
router.get('/', getStudentsTutors)
router.get('/:id', getStudentTutor)
router.post('/', createStudentTutor)
router.put('/:id', editStudentTutor)
router.delete('/:id', removeStudentTutor)

export default router

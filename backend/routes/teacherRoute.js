// src/routes/teacherRoutes.js
import express from 'express'
import {
  getTeachers,
  getTeacher,
  createTeacher,
  editTeacher,
  removeTeacher,
  getReportTeachers
} from '../controllers/teacherController.js'

const router = express.Router()

router.get('/', getTeachers)
router.get('/report', getReportTeachers) // NUEVA RUTA
router.get('/:id', getTeacher)
router.post('/', createTeacher)
router.put('/:id', editTeacher)
router.delete('/:id', removeTeacher)

export default router

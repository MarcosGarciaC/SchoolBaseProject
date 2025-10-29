// src/routes/teacherRoutes.js
import express from 'express'
import {
  getTeachers,
  getTeacher,
  createTeacher,
  editTeacher,
  removeTeacher,
  getReportTeachers,
  getReportTeacherById
} from '../controllers/teacherController.js'

const router = express.Router()

router.get('/', getTeachers)
router.get('/report', getReportTeachers)
router.get('/report/:schoolLevelId', getReportTeacherById)
router.get('/:id', getTeacher)
router.post('/', createTeacher)
router.put('/:id', editTeacher)
router.delete('/:id', removeTeacher)

export default router

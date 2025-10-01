
import express from 'express'
import {
  getTeacherClasses,
  getTeacherClass,
  createTeacherClass,
  editTeacherClass,
  removeTeacherClass,
} from '../controllers/teacherClassController.js'

const router = express.Router()

router.get('/', getTeacherClasses)
router.get('/:id', getTeacherClass)
router.post('/', createTeacherClass)
router.put('/:id', editTeacherClass)
router.delete('/:id', removeTeacherClass)

export default router

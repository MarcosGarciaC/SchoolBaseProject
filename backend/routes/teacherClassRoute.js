import express from 'express'
import {
  getTeacherClasses,
  getTeacherClass,
  createTeacherClass,
  editTeacherClass,
  removeTeacherClass,
  getAllTeachersWithClassesController,
  getTeacherWithClassesByIdController  
} from '../controllers/teacherClassController.js'

const router = express.Router()


router.get('/teachers-with-classes', getAllTeachersWithClassesController)
router.get('/teachers-with-classes/:id', getTeacherWithClassesByIdController)


router.get('/', getTeacherClasses)
router.get('/:id', getTeacherClass)
router.post('/', createTeacherClass)
router.put('/:id', editTeacherClass)
router.delete('/:id', removeTeacherClass)

export default router

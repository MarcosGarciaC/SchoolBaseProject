
import express from 'express'
import {
  getGradeClasses,
  getGradeClass,
  createGradeClass,
  editGradeClass,
  removeGradeClass,
} from '../controllers/gradeClassController.js'

const router = express.Router()

router.get('/', getGradeClasses)
router.get('/:id', getGradeClass)
router.post('/', createGradeClass)
router.put('/:id', editGradeClass)
router.delete('/:id', removeGradeClass)

export default router

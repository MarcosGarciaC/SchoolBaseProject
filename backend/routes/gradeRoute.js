// routes/grade.js
import express from 'express'
import {
  getGrades,
  getGrade,
  createGrade,
  editGrade,
  removeGrade,
} from '../controllers/gradeController.js'

const router = express.Router()

router.get('/', getGrades)
router.get('/:id', getGrade)
router.post('/', createGrade)
router.put('/:id', editGrade)
router.delete('/:id', removeGrade)

export default router

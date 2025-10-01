
import express from 'express'
import {
  getSchoolGrades,
  getSchoolGrade,
  createSchoolGrade,
  editSchoolGrade,
  removeSchoolGrade,
} from '../controllers/schoolGradeController.js'

const router = express.Router()

router.get('/', getSchoolGrades)
router.get('/:id', getSchoolGrade)
router.post('/', createSchoolGrade)
router.put('/:id', editSchoolGrade)
router.delete('/:id', removeSchoolGrade)

export default router

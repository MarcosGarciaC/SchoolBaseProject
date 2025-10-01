
import express from 'express'
import {
  getSchoolGradesClasses,
  getSchoolGradesClass,
  createSchoolGradesClass,
  editSchoolGradesClass,
  removeSchoolGradesClass,
} from '../controllers/schoolGradesClassController.js'

const router = express.Router()

router.get('/', getSchoolGradesClasses)
router.get('/:id', getSchoolGradesClass)
router.post('/', createSchoolGradesClass)
router.put('/:id', editSchoolGradesClass)
router.delete('/:id', removeSchoolGradesClass)

export default router

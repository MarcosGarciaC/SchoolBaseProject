import express from 'express'
import {
  getStudentTuitions,
  getStudentTuition,
  createStudentTuition,
  editStudentTuition,
  removeStudentTuition,
  getAllStudentsWithGrades,
  getAllStudentsWithAcademicGrades,
  getAllStudentsWithDiscounts,
  getStudentWithDiscountsByIdController
} from '../controllers/studentTuitionController.js'

const router = express.Router()

router.get('/students-with-grades', getAllStudentsWithGrades)
router.get('/grades-with-students', getAllStudentsWithAcademicGrades)
router.get('/students-with-discounts', getAllStudentsWithDiscounts)
router.get('/students-with-discounts/:id', getStudentWithDiscountsByIdController)
router.get('/', getStudentTuitions)
router.get('/:id', getStudentTuition)
router.post('/', createStudentTuition)
router.put('/:id', editStudentTuition)
router.delete('/:id', removeStudentTuition)

export default router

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
  getStudentWithDiscountsByIdController,
  fetchStudentPaymentsReport,
  createStudentTuitionByLevel,
  getDebtorStudentTuitions
} from '../controllers/studentTuitionController.js'

const router = express.Router()

router.get('/students-with-grades', getAllStudentsWithGrades)
router.get('/grades-with-students', getAllStudentsWithAcademicGrades)
router.get('/students-with-discounts', getAllStudentsWithDiscounts)
router.get("/payments/report", fetchStudentPaymentsReport);
router.get('/students-with-discounts/:id', getStudentWithDiscountsByIdController)
router.get('/', getStudentTuitions)
router.get('/notdebtor', getDebtorStudentTuitions)
router.get('/:id', getStudentTuition)
router.post('/', createStudentTuition)
router.post("/", createStudentTuitionByLevel);
router.put('/:id', editStudentTuition)
router.delete('/:id', removeStudentTuition)

export default router

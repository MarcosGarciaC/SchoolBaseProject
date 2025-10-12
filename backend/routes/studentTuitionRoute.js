
import express from 'express'
import {
  getStudentTuitions,
  getStudentTuition,
  createStudentTuition,
  editStudentTuition,
  removeStudentTuition,
  getAllStudentsWithGrades
} from '../controllers/studentTuitionController.js'

const router = express.Router()


router.get('/students-with-grades', getAllStudentsWithGrades)
router.get('/', getStudentTuitions)
router.get('/:id', getStudentTuition)
router.post('/', createStudentTuition)
router.put('/:id', editStudentTuition)
router.delete('/:id', removeStudentTuition)

export default router

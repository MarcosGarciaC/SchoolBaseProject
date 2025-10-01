
import express from 'express'
import {
  getStudentsTutors,
  getStudentTutor,
  createStudentTutor,
  editStudentTutor,
  removeStudentTutor,
} from '../controllers/studentTutorController.js'

const router = express.Router()

router.get('/', getStudentsTutors)
router.get('/:id', getStudentTutor)
router.post('/', createStudentTutor)
router.put('/:id', editStudentTutor)
router.delete('/:id', removeStudentTutor)

export default router

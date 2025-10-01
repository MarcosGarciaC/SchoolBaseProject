
import express from 'express'
import {
  getStudents,
  getStudent,
  createStudent,
  editStudent,
  removeStudent,
} from '../controllers/studentController.js'

const router = express.Router()

router.get('/', getStudents)
router.get('/:id', getStudent)
router.post('/', createStudent)
router.put('/:id', editStudent)
router.delete('/:id', removeStudent)

export default router


import express from 'express'
import {
  getStudentsTutors,
  getStudentTutor,
  createStudentTutor,
  editStudentTutor,
  removeStudentTutor,
  getAllTutorsWithStudents,
  getStudentsForTutor
} from '../controllers/studentTutorController.js'

const router = express.Router()
router.get('/tutors-with-students', getAllTutorsWithStudents)
router.get('/tutor/:tutorId/students', getStudentsForTutor);
 
router.get('/', getStudentsTutors)
router.get('/:id', getStudentTutor)
router.post('/', createStudentTutor)
router.put('/:id', editStudentTutor)
router.delete('/:id', removeStudentTutor)


export default router

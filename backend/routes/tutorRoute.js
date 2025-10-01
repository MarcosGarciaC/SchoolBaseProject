import express from 'express'
import {
  getTutors,
  getTutor,
  createTutor,
  editTutor,
  removeTutor,
} from '../controllers/tutorController.js'

const router = express.Router()

router.get('/', getTutors)
router.get('/:id', getTutor)
router.post('/', createTutor)
router.put('/:id', editTutor)
router.delete('/:id', removeTutor)

export default router

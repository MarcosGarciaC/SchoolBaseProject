import express from 'express'
import {
  getTuitions,
  getTuition,
  createTuition,
  editTuition,
  removeTuition,
} from '../controllers/tuitionController.js'

const router = express.Router()

router.get('/', getTuitions)
router.get('/:id', getTuition)
router.post('/', createTuition)
router.put('/:id', editTuition)
router.delete('/:id', removeTuition)

export default router

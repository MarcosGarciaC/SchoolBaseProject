import express from 'express'
import {
  getAssistances,
  getAssistance,
  createAssistance,
  editAssistance,
  removeAssistance,
} from '../controllers/assistanceController.js'

const router = express.Router()

router.get('/', getAssistances)
router.get('/:id', getAssistance)
router.post('/', createAssistance)
router.put('/:id', editAssistance)
router.delete('/:id', removeAssistance)

export default router

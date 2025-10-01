
import express from 'express'
import {
  getPayments,
  getPayment,
  createPayment,
  editPayment,
  removePayment,
} from '../controllers/paymentController.js'

const router = express.Router()

router.get('/', getPayments)
router.get('/:id', getPayment)
router.post('/', createPayment)
router.put('/:id', editPayment)
router.delete('/:id', removePayment)

export default router


import express from 'express'
import {
  getPayments,
  getPayment,
  createPayment,
  editPayment,
  removePayment,
  getDebtorsByMonth,
  getPayersByMonth,
  getPaymentsReportController
} from '../controllers/paymentController.js'

const router = express.Router()

router.get('/debtors/:month/:year', getDebtorsByMonth)
router.get('/payers/:month/:year', getPayersByMonth)

router.get('/report', getPaymentsReportController)

router.get('/', getPayments) 
router.get('/:id', getPayment)
router.post('/', createPayment)
router.put('/:id', editPayment)
router.delete('/:id', removePayment)


export default router
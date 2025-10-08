import express from 'express';
import {
  getPayments,
  getPayment,
  createPayment,
  editPayment,
  removePayment,
  getDebtorsByMonth,
  getPayersByMonth
} from '../controllers/paymentController.js';

const router = express.Router();

router.get('/', getPayments);
router.get('/:id', getPayment);
router.post('/', createPayment);
router.put('/:id', editPayment);
router.delete('/:id', removePayment);
router.get('/debtors/:month/:year', getDebtorsByMonth);
router.get('/payers/:month/:year', getPayersByMonth);

export default router;

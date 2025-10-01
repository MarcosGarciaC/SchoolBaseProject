
import express from 'express'
import {
  getDiscounts,
  getDiscount,
  createDiscount,
  editDiscount,
  removeDiscount,
} from '../controllers/discountController.js'

const router = express.Router()

router.get('/', getDiscounts)
router.get('/:id', getDiscount)
router.post('/', createDiscount)
router.put('/:id', editDiscount)
router.delete('/:id', removeDiscount)

export default router

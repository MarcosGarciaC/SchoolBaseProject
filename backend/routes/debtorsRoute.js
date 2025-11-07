import express from 'express'
import {
  getDebtors,
  getDebtor,
  createDebtor,
  editDebtor,
  removeDebtor,
  getDebtorsDetails,
  getDebtorsDetailsByStudent
} from '../controllers/debtorsController.js'

const router = express.Router()

// Rutas básicas CRUD
router.get('/', getDebtors)
router.get('/:id', getDebtor)
router.post('/', createDebtor)
router.put('/:id', editDebtor)
router.delete('/:id', removeDebtor)

// Rutas adicionales con detalles
router.get('/details/all', getDebtorsDetails)
router.get('/details/student/:studentid', getDebtorsDetailsByStudent)

export default router

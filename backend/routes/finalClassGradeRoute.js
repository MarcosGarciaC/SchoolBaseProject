
import express from 'express'
import {
  getFinalClassGrades,
  getFinalClassGrade,
  createFinalClassGrade,
  editFinalClassGrade,
  removeFinalClassGrade,
} from '../controllers/finalClassGradeController.js'
//BORRAR TODAS ESTAS RUTAS
const router = express.Router()

router.get('/', getFinalClassGrades)
router.get('/:id', getFinalClassGrade)
router.post('/', createFinalClassGrade)
router.put('/:id', editFinalClassGrade)
router.delete('/:id', removeFinalClassGrade)

export default router

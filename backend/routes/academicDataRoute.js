// routes/academicData.js
import express from 'express'
import {
  getAcademicData,
  getAcademicDataByID,
  createAcademicData,
  editAcademicData,
  removeAcademicData,
} from '../controllers/academicDataController.js'

const router = express.Router()

router.get('/', getAcademicData)
router.get('/:id', getAcademicDataByID)
router.post('/', createAcademicData)
router.put('/:id', editAcademicData)
router.delete('/:id', removeAcademicData)

export default router


import express from 'express'
import {
  getSchoolGradesClasses,
  getSchoolGradesClass,
  createSchoolGradesClass,
  editSchoolGradesClass,
  removeSchoolGradesClass,
  getGradesWithClassesController,
} from '../controllers/schoolGradesClassController.js'

const router = express.Router()

//ruta para grados y clases.
router.get('/grades-with-classes', getGradesWithClassesController);
router.get('/', getSchoolGradesClasses)

router.get('/:id', getSchoolGradesClass)
router.post('/', createSchoolGradesClass)
router.put('/:id', editSchoolGradesClass)
router.delete('/:id', removeSchoolGradesClass)

export default router

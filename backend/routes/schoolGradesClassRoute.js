
import express from 'express'
import {
  getSchoolGradesClasses,
  getSchoolGradesClass,
  createSchoolGradesClass,
  editSchoolGradesClass,
  removeSchoolGradesClass,
  getGradesWithClassesController,
  getClassesAndGradesController 
} from '../controllers/schoolGradesClassController.js'

const router = express.Router()
 
//ruta para grados y clases.
router.get('/grades-with-classes', getGradesWithClassesController);
router.get('/', getSchoolGradesClasses)

router.get('/grades-classes/:level_classesid/:studentid', getClassesAndGradesController);

router.get('/:id', getSchoolGradesClass)
router.post('/', createSchoolGradesClass)
router.put('/:id', editSchoolGradesClass)
router.delete('/:id', removeSchoolGradesClass)

export default router

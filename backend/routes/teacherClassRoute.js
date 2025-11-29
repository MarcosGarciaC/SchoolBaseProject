import express from 'express'
import {
  getTeacherClasses,
  getTeacherClass,
  createTeacherClass,
  editTeacherClass,
  removeTeacherClass,
  getAllTeachersWithClassesController,
  getTeacherWithClassesByIdController,
  getTeachersWithClassesBySchoolLevelController,
  createTeacherWithAssignmentsController
} from '../controllers/teacherClassController.js'

const router = express.Router()

// 🔹 Obtener todos los maestros con sus clases
router.get('/teachers-with-classes', getAllTeachersWithClassesController)

// 🔹 Obtener un maestro con sus clases por ID
router.get('/teachers-with-classes/:id', getTeacherWithClassesByIdController)

// 🔹 Obtener maestros con clases filtradas por school_levelid
router.get('/teachers-with-classes/level/:school_levelid', getTeachersWithClassesBySchoolLevelController)

// 🔹 Crear un nuevo maestro con asignaciones
router.post('/teachers-with-classes', createTeacherWithAssignmentsController)

// 🔹 CRUD básico de teacher_classes
router.get('/', getTeacherClasses)
router.get('/class/:id', getTeacherClass)
router.post('/', createTeacherClass)
router.put('/:id', editTeacherClass)
router.delete('/:id', removeTeacherClass)

export default router
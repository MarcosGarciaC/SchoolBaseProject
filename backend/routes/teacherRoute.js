import express from 'express'
import multer from 'multer'
import {
  getTeachers,
  getTeacher,
  createTeacher,
  editTeacher,
  removeTeacher,
  getReportTeachers,
  getReportTeacherById,
  getTeacherClassesByUserId,
  countTeacherController
} from '../controllers/teacherController.js'
import {
  getAllTeachersWithRelationsController,
  getTeacherWithRelationsByIdController,
  assignTeacherToSchoolLevelController,
  removeTeacherFromSchoolLevelController,
  assignTeacherToClassController,
  removeTeacherFromClassController,
  getAvailableSchoolLevelsController,
  getAvailableClassesController,
  getTeachersForSelectorController,
  changeTeacherStatusController,
  getTeacherCompleteInfoController
} from '../controllers/teacherController.js'

const router = express.Router()
const upload = multer({ storage: multer.memoryStorage() }); 

// --- REPORTES DE MAESTROS ---
router.get('/report/all', getReportTeachers);
router.get('/gender-count', countTeacherController);
router.get('/report/:schoolLevelId', getReportTeacherById);

// --- RELACIONES Y UTILIDADES ---
router.get('/with-relations', getAllTeachersWithRelationsController);
router.get('/with-relations/:id', getTeacherWithRelationsByIdController);
router.get('/available-school-levels', getAvailableSchoolLevelsController);
router.get('/available-classes', getAvailableClassesController);
router.get('/selector', getTeachersForSelectorController);

// --- CLASES DEL PROFESOR POR USER ID ---
router.get('/user/:userId/classes', getTeacherClassesByUserId);

// En tu archivo de rutas
router.get('/complete-info/:id', getTeacherCompleteInfoController)

// --- CRUD PRINCIPAL ---
router.get('/', getTeachers);
router.get('/:id', getTeacher);
router.post('/', upload.single('photo'), createTeacher);      
router.put('/:id', upload.single('photo'), editTeacher);      
router.delete('/:id', removeTeacher);

// --- ASIGNACIONES ---
router.post('/assign-school-level', assignTeacherToSchoolLevelController);
router.delete('/remove-school-level/:schoolLevelId', removeTeacherFromSchoolLevelController);
router.post('/assign-class', assignTeacherToClassController);
router.delete('/remove-class/:teacherClassesId', removeTeacherFromClassController);
router.patch('/status/:teacherid', changeTeacherStatusController);
export default router;
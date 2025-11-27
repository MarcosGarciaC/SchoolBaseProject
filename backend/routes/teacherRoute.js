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

const router = express.Router()
const upload = multer({ storage: multer.memoryStorage() }); 

// --- REPORTES DE MAESTROS ---
router.get('/report/all', getReportTeachers);
router.get('/gender-count', countTeacherController);
router.get('/report/:schoolLevelId', getReportTeacherById);

// --- CLASES DEL PROFESOR POR USER ID ---
router.get('/user/:userId/classes', getTeacherClassesByUserId);

// --- CRUD PRINCIPAL ---
router.get('/', getTeachers);
router.get('/:id', getTeacher);
router.post('/', upload.single('photo'), createTeacher);      
router.put('/:id', upload.single('photo'), editTeacher);      
router.delete('/:id', removeTeacher);

export default router;
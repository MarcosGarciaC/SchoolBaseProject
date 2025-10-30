import express from 'express'
import multer from 'multer'
import {
  getTeachers,
  getTeacher,
  createTeacher,
  editTeacher,
  removeTeacher,
  getReportTeachers,
  getReportTeacherById
} from '../controllers/teacherController.js'

const router = express.Router()
const upload = multer({ storage: multer.memoryStorage() }); 

// --- REPORTES ---
router.get('/report/all', getReportTeachers);
router.get('/report/:schoolLevelId', getReportTeacherById);

// --- CRUD PRINCIPAL ---
router.get('/', getTeachers);
router.get('/:id', getTeacher);
router.post('/', upload.single('photo'), createTeacher);      
router.put('/:id', upload.single('photo'), editTeacher);      
router.delete('/:id', removeTeacher);

export default router;

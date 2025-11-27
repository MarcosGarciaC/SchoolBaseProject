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
  countTeacherController,
  generateAttendanceReport,
  generateAssignmentGradesReport,
  generateAverageGradesReport,
  generateTopStudentsReport
} from '../controllers/teacherController.js'

const router = express.Router()
const upload = multer({ storage: multer.memoryStorage() }); 

// --- REPORTES ESPECÍFICOS ---
router.get('/class/:levelClassId/report/:format/attendance', generateAttendanceReport);
router.get('/class/:levelClassId/report/:format/assignment-grades', generateAssignmentGradesReport);
router.get('/class/:levelClassId/report/:format/average-grades', generateAverageGradesReport);
router.get('/class/:levelClassId/report/:format/top-students', generateTopStudentsReport);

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
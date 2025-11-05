
import express from 'express'
import multer from 'multer'
import {
  getStudents,
  getStudent,
  createStudent,
  editStudent,
  removeStudent,
  getAllStudentsReport,
  getStudentTuitionAndGradesByIdController,
  getAllStudentsTuitionAndGradesController,
  getLastTuitionAndPayments
} from '../controllers/studentController.js'

const router = express.Router()
const upload = multer({ storage: multer.memoryStorage() }); 

// Nueva ruta para el reporte de estudiantes/
// GET /api/students/report
router.get('/report', getAllStudentsReport);

router.get('/tuition-grades/:id', getStudentTuitionAndGradesByIdController);

router.get('/students/report', getAllStudentsTuitionAndGradesController);

router.get('/', getStudents)
router.get('/:id', getStudent)
router.post('/', upload.single('photo'), createStudent);
router.put('/edit/:id', upload.single('photo'), editStudent);
router.delete('/:id', removeStudent)
router.get('/last/:studentid', getLastTuitionAndPayments);

export default router

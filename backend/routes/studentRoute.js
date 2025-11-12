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
  getLastTuitionAndPayments,
  getStudentsByClassIdController   // ✅ Importar el nuevo controlador
} from '../controllers/studentController.js'

const router = express.Router()
const upload = multer({ storage: multer.memoryStorage() }); 

// ✅ Nueva ruta para obtener estudiantes por clase
// GET /api/students/class/:classid
router.get('/class/:classid', getStudentsByClassIdController);

// 📋 Rutas de reportes
router.get('/report', getAllStudentsReport);
router.get('/tuition-grades/:id', getStudentTuitionAndGradesByIdController);
router.get('/students/report', getAllStudentsTuitionAndGradesController);

// 📦 Rutas CRUD
router.get('/', getStudents);
router.get('/:id', getStudent);
router.post('/', upload.single('photo'), createStudent);
router.put('/edit/:id', upload.single('photo'), editStudent);
router.delete('/:id', removeStudent);

// 💰 Última matrícula y pagos
router.get('/last/:studentid', getLastTuitionAndPayments);

export default router;

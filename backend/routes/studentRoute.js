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
  getStudentsByClassIdController,
  getGenderCountByClassIdController ,
  getStudentsGenderCountController,
  getStudentsWithTuitionAndLevelInfoController,
  createCompleteStudent
} from '../controllers/studentController.js'

const router = express.Router()
const upload = multer({ storage: multer.memoryStorage() }); 

router.get('/class/:classid', getStudentsByClassIdController);

router.get('/report', getAllStudentsReport);
router.get('/tuition-grades/:id', getStudentTuitionAndGradesByIdController);
router.get('/students/report', getAllStudentsTuitionAndGradesController);
router.get('/gender-count', getStudentsGenderCountController);
router.get('/report/student-info', getStudentsWithTuitionAndLevelInfoController);


router.get('/', getStudents);
router.get('/:id', getStudent);
router.post('/', upload.single('photo'), createStudent);
router.put('/edit/:id', upload.single('photo'), editStudent);
router.delete('/:id', removeStudent);

router.get('/last/:studentid', getLastTuitionAndPayments);

// 👉 Nueva ruta correcta:
router.get('/gender-count/:classid', getGenderCountByClassIdController);

router.post('/complete', upload.single('photo'), createCompleteStudent);

export default router;
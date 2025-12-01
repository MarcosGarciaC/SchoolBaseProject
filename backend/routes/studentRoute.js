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
  createCompleteStudent,
  updateStudentCompleteController,
  fetchStudentCompleteController,
  ChangeStatusStudentController,
  getStudentFullDataController
} from '../controllers/studentController.js'

const router = express.Router()
const upload = multer({ storage: multer.memoryStorage() }); 

router.get('/class/:classid', getStudentsByClassIdController);

router.get('/report', getAllStudentsReport);
router.get('/tuition-grades/:id', getStudentTuitionAndGradesByIdController);
router.get('/students/report', getAllStudentsTuitionAndGradesController);
router.get('/gender-count', getStudentsGenderCountController);
router.get('/report/student-info', getStudentsWithTuitionAndLevelInfoController);
router.get('/:id/full-data', getStudentFullDataController)

router.get('/', getStudents);
router.get('/:id', getStudent);
router.post('/', upload.single('photo'), createStudent);
router.put('/edit/:id', upload.single('photo'), editStudent);
router.delete('/:id', removeStudent);

router.get('/last/:studentid', getLastTuitionAndPayments);

// 👉 Nueva ruta correcta:
router.get('/gender-count/:classid', getGenderCountByClassIdController);

router.post('/complete', upload.single('photo'), createCompleteStudent);
//para editar el student completo 
router.put(
  "/student/update-complete/:id",
  upload.single("file"),  // si no subís archivo, no pasa nada
  updateStudentCompleteController
);
/// obtiene todo
router.get("/student/complete/:id", fetchStudentCompleteController);
//
router.put("/students/:studentid/status", ChangeStatusStudentController);

export default router;
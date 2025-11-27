import express from 'express'
import multer from 'multer'
import {
  generateAttendanceReport,
  generateAssignmentGradesReport,
  generateAverageGradesReport,
  generateTopStudentsReport
} from '../controllers/reportController.js'

const router = express.Router()
const upload = multer({ storage: multer.memoryStorage() }); 

// --- REPORTES ESPECÍFICOS ---
router.get('/class/:levelClassId/report/:format/attendance', generateAttendanceReport);
router.get('/class/:levelClassId/report/:format/assignment-grades', generateAssignmentGradesReport);
router.get('/class/:levelClassId/report/:format/average-grades', generateAverageGradesReport);
router.get('/class/:levelClassId/report/:format/top-students', generateTopStudentsReport);

export default router;
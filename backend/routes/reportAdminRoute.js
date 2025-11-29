import express from 'express'
import {
  generateGradeReports,
  generateStudentsTutorsReport,
  generateTeachersClassesReport,
  generateIndividualGradesReport,
  generatePaymentsReport,
  generateDebtorsReport,
  diagnoseGradeProblems
} from '../controllers/reportAdminController.js'

const router = express.Router()

// --- REPORTES ADMINISTRATIVOS ---

// Reporte de boletines (por alumno o por grado)
// Uso: /admin/reports/grade-reports/excel?studentId=123&grade=5&year=2024
router.get('/grade-reports/:format', generateGradeReports);

// Reporte de estudiantes y tutores con años de matrícula
router.get('/students-tutors/:format', generateStudentsTutorsReport);

// Reporte de maestros y sus clases relacionadas
router.get('/teachers-classes/:format', generateTeachersClassesReport);

// Reporte de notas individuales por estudiante
router.get('/individual-grades/:studentId/:format', generateIndividualGradesReport);

// Reporte de pagos de mensualidades
// Uso: /admin/reports/payments/excel?year=2024&month=3
router.get('/payments/:format', generatePaymentsReport);

// Reporte de deudores
router.get('/debtors/:format', generateDebtorsReport);

// En tu archivo de rutas
router.get('/diagnose-grade', diagnoseGradeProblems);

export default router;
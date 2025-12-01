// routes/tuitionRoutes.js
import express from "express";
import {
  getTuitionByLevelController,
  updateTuitionByLevelController,
  getDiscountByTypeController,
  updateDiscountByTypeController,
  getAllLevelsController,
  getGradesByLevelController,
  getMonthlyPaymentController,
  updateMonthlyPaymentController,
  getTeacherByLevelAndGradeController,
  updateTeacherByLevelAndGradeController,
  getActiveTeachers,
  getAllTeacherAndClassesController,
  updateTeacherClassController,
  exchangeTeacherClassesController,
  getFreeClasses

} from "../controllers/SettingsController.js";

const router = express.Router();
//obtener info de matricula por level
router.get("/gt/:level", getTuitionByLevelController);
//editar info de matricula por level
router.put("/udt/:level", updateTuitionByLevelController);
//obtener descuentos por type
router.get("/discount/gt/:type", getDiscountByTypeController);

// actualizar percent por type
router.put("/discount/udt/:type", updateDiscountByTypeController);

//  Obtener todos los levels
router.get("/", getAllLevelsController);

//  Obtener todos los grades de un level
router.get("/:level/grades", getGradesByLevelController);

//  Obtener monthly_payment de un level y grade específico
router.get("/:level/:grade", getMonthlyPaymentController);

//  Actualizar monthly_payment de un level y grade específico
router.put("/:level/:grade", updateMonthlyPaymentController);

//obtener maestro por level y grade  
router.get("/:level/:grade/teacher", getTeacherByLevelAndGradeController);

// Actualizar maestro guía por level y grade
router.put("/:level/:grade/teacher", updateTeacherByLevelAndGradeController);

router.get('/active', getActiveTeachers);
//obtener maestros y clases
router.get("/clases", getAllTeacherAndClassesController);

// Asignar una nueva clase a un maestro (si está libre)
router.put("/assign", updateTeacherClassController);

// Intercambiar clases entre 2 maestros
router.put("/exchange", exchangeTeacherClassesController);
//free classes
router.get("/free", getFreeClasses);

export default router;

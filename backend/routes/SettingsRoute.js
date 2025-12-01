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
  updateMonthlyPaymentController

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

export default router;

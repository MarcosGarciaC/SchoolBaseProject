// routes/tuitionRoutes.js
import express from "express";
import {
  getTuitionByLevelController,
  updateTuitionByLevelController,
  getDiscountByTypeController,
  updateDiscountByTypeController,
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

export default router;

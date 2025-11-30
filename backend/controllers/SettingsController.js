// controllers/tuitionController.js

import { GetAllByLevel, UpdateAllByLevel,GetAllDiscountByType,UpdateDiscountByType

 } from "../services/SettingsService.js";

//  – obtener tuitions por nivel
export async function getTuitionByLevelController(req, res) {
  try {
    const { level } = req.params;

    const result = await GetAllByLevel(level);

    return res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Error en getTuitionByLevelController:", error);
    return res.status(500).json({
      success: false,
      message: "Error obteniendo datos de tuition por nivel.",
    });
  }
}

// – actualizar tuitions por nivel
export async function updateTuitionByLevelController(req, res) {
  try {
    const { level } = req.params;
    const updateData = req.body;

    const result = await UpdateAllByLevel(level, updateData);

    return res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Error en updateTuitionByLevelController:", error);
    return res.status(500).json({
      success: false,
      message: "Error actualizando datos de tuition por nivel.",
    });
  }
}

// Obtener discount por type
export const getDiscountByTypeController = async (req, res) => {
  const { type } = req.params;

  try {
    const data = await GetAllDiscountByType(type);
    res.json({ success: true, data });
  } catch (err) {
    console.error("Error en getDiscountByTypeController:", err);
    res.status(500).json({
      success: false,
      message: "Error obteniendo data de discount por type.",
    });
  }
};

// Actualizar discount por type
export const updateDiscountByTypeController = async (req, res) => {
  const { type } = req.params;
  const { percent } = req.body;

  try {
    const data = await UpdateDiscountByType(type, percent);
    res.json({ success: true, data });
  } catch (err) {
    console.error("Error en updateDiscountByTypeController:", err);
    res.status(500).json({
      success: false,
      message: "Error actualizando discount por type.",
    });
  }
};

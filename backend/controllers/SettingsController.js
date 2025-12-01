// controllers/tuitionController.js

import { GetAllByLevel, UpdateAllByLevel,GetAllDiscountByType,UpdateDiscountByType,getAllLevels,
    getGradesByLevel,getMonthlyPayment,updateMonthlyPayment,getTeacherByLevelAndGrade,updateTeacherByLevelAndGrade
    , getActiveTeachersService,getAllTeacherAndClasses,updateTeacherClass,exchangeTeacherClasses,fetchFreeClasses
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
//  Obtener todos los levels
export const getAllLevelsController = async (req, res) => {
  try {
    const data = await getAllLevels();

    res.json({
      success: true,
      data,
    });
  } catch (err) {
    console.error("Error en getAllLevelsController:", err);
    res.status(500).json({
      success: false,
      message: "Error obteniendo levels.",
    });
  }
};

//  Obtener grades por level
export const getGradesByLevelController = async (req, res) => {
  const { level } = req.params;

  try {
    const data = await getGradesByLevel(level);

    if (!data || data.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No se encontraron grades para este level.",
      });
    }

    res.json({
      success: true,
      data,
    });
  } catch (err) {
    console.error("Error en getGradesByLevelController:", err);
    res.status(500).json({
      success: false,
      message: "Error obteniendo grades por level.",
    });
  }
};

//  Obtener monthly_payment por level y grade
export const getMonthlyPaymentController = async (req, res) => {
  const { level, grade } = req.params;

  try {
    const data = await getMonthlyPayment(level, grade);

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "No se encontró la mensualidad para este level y grade.",
      });
    }

    res.json({
      success: true,
      data,
    });
  } catch (err) {
    console.error("Error en getMonthlyPaymentController:", err);
    res.status(500).json({
      success: false,
      message: "Error obteniendo monthly_payment.",
    });
  }
};

//  Actualizar monthly_payment por level y grade
export const updateMonthlyPaymentController = async (req, res) => {
  const { level, grade } = req.params;
  const { monthly_payment } = req.body;

  if (monthly_payment === undefined) {
    return res.status(400).json({
      success: false,
      message: "Debe enviar el valor de monthly_payment a actualizar.",
    });
  }

  try {
    const data = await updateMonthlyPayment(level, grade, monthly_payment);

    if (!data || data.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No se encontró el registro para actualizar.",
      });
    }

    res.json({
      success: true,
      data,
    });
  } catch (err) {
    console.error("Error en updateMonthlyPaymentController:", err);
    res.status(500).json({
      success: false,
      message: "Error actualizando monthly_payment.",
    });
  }
};

//controller de obtener el maestro guia
export async function getTeacherByLevelAndGradeController(req, res) {
  const { level, grade } = req.params;

  try {
    const data = await getTeacherByLevelAndGrade(level, grade);

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "No se encontró información del maestro guía."
      });
    }

    return res.json({
      success: true,
      data
    });

  } catch (error) {
    console.error("Error en getTeacherByLevelAndGradeController:", error);
    return res.status(500).json({
      success: false,
      message: "Error interno del servidor."
    });
  }
}
//controller de actualizar al maestro guia
export async function updateTeacherByLevelAndGradeController(req, res) {
  const { level, grade } = req.params;
  const { teacherid } = req.body;

  if (!teacherid) {
    return res.status(400).json({
      success: false,
      message: "El teacherid es obligatorio."
    });
  }

  try {
    const result = await updateTeacherByLevelAndGrade(level, grade, teacherid);

    if (result.error) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }

    return res.json({
      success: true,
      message: "Profesor actualizado correctamente.",
      data: result.data
    });

  } catch (error) {
    console.error("Error en updateTeacherByLevelAndGradeController:", error);
    return res.status(500).json({
      success: false,
      message: "Error interno del servidor."
    });
  }
}


export const getActiveTeachers = async (req, res) => {
  try {
    const teachers = await getActiveTeachersService();
    res.json({ success: true, data: teachers });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error obteniendo maestros activos" });
  }
};
//obtener maestros y sus clases 
export const getAllTeacherAndClassesController = async (req, res) => {
  try {
    const data = await getAllTeacherAndClasses();
    return res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error("Error en getAllTeacherAndClassesController:", error);
    return res.status(500).json({
      success: false,
      message: "Error obteniendo clases con maestros."
    });
  }
};

//  - Asignar a un maestro una nueva clase (si está libre)
export const updateTeacherClassController = async (req, res) => {
  try {
    const { teacherid, level_classesid } = req.body;

    if (!teacherid || !level_classesid) {
      return res.status(400).json({
        success: false,
        message: "teacherid y level_classesid son requeridos."
      });
    }

    const result = await updateTeacherClass(teacherid, level_classesid);

    return res.json({
      success: !result.error,
      ...result
    });

  } catch (error) {
    console.error("Error en updateTeacherClassController:", error);
    return res.status(500).json({
      success: false,
      message: "Error asignando clase al maestro."
    });
  }
};

//  - Intercambiar clases entre dos maestros
export const exchangeTeacherClassesController = async (req, res) => {
  try {
    const { teacherA, classX, teacherB, classY } = req.body;

    if (!teacherA || !teacherB || !classX || !classY) {
      return res.status(400).json({
        success: false,
        message: "teacherA, classX, teacherB y classY son requeridos."
      });
    }

    const result = await exchangeTeacherClasses(teacherA, classX, teacherB, classY);

    return res.json({
      success: !result.error,
      ...result
    });

  } catch (error) {
    console.error("Error en exchangeTeacherClassesController:", error);
    return res.status(500).json({
      success: false,
      message: "Error realizando intercambio de clases."
    });
  }
};
//controller clases free
export async function getFreeClasses(req, res) {
  try {
    const data = await fetchFreeClasses();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}
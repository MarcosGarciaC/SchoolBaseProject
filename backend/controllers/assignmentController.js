import {
  getAllAssignments,
  getAssignmentById,
  addAssignment,
  updateAssignment,
  deleteAssignment,
  getAssignmentsByClassId,
  validateAssignmentTotal,
  getAssignmentTotalsByPartial
} from '../services/assignmentService.js';

/**
 * ✅ Obtener todas las asignaciones
 */
export async function getAssignments(req, res) {
  try {
    const data = await getAllAssignments();
    res.json(data);
  } catch (error) {
    console.error('Error en getAssignments:', error);
    res.status(500).json({ error: error.message });
  }
}

/**
 * ✅ Obtener una asignación por ID
 */
export async function getAssignment(req, res) {
  try {
    const { id } = req.params;

    if (!id || isNaN(Number(id))) {
      return res.status(400).json({
        success: false,
        message: 'Debe proporcionar un ID de asignación válido.'
      });
    }

    const data = await getAssignmentById(Number(id));

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'No se encontró la asignación solicitada.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Asignación obtenida correctamente.',
      data
    });

  } catch (error) {
    console.error('Error en getAssignment:', error);
    res.status(500).json({ error: error.message });
  }
}

/**
 * ✅ Crear una nueva asignación con validación
 */
export async function createAssignment(req, res) {
  try {
    const { 
      level_classesid, 
      title, 
      description, 
      due_date, 
      max_score,
      semester_cut 
    } = req.body;

    // Validaciones básicas
    if (!level_classesid || !title || !due_date) {
      return res.status(400).json({
        success: false,
        message: 'Faltan campos obligatorios: level_classesid, title o due_date.'
      });
    }

    // Validar que max_score esté entre 0 y 100
    if (max_score !== null && max_score !== undefined) {
      const score = Number(max_score);
      if (isNaN(score) || score < 0 || score > 100) {
        return res.status(400).json({
          success: false,
          message: 'La nota máxima debe estar entre 0 y 100 puntos.'
        });
      }
    }

    const newAssignment = await addAssignment({
      level_classesid: Number(level_classesid),
      title: title.trim(),
      description: description ? description.trim() : null,
      due_date,
      max_score: max_score ? Number(max_score) : null,
      semester_cut: semester_cut || 'I P'
    });

    res.status(201).json({
      success: true,
      message: 'Asignación creada correctamente.',
      data: newAssignment
    });

  } catch (error) {
    console.error('Error en createAssignment:', error);
    
    // Manejar error de validación de suma total
    if (error.message.includes('excede 100 puntos') || error.message.includes('no puede ser menor a 0')) {
      return res.status(400).json({
        success: false,
        message: error.message,
        validationError: true
      });
    }

    res.status(500).json({ 
      error: error.message,
      success: false 
    });
  }
}

/**
 * ✅ Actualizar una asignación existente con validación
 */
export async function editAssignment(req, res) {
  try {
    const { id } = req.params;

    if (!id || isNaN(Number(id))) {
      return res.status(400).json({
        success: false,
        message: 'Debe proporcionar un ID de asignación válido.'
      });
    }

    // Validar que max_score esté entre 0 y 100 si se proporciona
    if (req.body.max_score !== undefined) {
      const score = Number(req.body.max_score);
      if (isNaN(score) || score < 0 || score > 100) {
        return res.status(400).json({
          success: false,
          message: 'La nota máxima debe estar entre 0 y 100 puntos.'
        });
      }
    }

    const data = await updateAssignment(Number(id), req.body);

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'No se encontró la asignación para actualizar.'
      });
    }

    res.json({
      success: true,
      message: 'Asignación actualizada correctamente.',
      data
    });

  } catch (error) {
    console.error('Error en editAssignment:', error);
    
    // Manejar error de validación de suma total
    if (error.message.includes('excede 100 puntos') || error.message.includes('no puede ser menor a 0')) {
      return res.status(400).json({
        success: false,
        message: error.message,
        validationError: true
      });
    }

    res.status(500).json({ 
      error: error.message,
      success: false 
    });
  }
}

/**
 * ✅ Eliminar una asignación
 */
export async function removeAssignment(req, res) {
  try {
    const { id } = req.params;

    if (!id || isNaN(Number(id))) {
      return res.status(400).json({
        success: false,
        message: 'Debe proporcionar un ID de asignación válido.'
      });
    }

    await deleteAssignment(Number(id));

    res.status(204).send();

  } catch (error) {
    console.error('Error en removeAssignment:', error);
    res.status(500).json({ error: error.message });
  }
}

/**
 * ✅ Obtener asignaciones por clase
 */
export async function getAssignmentsByClassIdController(req, res) {
  try {
    const { classid } = req.params;

    if (!classid || isNaN(Number(classid))) {
      return res.status(400).json({
        success: false,
        message: 'Debe proporcionar un ID de clase válido.'
      });
    }

    const data = await getAssignmentsByClassId(Number(classid));

    if (!data || data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No se encontraron asignaciones para esta clase.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Asignaciones obtenidas correctamente.',
      total: data.length,
      assignments: data
    });

  } catch (error) {
    console.error('Error en getAssignmentsByClassIdController:', error);
    res.status(500).json({ error: error.message });
  }
}

/**
 * ✅ Obtener totales por parcial para una clase
 */
export async function getAssignmentTotalsController(req, res) {
  try {
    const { levelClassId } = req.params;

    if (!levelClassId || isNaN(Number(levelClassId))) {
      return res.status(400).json({
        success: false,
        message: 'Debe proporcionar un ID de clase válido.'
      });
    }

    const totals = await getAssignmentTotalsByPartial(Number(levelClassId));

    res.status(200).json({
      success: true,
      message: 'Totales obtenidos correctamente.',
      totals: totals
    });

  } catch (error) {
    console.error('Error en getAssignmentTotalsController:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
}

/**
 * ✅ Validar suma total antes de crear/actualizar asignación
 */
export async function validateAssignmentTotalController(req, res) {
  try {
    const { level_classesid, semester_cut, max_score, excludeAssignmentId } = req.body;

    if (!level_classesid || !semester_cut) {
      return res.status(400).json({
        success: false,
        message: 'Faltan campos obligatorios: level_classesid y semester_cut.'
      });
    }

    const validation = await validateAssignmentTotal(
      Number(level_classesid),
      semester_cut,
      max_score || 0,
      excludeAssignmentId
    );

    res.status(200).json({
      success: true,
      isValid: validation.isValid,
      message: validation.message,
      total: validation.total,
      currentCount: validation.currentCount
    });

  } catch (error) {
    console.error('Error en validateAssignmentTotalController:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
}
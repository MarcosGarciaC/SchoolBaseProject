import {
  getAllAssignments,
  getAssignmentById,
  addAssignment,
  updateAssignment,
  deleteAssignment,
  getAssignmentsByClassId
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
 * ✅ Crear una nueva asignación
 */
export async function createAssignment(req, res) {
  try {
    const { level_classesid, title, description, due_date, max_score } = req.body;

    // Validaciones básicas
    if (!level_classesid || !title || !due_date) {
      return res.status(400).json({
        success: false,
        message: 'Faltan campos obligatorios: level_classesid, title o due_date.'
      });
    }

    const newAssignment = await addAssignment({
      level_classesid: Number(level_classesid),
      title,
      description,
      due_date,
      max_score: max_score ? Number(max_score) : null
    });

    res.status(201).json({
      success: true,
      message: 'Asignación creada correctamente.',
      data: newAssignment
    });

  } catch (error) {
    console.error('Error en createAssignment:', error);
    res.status(500).json({ error: error.message });
  }
}

/**
 * ✅ Actualizar una asignación existente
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
    res.status(500).json({ error: error.message });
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

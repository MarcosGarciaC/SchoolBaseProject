import supabase from '../config/db.js';

const TABLE = 'assignments';
const PK = 'assignmentid';

/**
 * ✅ Validar que la suma de max_score para un parcial no exceda 100
 */
export async function validateAssignmentTotal(level_classesid, semester_cut, newMaxScore = 0, excludeAssignmentId = null) {
  try {
    // Construir consulta para obtener asignaciones existentes
    let query = supabase
      .from(TABLE)
      .select('max_score, assignmentid')
      .eq('level_classesid', level_classesid)
      .eq('semester_cut', semester_cut);

    // Excluir la asignación actual si estamos editando
    if (excludeAssignmentId) {
      query = query.neq('assignmentid', excludeAssignmentId);
    }

    const { data: existingAssignments, error } = await query;

    if (error) throw error;

    // Calcular suma total
    let total = parseFloat(newMaxScore) || 0;
    
    existingAssignments.forEach(assignment => {
      const score = parseFloat(assignment.max_score) || 0;
      total += score;
    });

    // Validar que la suma esté entre 0 y 100
    return {
      isValid: total >= 0 && total <= 100,
      total: parseFloat(total.toFixed(2)),
      currentCount: existingAssignments.length + 1,
      message: total > 100 
        ? `La suma total de notas máximas (${total.toFixed(2)}) excede 100 puntos para este parcial`
        : total < 0
        ? `La suma total de notas máximas (${total.toFixed(2)}) no puede ser menor a 0`
        : `Total válido: ${total.toFixed(2)}/100 puntos`
    };
  } catch (err) {
    console.error('Error en validateAssignmentTotal:', err.message);
    throw err;
  }
}

/**
 * ✅ Obtener totales por parcial para una clase
 */
export async function getAssignmentTotalsByPartial(level_classesid) {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select('semester_cut, max_score')
      .eq('level_classesid', level_classesid)
      .order('semester_cut', { ascending: true });

    if (error) throw error;

    // Agrupar por parcial
    const totals = {};
    data.forEach(assignment => {
      const cut = assignment.semester_cut || 'I P';
      const score = parseFloat(assignment.max_score) || 0;
      
      if (!totals[cut]) {
        totals[cut] = 0;
      }
      totals[cut] += score;
    });

    return totals;
  } catch (err) {
    console.error('Error en getAssignmentTotalsByPartial:', err.message);
    throw err;
  }
}

/**
 * ✅ Obtener todas las asignaciones con datos de la clase.
 */
export async function getAllAssignments() {
  const { data, error } = await supabase
    .from(TABLE)
    .select(`
      ${PK},
      level_classesid,
      title,
      description,
      due_date,
      max_score,
      semester_cut,
      level_classes (
        class_name,
        class_description,
        school_levels ( grade, level )
      )
    `)
    .order('due_date', { ascending: true });

  if (error) throw error;
  return data;
}

/**
 * ✅ Obtener una asignación por su ID.
 */
export async function getAssignmentById(id) {
  const { data, error } = await supabase
    .from(TABLE)
    .select(`
      ${PK},
      level_classesid,
      title,
      description,
      due_date,
      max_score,
      semester_cut,
      level_classes (
        class_name,
        class_description,
        school_levels ( grade, level )
      )
    `)
    .eq(PK, id)
    .single();

  if (error) throw error;
  return data;
}

/**
 * ✅ Crear una nueva asignación con validación.
 * @param {Object} assignment - Datos de la asignación
 */
export async function addAssignment(assignment) {
  try {
    // Validar suma total antes de insertar
    const validation = await validateAssignmentTotal(
      assignment.level_classesid,
      assignment.semester_cut || 'I P',
      assignment.max_score
    );

    if (!validation.isValid) {
      throw new Error(validation.message);
    }

    const cleanData = Object.fromEntries(
      Object.entries(assignment).map(([key, val]) => [key.trim(), val])
    );

    const { data, error } = await supabase.from(TABLE).insert([cleanData]).select();
    if (error) throw error;

    return {
      ...data[0],
      validation: validation
    };
  } catch (error) {
    console.error('Error en addAssignment:', error.message);
    throw error;
  }
}

/**
 * ✅ Actualizar una asignación existente con validación.
 * @param {number} id - ID de la asignación
 * @param {Object} updates - Campos a actualizar
 */
export async function updateAssignment(id, updates) {
  try {
    // Si se está actualizando max_score o semester_cut, validar
    if (updates.max_score !== undefined || updates.semester_cut !== undefined) {
      // Obtener la asignación actual para validar
      const currentAssignment = await getAssignmentById(id);
      
      const validation = await validateAssignmentTotal(
        updates.level_classesid || currentAssignment.level_classesid,
        updates.semester_cut || currentAssignment.semester_cut || 'I P',
        updates.max_score || currentAssignment.max_score,
        id
      );

      if (!validation.isValid) {
        throw new Error(validation.message);
      }
    }

    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).map(([key, val]) => [key.trim(), val])
    );

    const { data, error } = await supabase
      .from(TABLE)
      .update(cleanUpdates)
      .eq(PK, id)
      .select();

    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error('Error en updateAssignment:', error.message);
    throw error;
  }
}

/**
 * ✅ Eliminar una asignación.
 * @param {number} id - ID de la asignación a eliminar
 */
export async function deleteAssignment(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id);
  if (error) throw error;
  return data;
}

/**
 * ✅ Obtener asignaciones por clase.
 * @param {number} level_classesid - ID de la clase
 */
export async function getAssignmentsByClassId(level_classesid) {
  const { data, error } = await supabase
    .from(TABLE)
    .select(`
      ${PK},
      title,
      description,
      due_date,
      max_score,
      level_classesid,
      semester_cut,
      level_classes (
        class_name,
        class_description,
        school_levels ( grade, level )
      )
    `)
    .eq('level_classesid', level_classesid)
    .order('due_date', { ascending: true });

  if (error) throw error;
  return data;
}
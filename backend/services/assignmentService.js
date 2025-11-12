import supabase from '../config/db.js';

const TABLE = 'assignments';
const PK = 'assignmentid';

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
 * ✅ Crear una nueva asignación.
 * @param {Object} assignment - Datos de la asignación
 */
export async function addAssignment(assignment) {
  const cleanData = Object.fromEntries(
    Object.entries(assignment).map(([key, val]) => [key.trim(), val])
  );

  const { data, error } = await supabase.from(TABLE).insert([cleanData]).select();
  if (error) throw error;

  return data[0];
}

/**
 * ✅ Actualizar una asignación existente.
 * @param {number} id - ID de la asignación
 * @param {Object} updates - Campos a actualizar
 */
export async function updateAssignment(id, updates) {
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

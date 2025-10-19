// services/assistancesService.js
import supabase from '../config/db.js'

const TABLE = 'assistances'
const PK = 'assistancesID'

// Obtener todas las asistencias (básico)
export async function getAllAssistances() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

// Obtener asistencia por ID
export async function getAssistanceById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

// Agregar nueva asistencia
export async function addAssistance(assistance) {
  const { data, error } = await supabase.from(TABLE).insert([assistance])
  if (error) throw error
  return data
}

// Actualizar asistencia existente
export async function updateAssistance(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

// Eliminar asistencia
export async function deleteAssistance(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}

/**
 * Obtiene un reporte detallado de asistencias con información del estudiante, clase y grado.
 * @returns {Array} - Lista de asistencias con datos legibles.
 */
export async function getAssistancesWithDetails() {
  console.log("Iniciando getAssistancesWithDetails (DETALLADO)...");

  try {
    const { data, error } = await supabase
      .from('assistances')
      .select(`
        assistancesID,
        status,
        date,
        tuitions (
          tuitionID,
          tuition_date,
          student_tuitions (
            students_table (
              first_name,
              middle_name,
              first_lastname,
              second_lastname
            ),
            school_grades (
              grade,
              level
            )
          )
        ),
        grade_classes (
          class_name
        )
      `);

    if (error) {
      console.error("Error al obtener asistencias:", error);
      throw error;
    }

    // Procesar y limpiar los datos
    const processed = (data || []).map(item => {
      const studentTuition = item.tuitions?.student_tuitions?.[0];
      const student = studentTuition?.students_table;
      const schoolGrade = studentTuition?.school_grades;

      // Limpiar el nombre de clase (remueve saltos de línea y espacios extra)
      const cleanClassName = item.grade_classes?.class_name
        ? item.grade_classes.class_name.replace(/[\r\n\\/]+/g, ', ').trim()
        : "No asignada";

      return {
        assistanceID: item.assistancesID,
        status: item.status ? "Presente" : "Ausente",
        date:item.date,
        studentName: student?.full_name || "No registrado",
        className: cleanClassName,
        grade: schoolGrade?.grade || "N/A",
        level: schoolGrade?.level || "N/A",
        tuitionDate: item.tuitions?.tuition_date || null
      };
    });

    console.log("Reporte procesado con", processed.length, "registros");
    return processed;

  } catch (error) {
    console.error("Error general en getAssistancesWithDetails:", error);
    throw error;
  }
}
//Este servicio retonrna la asistencia por medio de fecha 
export async function getAssistancesWithDetailsByDate(date) {
  console.log("Iniciando getAssistancesWithDetailsByDate (DETALLADO)...");

  try {
    if (!date) {
      throw new Error("Debe proporcionar una fecha válida.");
    }

  
    const formattedDate = new Date(date).toISOString().split("T")[0];

    const { data, error } = await supabase
      .from("assistances")
      .select(`
        assistancesID,
        status,
        date,
        tuitions (
          tuitionID,
          tuition_date,
          student_tuitions (
            students_table (
              first_name,
              middle_name,
              first_lastname,
              second_lastname
            ),
            school_grades (
              grade,
              level
            )
          )
        ),
        grade_classes (
          class_name
        )
      `)
      .eq("date", formattedDate); 

    if (error) {
      console.error("Error al obtener asistencias:", error);
      throw error;
    }

    const processed = (data || []).map((item) => {
      const studentTuition = item.tuitions?.student_tuitions?.[0];
      const student = studentTuition?.students_table;
      const schoolGrade = studentTuition?.school_grades;

      const cleanClassName = item.grade_classes?.class_name
        ? item.grade_classes.class_name.replace(/[\r\n\\/]+/g, ", ").trim()
        : "No asignada";

      const studentName = student
        ? `${student.first_name || ""} ${student.middle_name || ""} ${student.first_lastname || ""} ${student.second_lastname || ""}`.trim()
        : "No registrado";

      return {
        assistanceID: item.assistancesID,
        status: item.status ? "Presente" : "Ausente",
        date: item.date,
        studentName,
        className: cleanClassName,
        grade: schoolGrade?.grade || "N/A",
        level: schoolGrade?.level || "N/A",
        tuitionDate: item.tuitions?.tuition_date || null,
      };
    });

    console.log(`Reporte procesado con ${processed.length} registros para la fecha ${formattedDate}`);
    return processed;

  } catch (error) {
    console.error("Error general en getAssistancesWithDetailsByDate:", error);
    throw error;
  }
}

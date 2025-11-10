// services/assistancesService.js
import supabase from '../config/db.js'

const TABLE = 'assistances'
const PK = 'assistancesid'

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
      .from("assistances")
      .select(`
        assistanceid,
        status,
        assistance_date,
        student_tuitions (
          tuitionid,
          tuition_date,
          students (
            first_name,
            middle_name,
            last_name,
            second_last_name
          ),
          school_levels (
            grade,
            level
          )
        ),
        level_classes (
          class_name
        )
      `);

    if (error) {
      console.error("Error al obtener asistencias:", error);
      throw error;
    }

    // Procesar datos
    const processed = (data || []).map(item => {
      const student = item.student_tuitions?.students;
      const schoolLevel = item.student_tuitions?.school_levels;
      const classInfo = item.level_classes;

      // Construir nombre completo
      const fullName = [
        student?.first_name,
        student?.middle_name,
        student?.last_name,
        student?.second_last_name
      ]
        .filter(Boolean)
        .map(n => n.trim())
        .join(" ");

      return {
        assistanceid: item.assistancesid,
        status: item.status ? "Presente" : "Ausente",
        date: item.assistance_date,
        studentName: fullName || "No registrado",
        className: classInfo?.class_name?.trim() || "No asignada",
        grade: schoolLevel?.grade || "N/A",
        level: schoolLevel?.level || "N/A",
        tuitionDate: item.student_tuitions?.tuition_date || null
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

    // Convertir la fecha al formato YYYY-MM-DD
    const formattedDate = new Date(date).toISOString().split("T")[0];

    // Consulta principal
    const { data, error } = await supabase
      .from("assistances")
      .select(`
        assistanceid,
        status,
        assistance_date,
        student_tuitions (
          tuitionid,
          tuition_date,
          students (
            first_name,
            middle_name,
            last_name,
            second_last_name
          ),
          school_levels (
            grade,
            level
          )
        ),
        level_classes (
          class_name
        )
      `)
      .eq("assistance_date", formattedDate); 

    if (error) {
      console.error("Error al obtener asistencias:", error);
      throw error;
    }

    // Procesar resultados
    const processed = (data || []).map(item => {
      const student = item.student_tuitions?.students;
      const schoolLevel = item.student_tuitions?.school_levels;
      const classInfo = item.level_classes;

      // Construir nombre completo
      const fullName = [
        student?.first_name,
        student?.middle_name,
        student?.last_name,
        student?.second_last_name
      ]
        .filter(Boolean)
        .map(n => n.trim())
        .join(" ");

      return {
        assistanceID: item.assistancesid,
        status: item.status ? "Presente" : "Ausente",
        date: item.assistance_date,
        studentName: fullName || "No registrado",
        className: classInfo?.class_name?.trim() || "No asignada",
        grade: schoolLevel?.grade || "N/A",
        level: schoolLevel?.level || "N/A",
        tuitionDate: item.student_tuitions?.tuition_date || null
      };
    });

    console.log(
      `Reporte procesado con ${processed.length} registros para la fecha ${formattedDate}`
    );
    return processed;
  } catch (error) {
    console.error("Error general en getAssistancesWithDetailsByDate:", error);
    throw error;
  }
}
// asistencias por studentid
export async function getAssistancesWithDetailsByStudent(studentID) {
  console.log("Iniciando getAssistancesWithDetailsByStudent...");
  try {
    const { data, error } = await supabase
      .from("assistances")
      .select(`
        assistanceid,
        status,
        assistance_date,
        student_tuitionid,
        student_tuitions (
          tuitionid,
          tuition_date,
          studentid,
          students (
            first_name,
            middle_name,
            last_name,
            second_last_name
          ),
          school_levels (
            grade,
            level
          )
        ),
        level_classes (
          class_name
        )
      `)
      .order("assistance_date", { ascending: false });

    if (error) {
      console.error("Error al obtener asistencias:", error);
      throw error;
    }

  
    const filtered = (data || []).filter(
      (item) => item.student_tuitions?.studentid === Number(studentID)
    );

   
    const processed = filtered.map(item => {
      const student = item.student_tuitions?.students;
      const schoolLevel = item.student_tuitions?.school_levels;
      const classInfo = item.level_classes;

      const fullName = [
        student?.first_name,
        student?.middle_name,
        student?.last_name,
        student?.second_last_name
      ]
        .filter(Boolean)
        .map(n => n.trim())
        .join(" ");

      return {
        assistanceid: item.assistanceid,
        status: item.status ? "Presente" : "Ausente",
        date: item.assistance_date,
        studentName: fullName || "No registrado",
        className: classInfo?.class_name?.trim() || "No asignada",
        grade: schoolLevel?.grade || "N/A",
        level: schoolLevel?.level || "N/A",
        tuitionDate: item.student_tuitions?.tuition_date || null
      };
    });

    console.log("Reporte filtrado con", processed.length, "registros del estudiante", studentID);
    return processed;

  } catch (error) {
    console.error("Error general en getAssistancesWithDetailsByStudent:", error);
    throw error;
  }
}
//asistencias por nombre de la clase 
export async function getAssistancesWithDetailsByClassName(className) {
  console.log("Iniciando getAssistancesWithDetailsByClassName...");

  try {
    const { data, error } = await supabase
      .from("assistances")
      .select(`
        assistanceid,
        status,
        assistance_date,
        student_tuitionid,
        student_tuitions (
          tuitionid,
          tuition_date,
          studentid,
          students (
            first_name,
            middle_name,
            last_name,
            second_last_name
          ),
          school_levels (
            grade,
            level
          )
        ),
        level_classes (
          class_name
        )
      `)
      .order("assistance_date", { ascending: false });

    if (error) {
      console.error("Error al obtener asistencias:", error);
      throw error;
    }

    
    const filtered = (data || []).filter(
      (item) =>
        item.level_classes?.class_name?.toLowerCase().trim() ===
        className.toLowerCase().trim()
    );

    const processed = filtered.map((item) => {
      const student = item.student_tuitions?.students;
      const schoolLevel = item.student_tuitions?.school_levels;
      const classInfo = item.level_classes;

      const fullName = [
        student?.first_name,
        student?.middle_name,
        student?.last_name,
        student?.second_last_name,
      ]
        .filter(Boolean)
        .map((n) => n.trim())
        .join(" ");

      return {
        assistanceid: item.assistanceid,
        status: item.status ? "Presente" : "Ausente",
        date: item.assistance_date,
        studentName: fullName || "No registrado",
        className: classInfo?.class_name?.trim() || "No asignada",
        grade: schoolLevel?.grade || "N/A",
        level: schoolLevel?.level || "N/A",
        tuitionDate: item.student_tuitions?.tuition_date || null,
      };
    });

    console.log(
      "Reporte filtrado con",
      processed.length,
      "registros de la clase",
      className
    );
    return processed;
  } catch (error) {
    console.error("Error general en getAssistancesWithDetailsByClassName:", error);
    throw error;
  }
}
// este nuevo servicio lo que hace es obtener las asistencias y su informacion por medio de studentid y class_name
export async function getAssistancesWithDetailsByStudentAndClass(studentID, className) {
  console.log("Iniciando getAssistancesWithDetailsByStudentAndClass...");

  try {
    const { data, error } = await supabase
      .from("assistances")
      .select(`
        assistanceid,
        status,
        assistance_date,
        student_tuitionid,
        student_tuitions (
          tuitionid,
          tuition_date,
          studentid,
          students (
            first_name,
            middle_name,
            last_name,
            second_last_name
          ),
          school_levels (
            grade,
            level
          )
        ),
        level_classes (
          class_name
        )
      `)
      .order("assistance_date", { ascending: false });

    if (error) {
      console.error("Error al obtener asistencias:", error);
      throw error;
    }

    
    const filtered = (data || []).filter(
      (item) =>
        item.student_tuitions?.studentid === Number(studentID) &&
        item.level_classes?.class_name?.toLowerCase().trim() ===
          className.toLowerCase().trim()
    );

    
    const processed = filtered.map((item) => {
      const student = item.student_tuitions?.students;
      const schoolLevel = item.student_tuitions?.school_levels;
      const classInfo = item.level_classes;

      const fullName = [
        student?.first_name,
        student?.middle_name,
        student?.last_name,
        student?.second_last_name,
      ]
        .filter(Boolean)
        .map((n) => n.trim())
        .join(" ");

      return {
        assistanceid: item.assistanceid,
        status: item.status ? "Presente" : "Ausente",
        date: item.assistance_date,
        studentName: fullName || "No registrado",
        className: classInfo?.class_name?.trim() || "No asignada",
        grade: schoolLevel?.grade || "N/A",
        level: schoolLevel?.level || "N/A",
        tuitionDate: item.student_tuitions?.tuition_date || null,
      };
    });

    console.log(
      `Reporte filtrado con ${processed.length} registros del estudiante ${studentID} en la clase ${className}`
    );
    return processed;
  } catch (error) {
    console.error("Error general en getAssistancesWithDetailsByStudentAndClass:", error);
    throw error;
  }
}


//asistencias por clase
export async function getAssistancesByClassForCurrentYear(className) {
  console.log("Iniciando getAssistancesByClassForCurrentYear...");

  try {
    const currentYear = new Date().getFullYear();
    const today = new Date().toISOString().split("T")[0];

    // 1️⃣ Obtener todos los estudiantes matriculados este año en la clase específica
    const { data: tuitions, error: tuitionsError } = await supabase
      .from("student_tuitions")
      .select(`
        student_tuitionid,
        tuition_date,
        studentid,
        students (
          first_name,
          middle_name,
          last_name,
          second_last_name
        ),
        school_levels (
          grade,
          level,
          level_classes (
            class_name
          )
        )
      `)
      .eq("school_levels.level_classes.class_name", className);

    if (tuitionsError) throw tuitionsError;

    // Filtrar solo matrículas del año actual
    const currentYearTuitions = (tuitions || []).filter((item) => {
      const year = new Date(item.tuition_date).getFullYear();
      return year === currentYear;
    });

    const studentIds = currentYearTuitions.map((t) => t.studentid);

    if (studentIds.length === 0) {
      console.warn("No hay estudiantes matriculados este año en esta clase.");
      return [];
    }

    // 2️⃣ Obtener asistencias de esos estudiantes, de la clase y año actual
    const { data: assistances, error: assistancesError } = await supabase
      .from("assistances")
      .select(`
        assistanceid,
        status,
        assistance_date,
        student_tuitions (
          studentid,
          tuition_date
        ),
        level_classes (
          class_name
        )
      `)
      .eq("level_classes.class_name", className);

    if (assistancesError) throw assistancesError;

    // Filtrar solo asistencias del año actual
    const currentYearAssistances = (assistances || []).filter((a) => {
      const year = new Date(a.student_tuitions?.tuition_date).getFullYear();
      return year === currentYear;
    });

    // 3️⃣ Combinar datos
    const result = currentYearTuitions.map((t) => {
      const student = t.students;
      const level = t.school_levels;
      const assistanceToday = currentYearAssistances.find(
        (a) =>
          a.student_tuitions?.studentid === t.studentid &&
          a.assistance_date === today
      );

      const fullName = [
        student?.first_name,
        student?.middle_name,
        student?.last_name,
        student?.second_last_name,
      ]
        .filter(Boolean)
        .join(" ");

      return {
        studentid: t.studentid,
        fullName: fullName || "No registrado",
        grade: level?.grade || "N/A",
        level: level?.level || "N/A",
        className: className,
        tuitionDate: t.tuition_date,
        assistanceDate: assistanceToday?.assistance_date || today,
        status: assistanceToday
          ? assistanceToday.status
            ? "Presente"
            : "Ausente"
          : "Sin registrar hoy",
      };
    });

    console.log(
      `Clase "${className}" — ${result.length} estudiantes matriculados este año (${currentYear}).`
    );
    return result;
  } catch (error) {
    console.error(
      "Error general en getAssistancesByClassForCurrentYear:",
      error
    );
    throw error;
  }
}





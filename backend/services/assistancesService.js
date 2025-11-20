// services/assistancesService.js
import supabase from '../config/db.js'

const TABLE = 'assistances'
const PK = 'assistanceid'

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
        assistanceID: item.assistanceid,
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
    console.log(
      "Reporte filtrado con",
      processed.length,
      "registros del estudiante",
      studentID
    );
    return processed;
  } catch (error) {
    console.error("Error general en getAssistancesWithDetailsByStudent:", error);
    throw error;
  }
}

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

    // Filtrar por class_name (insensible a mayúsculas/minúsculas y espacios)
    const filtered = (data || []).filter(
      (item) =>
        item.level_classes?.class_name?.toLowerCase().trim() ===
        className.toLowerCase().trim()
    );

    // Procesar datos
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
// services/assistancesService.js
export async function getAssistancesByLevelClassIdForCurrentYear(levelClassId, schoolLevelId, selectedDate = null) {
  try {
    const currentYear = new Date().getFullYear();
    const startOfYear = `${currentYear}-01-01`;
    const endOfYear = `${currentYear + 1}-01-01`;

    // 📅 Fecha para filtrar asistencias
    const filterDate = selectedDate 
      ? new Date(selectedDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0];

    // 1️⃣ Obtener matrículas filtradas por año, clase y NIVEL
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
          school_levelid,
          grade,
          level,
          level_classes (
            level_classesid,
            class_name
          )
        )
      `)
      .eq("school_levelid", schoolLevelId)       // 🔹 Nuevo filtro por nivel
      .eq("school_levels.level_classes.level_classesid", levelClassId)
      .gte("tuition_date", startOfYear)
      .lt("tuition_date", endOfYear)
      .order("tuition_date", { ascending: false });

    if (tuitionsError) throw tuitionsError;

    if (!tuitions || tuitions.length === 0) {
      console.warn("No hay matrículas en esta clase y nivel para el año actual.");
      return [];
    }

    // 2️⃣ Seleccionar solo la última matrícula por estudiante
    const latestTuitionsMap = new Map();
    for (const t of tuitions) {
      if (!latestTuitionsMap.has(t.studentid)) {
        latestTuitionsMap.set(t.studentid, t);
      }
    }

    const latestTuitions = Array.from(latestTuitionsMap.values());
    const studentIds = latestTuitions.map(t => t.studentid);

    // 3️⃣ Obtener asistencias filtradas por clase, nivel y FECHA (dinámica)
    const { data: assistances, error: assistancesError } = await supabase
      .from("assistances")
      .select(`
        assistanceid,
        status,
        assistance_date,
        student_tuitions (
          studentid,
          tuition_date,
          school_levelid
        ),
        level_classes (
          level_classesid,
          class_name
        )
      `)
      .eq("level_classes.level_classesid", levelClassId)
      .eq("student_tuitions.school_levelid", schoolLevelId)   // 🔹 Filtro adicional
      .eq("assistance_date", filterDate);                    // 🔹 Fecha dinámica

    if (assistancesError) throw assistancesError;

    // 4️⃣ Combinar datos
    const result = latestTuitions.map(t => {
      const student = t.students;
      const level = t.school_levels;
      const classInfo = level?.level_classes;

      const studentAssistance = (assistances || []).find(
        a => a.student_tuitions?.studentid === t.studentid
      );

      const fullName = [
        student?.first_name,
        student?.middle_name,
        student?.last_name,
        student?.second_last_name
      ].filter(Boolean).join(" ");

      return {
        studentid: t.studentid,
        student_tuitionid: t.student_tuitionid,
        fullName,
        grade: level?.grade,
        level: level?.level,
        className: classInfo?.class_name,
        tuitionDate: t.tuition_date,
        assistanceid: studentAssistance?.assistanceid || null,
        lastAssistanceDate: studentAssistance?.assistance_date || filterDate,
        status: studentAssistance
          ? studentAssistance.status ? "Presente" : "Ausente"
          : "Sin registrar"
      };
    });

    console.log(`✅ Procesados ${result.length} estudiantes.`);
    return result;

  } catch (error) {
    console.error("Error en getAssistancesByLevelClassIdForCurrentYear:", error);
    throw error;
  }
}

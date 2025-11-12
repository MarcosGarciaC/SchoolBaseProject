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
export async function getAssistancesByLevelClassIdForCurrentYear(levelClassId, startDate = null, endDate = null) {
  console.log(`Buscando asistencias para level_classesID=${levelClassId}...`);

  try {
    // Fecha actual (por defecto si no se pasa rango)
    const today = new Date().toISOString().split("T")[0];

    // 1️⃣ Obtener todas las matrículas de la clase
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
            level_classesid,
            class_name
          )
        )
      `)
      .eq("school_levels.level_classes.level_classesid", levelClassId)
      .order("tuition_date", { ascending: false });

    if (tuitionsError) throw tuitionsError;
    if (!tuitions || tuitions.length === 0) {
      console.warn("No hay matrículas en esta clase.");
      return [];
    }

    // 2️⃣ Filtrar solo la última matrícula por estudiante
    const latestTuitionsMap = new Map();
    for (const t of tuitions) {
      if (!latestTuitionsMap.has(t.studentid)) {
        latestTuitionsMap.set(t.studentid, t);
      }
    }

    const latestTuitions = Array.from(latestTuitionsMap.values());
    const studentIds = latestTuitions.map((t) => t.studentid);

    // 3️⃣ Obtener asistencias filtradas por clase y fecha
    let query = supabase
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
          level_classesid,
          class_name
        )
      `)
      .eq("level_classes.level_classesid", levelClassId);

    // 🗓️ Agregar filtro de fecha (si se pasa)
    if (startDate && endDate) {
      query = query.gte("assistance_date", startDate).lte("assistance_date", endDate);
      console.log(`Filtrando asistencias entre ${startDate} y ${endDate}`);
    } else if (startDate) {
      query = query.eq("assistance_date", startDate);
      console.log(`Filtrando asistencias en la fecha exacta: ${startDate}`);
    }

    const { data: assistances, error: assistancesError } = await query;
    if (assistancesError) throw assistancesError;

    // 4️⃣ Combinar datos
    const result = latestTuitions.map((t) => {
      const student = t.students;
      const level = t.school_levels;
      const classInfo = level?.level_classes;

      const studentAssistances = (assistances || [])
        .filter((a) => a.student_tuitions?.studentid === t.studentid)
        .sort((a, b) => new Date(b.assistance_date) - new Date(a.assistance_date));

      const latestAssistance = studentAssistances[0];

      const fullName = [
        student?.first_name,
        student?.middle_name,
        student?.last_name,
        student?.second_last_name,
      ].filter(Boolean).join(" ");

      return {
        studentid: t.studentid,
        student_tuitionid: t.student_tuitionid,
        assistanceid: latestAssistance?.assistanceid || null,
        fullName: fullName || "No registrado",
        grade: level?.grade || "N/A",
        level: level?.level || "N/A",
        className: classInfo?.class_name || "N/A",
        tuitionDate: t.tuition_date,
        lastAssistanceDate: latestAssistance?.assistance_date || "Sin registros",
        status: latestAssistance
          ? latestAssistance.status
            ? "Presente"
            : "Ausente"
          : "Sin registrar",
      };
    });

    console.log(`✅ Clase ${levelClassId}: ${result.length} estudiantes encontrados (última matrícula).`);
    return result;
  } catch (error) {
    console.error("Error en getAssistancesByLevelClassIdForCurrentYear:", error);
    throw error;
  }
}
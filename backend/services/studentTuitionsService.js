// services/studentTuition.js
import supabase from '../config/db.js'

const TABLE = 'student_tuitions'
const PK = 'student_tuitionid'

export async function getAllStudentTuitions() {
// Versión alternativa: Obtener estudiantes activos en el año actual con más detalles
  try {
    const currentYear = new Date().getFullYear();
    
    // 1️⃣ Obtener directamente las matrículas del año actual con datos de estudiantes
    const { data, error } = await supabase
      .from("student_tuitions")
      .select(`
        student_tuitionid,
        tuition_date,
        scholarship,
        school_levelid,
        discountid,
        tuitionid,
        students(
          studentid,
          first_name,
          middle_name,
          last_name,
          second_last_name,
          gender,
          birth_date,
          home_address,
          illnesses,
          phone_number,
          photo,
          status,
          code_MINED
        ),
        school_levels(
          school_levelid,
          grade,
          level,
          monthly_payment
        ),
        discount(
          discountid,
          type,
          percent
        ),
        tuitions(*)
      `)
      .gte('tuition_date', `${currentYear}-01-01`)
      .lte('tuition_date', `${currentYear}-12-31`)
      .order('tuition_date', { ascending: false });

    if (error) {
      console.error("Error obteniendo matrículas del año actual:", error);
      throw new Error("No se pudieron obtener las matrículas del año actual");
    }

    // 2️⃣ Agrupar por estudiante para evitar duplicados
    const studentsMap = new Map();

    data.forEach(tuition => {
      const student = tuition.students;
      if (!student) return;

      if (!studentsMap.has(student.studentid)) {
        studentsMap.set(student.studentid, {
          ...student,
          current_tuitions: []
        });
      }

      studentsMap.get(student.studentid).current_tuitions.push({
        student_tuitionid: tuition.student_tuitionid,
        tuition_date: tuition.tuition_date,
        scholarship: tuition.scholarship,
        school_level: tuition.school_levels,
        discount: tuition.discount,
        tuitionid: tuition.tuitionid,
        tuition: tuition.tuitions
      });
    });

    // 3️⃣ Convertir a array y ordenar por apellido
    const result = Array.from(studentsMap.values()).sort((a, b) =>
      a.last_name.localeCompare(b.last_name)
    );

    return result;
  } catch (error) {
    console.error("Error en getActiveStudentsCurrentYear:", error);
    throw new Error("No se pudieron obtener los estudiantes activos del año actual");
  }
}

//obtener todos los estudiantes que no tienen deudas segun studenttuitionid
export async function getAllDebtorStudentTuitions() {
  try {
    const currentYear = new Date().getFullYear();

    // 1️⃣ Obtener IDs de matrículas que tienen deuda
    const { data: debtorTuitions, error: debtorError } = await supabase
      .from('debtors')
      .select('student_tuitionid');

    if (debtorError) {
      console.error("Error obteniendo matrículas en deuda:", debtorError);
      throw new Error("No se pudieron obtener los registros de deuda");
    }

    const debtorIds = debtorTuitions.map(d => d.student_tuitionid);

    // 2️⃣ Obtener matrículas del año actual que NO estén en debtors
    const { data, error } = await supabase
      .from("student_tuitions")
      .select(`
        student_tuitionid,
        tuition_date,
        scholarship,
        school_levelid,
        discountid,
        tuitionid,
        students(
          studentid,
          first_name,
          middle_name,
          last_name,
          second_last_name,
          gender,
          birth_date,
          home_address,
          illnesses,
          phone_number,
          photo,
          status,
          code_MINED
        ),
        school_levels(
          school_levelid,
          grade,
          level,
          monthly_payment
        ),
        discount(
          discountid,
          type,
          percent
        ),
        tuitions(*)
      `)
      .gte('tuition_date', `${currentYear}-01-01`)
      .lte('tuition_date', `${currentYear}-12-31`)
      .not('student_tuitionid', 'in', `(${debtorIds.join(',')})`) // <-- aquí usamos array convertido a string
      .order('tuition_date', { ascending: false });

    if (error) {
      console.error("Error obteniendo matrículas del año actual:", error);
      throw new Error("No se pudieron obtener las matrículas del año actual");
    }

    // 3️⃣ Agrupar por estudiante
    const studentsMap = new Map();
    data.forEach(tuition => {
      const student = tuition.students;
      if (!student) return;

      if (!studentsMap.has(student.studentid)) {
        studentsMap.set(student.studentid, {
          ...student,
          current_tuitions: []
        });
      }

      studentsMap.get(student.studentid).current_tuitions.push({
        student_tuitionid: tuition.student_tuitionid,
        tuition_date: tuition.tuition_date,
        scholarship: tuition.scholarship,
        school_level: tuition.school_levels,
        discount: tuition.discount,
        tuitionid: tuition.tuitionid,
        tuition: tuition.tuitions
      });
    });

    // 4️⃣ Convertir a array y ordenar por apellido
    const result = Array.from(studentsMap.values()).sort((a, b) =>
      a.last_name.localeCompare(b.last_name)
    );

    return result;
  } catch (error) {
    console.error("Error en getAllDebtorStudentTuitions:", error);
    throw new Error("No se pudieron obtener los estudiantes activos del año actual sin deuda");
  }
}




export async function getStudentTuitionById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addStudentTuition(studentTuition) {
  const { data, error } = await supabase.from(TABLE).insert([studentTuition])
  if (error) throw error
  return data
}

export async function updateStudentTuition(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteStudentTuition(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}
//este servicio obtiene los estudiantes y las notas 
export async function getStudentsWithGrades() {
  try {
    // 1️⃣ Obtener todas las matrículas con los datos del estudiante, ordenadas por nombre
    const { data: studentTuitions, error: stError } = await supabase
      .from("student_tuitions")
      .select(`
        student_tuitionid,
        studentid,
        students(
          studentid,
          first_name,
          middle_name,
          last_name,
          second_last_name,
          gender,
          phone_number,
          photo
        )
      `)
      .order("studentid", { ascending: true });

    if (stError) {
      console.error("Error obteniendo matrículas:", stError);
      throw new Error("No se pudieron obtener las matrículas de estudiantes");
    }

    // 2️⃣ Obtener las calificaciones con datos de clase, ordenadas por clase o tipo de evaluación
    const { data: gradesData, error: gError } = await supabase
      .from("grades")
      .select(`
        gradeid,
        student_tuitionid,
        evaluation_type,
        grade,
        feedback,
        grade_max,
        level_classes (
          level_classesid,
          class_name,
          class_description
        )
      `)
      .order("student_tuitionid", { ascending: true });

    if (gError) {
      console.error("Error obteniendo calificaciones:", gError);
      throw new Error("No se pudieron obtener las calificaciones");
    }

    // 3️⃣ Mapa de calificaciones por student_tuitionid
    const tuitionGradesMap = new Map();

    gradesData.forEach((gradeRow) => {
      const tuitionId = gradeRow.student_tuitionid;

      if (!tuitionGradesMap.has(tuitionId)) {
        tuitionGradesMap.set(tuitionId, []);
      }

      tuitionGradesMap.get(tuitionId).push({
        gradeid: gradeRow.gradeid,
        evaluation_type: gradeRow.evaluation_type,
        grade: gradeRow.grade,
        feedback: gradeRow.feedback,
        grade_max: gradeRow.grade_max,
        class: {
          level_classesid: gradeRow.level_classes?.level_classesid,
          class_name: gradeRow.level_classes?.class_name,
          class_description: gradeRow.level_classes?.class_description,
        },
      });
    });

    // 4️⃣ Estructurar los estudiantes con sus calificaciones
    const studentsMap = new Map();

    studentTuitions.forEach((row) => {
      const student = row.students;
      const tuitionId = row.student_tuitionid;

      if (student) {
        if (!studentsMap.has(student.studentid)) {
          studentsMap.set(student.studentid, {
            ...student,
            tuitions: [],
          });
        }

        const tuition = {
          student_tuitionid: tuitionId,
          grades: tuitionGradesMap.get(tuitionId) || [],
        };

        studentsMap.get(student.studentid).tuitions.push(tuition);
      }
    });

    // 5️⃣ Convertir a array y ordenar por apellido
    const sortedStudents = Array.from(studentsMap.values()).sort((a, b) =>
      a.last_name.localeCompare(b.last_name)
    );

    // 6️⃣ Ordenar las matrículas dentro de cada estudiante
    sortedStudents.forEach((student) => {
      student.tuitions.sort((a, b) => a.student_tuitionid - b.student_tuitionid);
    });

    return sortedStudents;
  } catch (error) {
    console.error("Error en getStudentsWithGrades:", error);
    throw new Error("No se pudieron obtener los estudiantes con calificaciones");
  }
}




// este servicio lo que hace es traer todos los grados y sus estudiantes que contienen 
export async function getStudentsWithAcademicGrades() {
  try {
    // 1️⃣ Obtener estudiantes con sus matrículas y el nivel escolar correspondiente
    const { data, error } = await supabase
      .from("students")
      .select(`
        studentid,
        first_name,
        middle_name,
        last_name,
        second_last_name,
        gender,
        status,
        student_tuitions(
          student_tuitionid,
          school_levelid,
          school_levels(
            school_levelid,
            grade,
            level
          )
        )
      `);

    if (error) {
      console.error("Error obteniendo datos académicos:", error);
      throw new Error("No se pudieron obtener los datos académicos de los estudiantes");
    }

    // 2️⃣ Mapa para agrupar estudiantes por grado/nivel
    const gradesMap = {};

    data.forEach((student) => {
      const tuitions = student.student_tuitions || [];

      tuitions.forEach((tuition) => {
        const levelInfo = tuition.school_levels;
        if (!levelInfo) return;

        const levelID = levelInfo.school_levelid;

        if (!gradesMap[levelID]) {
          gradesMap[levelID] = {
            school_levelid: levelID,
            grade: levelInfo.grade,
            level: levelInfo.level,
            students: [],
          };
        }

        gradesMap[levelID].students.push({
          studentid: student.studentid,
          first_name: student.first_name,
          middle_name: student.middle_name,
          last_name: student.last_name,
          second_last_name: student.second_last_name,
          gender: student.gender,
          status: student.status,
        });
      });
    });

    // 3️⃣ Convertir a arreglo y ordenar por nivel y grado
    const result = Object.values(gradesMap).sort((a, b) => {
      if (a.level === b.level) return a.grade.localeCompare(b.grade);
      return a.level.localeCompare(b.level);
    });

    return result;
  } catch (error) {
    console.error("Error en getStudentsWithAcademicGrades:", error);
    throw new Error("No se pudieron obtener los estudiantes agrupados por nivel y grado");
  }
}


// esto obtiene todos los estudiantes que tengan algun tipo de descuento
export async function getStudentsWithDiscounts() {
  try {
    // 1️⃣ Obtener estudiantes con sus matrículas y descuentos
    const { data, error } = await supabase
      .from("students")
      .select(`
        studentid,
        first_name,
        middle_name,
        last_name,
        second_last_name,
        gender,
        photo,
        status,
        student_tuitions (
          student_tuitionid,
          discountid,
          discount (
            discountid,
            type,
            percent
          )
        )
      `);

    if (error) {
      console.error("Error obteniendo estudiantes con descuentos:", error);
      throw new Error("No se pudieron obtener los estudiantes con descuentos");
    }

    // 2️⃣ Procesar datos y aplanar descuentos
    const studentsWithDiscounts = data
      .map((student) => {
        const discounts =
          student.student_tuitions?.flatMap((tuition) =>
            tuition.discount ? [tuition.discount] : []
          ) || [];

        return {
          studentid: student.studentid,
          first_name: student.first_name,
          middle_name: student.middle_name,
          last_name: student.last_name,
          second_last_name: student.second_last_name,
          gender: student.gender,
          photo: student.photo,
          status: student.status,
          discounts,
        };
      })
      .filter((student) => student.discounts.length > 0); // Solo estudiantes con descuentos

    return studentsWithDiscounts;
  } catch (error) {
    console.error("Error en getStudentsWithDiscounts:", error);
    throw new Error("No se pudieron obtener los estudiantes con descuentos");
  }
}

export async function getStudentWithDiscountsById(studentid) {
  try {
    // 1️⃣ Obtener un estudiante por ID con sus matrículas y descuentos
    const { data, error } = await supabase
      .from("students")
      .select(`
        studentid,
        first_name,
        middle_name,
        last_name,
        second_last_name,
        gender,
        photo,
        status,
        student_tuitions (
          student_tuitionid,
          discountid,
          discount (
            discountid,
            type,
            percent
          )
        )
      `)
      .eq("studentid", studentid)
      .single(); // 🔹 Solo un registro

    if (error) {
      console.error("Error obteniendo estudiante con descuentos:", error);
      throw new Error("No se pudo obtener el estudiante con descuentos");
    }

    // 2️⃣ Procesar los descuentos del estudiante
    const discounts =
      data.student_tuitions?.flatMap((tuition) =>
        tuition.discount ? [tuition.discount] : []
      ) || [];

    // 3️⃣ Retornar el estudiante con sus descuentos
    return {
      studentid: data.studentid,
      first_name: data.first_name,
      middle_name: data.middle_name,
      last_name: data.last_name,
      second_last_name: data.second_last_name,
      gender: data.gender,
      photo: data.photo,
      status: data.status,
      discounts,
    };
  } catch (error) {
    console.error("Error en getStudentWithDiscountsById:", error);
    throw new Error("No se pudo obtener el estudiante con descuentos");
  }
}


export async function getStudentPaymentsReport() {
  try {
    const { data, error } = await supabase.rpc("get_student_payments_report");

    if (error) {
      console.error("Error ejecutando reporte de pagos:", error);
      throw new Error("No se pudo obtener el reporte de pagos de estudiantes");
    }

    return data;
  } catch (err) {
    console.error("Error en getStudentPaymentsReport:", err);
    throw err;
  }
}

export async function addStudentTuitionByLevel(studentId, level, tuitionDate) {
  // 1. Obtener school_levelid por level
  const { data: schoolLevel } = await supabase
    .from("school_levels")
    .select("school_levelid, level")
    .eq("level", level)
    .maybeSingle();

  if (!schoolLevel) {
    throw new Error("No se encontró un grado (school_level) con ese nivel.");
  }

  // 2. Obtener tuitionid por level
  const { data: tuition } = await supabase
    .from("tuitions")
    .select("tuitionid, level")
    .eq("level", level)
    .maybeSingle();

  if (!tuition) {
    throw new Error("No se encontró un tuition con ese nivel.");
  }

  // 3. Validar que NO esté matriculado el mismo año
  const year = new Date(tuitionDate).getFullYear();

  const { data: existingEnrollment } = await supabase
    .from("student_tuitions")
    .select("*")
    .eq("studentid", studentId)
    .gte("tuition_date", `${year}-01-01`)
    .lte("tuition_date", `${year}-12-31`)
    .maybeSingle();
  if (existingEnrollment) {
    // Si ya existe matrícula para el mismo año, no insertar y devolver mensaje informativo
    return {
      success: false,
      message: "El estudiante ya está matriculado en este año.",
      existingEnrollment
    };
  }

  // 4. Insertar nueva matrícula
  const { error } = await supabase.from("student_tuitions").insert({
    studentid: studentId,
    school_levelid: schoolLevel.school_levelid,
    tuitionid: tuition.tuitionid,
    tuition_date: tuitionDate,
  });

  if (error) throw error;

  return {
    success: true,
    message: "Matrícula creada correctamente.",
  };
}

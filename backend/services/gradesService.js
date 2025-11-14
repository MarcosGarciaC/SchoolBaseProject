// services/grade.js
import supabase from '../config/db.js'

const TABLE = 'grades'
const PK = 'gradeid'

// === EXISTENTES ===

export async function getAllGrades() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getGradeById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addGrade(grade) {
  const { data, error } = await supabase.from(TABLE).insert([grade])
  if (error) throw error
  return data
}

export async function updateGrade(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteGrade(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}

export async function getStudentsWithGradesByAssignment(level_classesid, assignmentid) {
  const currentYear = new Date().getFullYear();
  const startOfYear = `${currentYear}-01-01`;
  const endOfYear = `${currentYear + 1}-01-01`;

  // 1️⃣ Obtener student_tuitions SOLO del año actual
  const { data: studentTuitions, error: studentTuitionsError } = await supabase
    .from('student_tuitions')
    .select(`
      student_tuitionid,
      tuition_date,
      studentid,
      students (
        studentid,
        first_name,
        middle_name,
        last_name,
        second_last_name,
        code_MINED
      )
    `)
    .eq('school_levelid', level_classesid)
    .gte("tuition_date", startOfYear)
    .lt("tuition_date", endOfYear)
    .order("tuition_date", { ascending: false }); // importante para tomar la última matrícula

  if (studentTuitionsError) throw studentTuitionsError;
  if (!studentTuitions || studentTuitions.length === 0) return [];

  // 2️⃣ Tomar SOLO la última matrícula por estudiante
  const latestMap = new Map();
  for (const t of studentTuitions) {
    if (!latestMap.has(t.studentid)) {
      latestMap.set(t.studentid, t);
    }
  }

  const filteredTuitions = Array.from(latestMap.values());

  // IDs de los student_tuitionid válidos para este año
  const validTuitionIds = filteredTuitions.map(t => t.student_tuitionid);

  // 3️⃣ Obtener las notas de esa tarea SOLO para estudiantes del año actual
  const { data: grades, error: gradesError } = await supabase
    .from('grades')
    .select('*')
    .eq('level_classesid', level_classesid)
    .eq('assignmentid', assignmentid)
    .in('student_tuitionid', validTuitionIds);

  if (gradesError) throw gradesError;

  // 4️⃣ Asociar notas a cada estudiante
  const result = filteredTuitions.map((tuition) => {
    const studentGrades = grades.filter(
      (g) => g.student_tuitionid === tuition.student_tuitionid
    );

    return {
      student_tuitionid: tuition.student_tuitionid,
      student: tuition.students,
      tuition_date: tuition.tuition_date,
      grades: studentGrades.length ? studentGrades : [],
    };
  });

  return result;
}

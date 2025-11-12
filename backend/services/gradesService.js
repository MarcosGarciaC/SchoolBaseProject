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
  // Paso 1: obtener los student_tuitions (estudiantes) de esa clase
  const { data: studentTuitions, error: studentTuitionsError } = await supabase
    .from('student_tuitions')
    .select(`
      student_tuitionid,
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
    .eq('school_levelid', level_classesid) // Los student_tuitions están asociados por nivel escolar

  if (studentTuitionsError) throw studentTuitionsError
  if (!studentTuitions || studentTuitions.length === 0) return []

  // Paso 2: obtener las notas de esa clase y esa tarea
  const { data: grades, error: gradesError } = await supabase
    .from('grades')
    .select('*')
    .eq('level_classesid', level_classesid)
    .eq('assignmentid', assignmentid)

  if (gradesError) throw gradesError

  // Paso 3: asociar notas a cada estudiante
  const result = studentTuitions.map((tuition) => {
    const studentGrades = grades.filter(
      (g) => g.student_tuitionid === tuition.student_tuitionid
    )

    return {
      student_tuitionid: tuition.student_tuitionid,
      student: tuition.students,
      grades: studentGrades.length > 0 ? studentGrades : [],
    }
  })

  return result
}

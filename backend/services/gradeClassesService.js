// services/gradeClass.js
import supabase from '../config/db.js'

const TABLE = 'grade_classes'
const PK = 'grade_classesID'
 //Creo y considero que este de aca no se para que sirve, creo que esta malo 
 //bcs the function it performs is already being done by SchoolGradesClassesService 
export async function getAllGradeClasses() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getGradeClassById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addGradeClass(gradeClass) {
  const { data, error } = await supabase.from(TABLE).insert([gradeClass])
  if (error) throw error
  return data
}

export async function updateGradeClass(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteGradeClass(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}


export async function getStudentGradesByLatestTuition(studentId, className = null) {
  if (!studentId) throw new Error('studentId required')
  const studentIdNum = Number(studentId)
  if (Number.isNaN(studentIdNum)) throw new Error('studentId must be a number')
  const classFilter = typeof className === 'string' && className.trim().length ? className.trim() : null

  // 1️⃣ Obtener última matrícula por fecha
  const { data: latestTuition, error: tuitionError } = await supabase
    .from('student_tuitions')
    .select('student_tuitionid, school_levelid, tuition_date')
    .eq('studentid', studentIdNum)
    .order('tuition_date', { ascending: false })
    .limit(1)
    .single()

  if (tuitionError) throw tuitionError
  if (!latestTuition) return { student_tuitionid: null, school_levelid: null, grades: [] }

  const { student_tuitionid, school_levelid } = latestTuition

  // 2️⃣ Si se envió nombre de clase, obtener sus IDs
  let classIds = null
  if (classFilter) {
    const { data: matchingClasses, error: classError } = await supabase
      .from('level_classes')
      .select('level_classesid')
      .ilike('class_name', `%${classFilter}%`)
      .eq('school_levelid', school_levelid)

    if (classError) throw classError
    classIds = matchingClasses?.map(c => c.level_classesid) || []
    if (classIds.length === 0) {
      // No hay clases que coincidan, retorno vacío
      return { studentTuitionId: student_tuitionid, schoolLevelId: school_levelid, grades: [] }
    }
  }

  // 3️⃣ Obtener notas correspondientes a esa matrícula y nivel escolar
  let gradesQuery = supabase
    .from('grades')
    .select(`
      gradeid,
      evaluation_type,
      grade,
      feedback,
      grade_max,
      evaluative_cut,
      level_classes (
        level_classesid,
        class_name,
        class_description,
        school_levelid
      )
    `)
    .eq('student_tuitionid', student_tuitionid)
    .eq('level_classes.school_levelid', school_levelid)

  if (classIds) {
    gradesQuery = gradesQuery.in('level_classesid', classIds)
  }

  const { data: grades, error: gradesError } = await gradesQuery
  if (gradesError) throw gradesError

  const mapped = (grades || []).map(g => ({
    gradeId: g.gradeid,
    evaluationType: g.evaluation_type,
    grade: g.grade,
    gradeMax: g.grade_max,
    evaluativeCut: g.evaluative_cut,
    feedback: g.feedback,
    class: g.level_classes ? {
      id: g.level_classes.level_classesid,
      name: g.level_classes.class_name,
      description: g.level_classes.class_description,
      schoolLevelId: g.level_classes.school_levelid
    } : null
  }))

  return {
    studentTuitionId: student_tuitionid,
    schoolLevelId: school_levelid,
    grades: mapped
  }
}

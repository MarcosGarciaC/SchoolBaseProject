// services/schoolGrade.js
import supabase from '../config/db.js'

const TABLE = 'school_grades'
const PK = 'school_gradeID'
// se necesita update
export async function getAllSchoolGrades() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getSchoolGradeById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addSchoolGrade(schoolGrade) {
  const { data, error } = await supabase.from(TABLE).insert([schoolGrade])
  if (error) throw error
  return data
}

export async function updateSchoolGrade(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteSchoolGrade(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}
//este servicio obtiene primero los grados, aula y las clases y las notas , se necesita actualizar 
export async function getAllGradesInfo() {
  const { data, error } = await supabase
    .from('school_grades')
    .select(`
      school_gradeID,
      grade,
      level,
      school_grades_classes (
        school_grades_classesID,
        grade_classesID,
        grade_classes (
          grade_classesID,
          class_name,
          class_description,
          grades (
            gradeID,
            tuitionID,
            evaluation_type,
            grade,
            feedback
          )
        )
      )
    `)

  if (error) {
    console.error('Error fetching all grade info:', error)
    throw new Error('Could not fetch all grade info')
  }

 
  const cleanData = data.map((schoolGrade) => ({
    ...schoolGrade,
    school_grades_classes: schoolGrade.school_grades_classes?.map((sgc) => ({
      ...sgc,
      grade_classes: {
        ...sgc.grade_classes,
        class_name: cleanText(sgc.grade_classes?.class_name),
        class_description: cleanText(sgc.grade_classes?.class_description),
        grades: sgc.grade_classes?.grades?.map((g) => ({
          ...g,
          evaluation_type: cleanText(g.evaluation_type),
          feedback: cleanText(g.feedback),
        })) || [],
      },
    })) || [],
  }))

  return cleanData
}


function cleanText(text) {
  if (typeof text !== 'string') return text
  return text.replace(/[\n\r]+/g, ', ').trim()
}

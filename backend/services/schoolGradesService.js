// services/schoolGrade.js
import supabase from '../config/db.js'

const TABLE = 'school_grades'
const PK = 'school_gradeID'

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
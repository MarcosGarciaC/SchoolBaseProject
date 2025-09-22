// services/schoolGradesClass.js
import supabase from '../config/db.js'

const TABLE = 'school_grades_classes'
const PK = 'school_grades_classesID'

export async function getAllSchoolGradesClasses() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getSchoolGradesClassById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addSchoolGradesClass(schoolGradesClass) {
  const { data, error } = await supabase.from(TABLE).insert([schoolGradesClass])
  if (error) throw error
  return data
}

export async function updateSchoolGradesClass(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteSchoolGradesClass(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}
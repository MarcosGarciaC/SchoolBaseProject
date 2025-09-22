// services/gradeClass.js
import supabase from '../config/db.js'

const TABLE = 'grade_classes'
const PK = 'grade_classesID'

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
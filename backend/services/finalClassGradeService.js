// services/finalClassGrade.js
import supabase from '../config/db.js'

const TABLE = 'final_class_grade'
const PK = 'final_class_gradeID'
//BORRAR EL ARCHIVO DE FINAL CLASS GRADE
export async function getAllFinalClassGrades() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getFinalClassGradeById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addFinalClassGrade(finalClassGrade) {
  const { data, error } = await supabase.from(TABLE).insert([finalClassGrade])
  if (error) throw error
  return data
}

export async function updateFinalClassGrade(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteFinalClassGrade(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}
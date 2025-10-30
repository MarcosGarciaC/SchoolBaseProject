// services/grade.js
import supabase from '../config/db.js'

const TABLE = 'grades'
const PK = 'gradeid'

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
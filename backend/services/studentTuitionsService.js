// services/studentTuition.js
import supabase from '../config/db.js'

const TABLE = 'student_tuitions'
const PK = 'student_tuitionID'

export async function getAllStudentTuitions() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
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
import supabase from '../config/db.js'

const TABLE = 'students_tutors'
const PK = 'student_tutorID'

export async function getAllStudentsTutors() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getStudentTutorById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addStudentTutor(record) {
  const { data, error } = await supabase.from(TABLE).insert([record])
  if (error) throw error
  return data
}

export async function updateStudentTutor(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteStudentTutor(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}

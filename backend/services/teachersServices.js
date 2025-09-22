import supabase from '../config/db.js'

const TABLE = 'teacher_table'
const PK = 'teacherID'

export async function getAllTeachers() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getTeacherById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addTeacher(teacher) {
  const { data, error } = await supabase.from(TABLE).insert([teacher])
  if (error) throw error
  return data
}

export async function updateTeacher(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteTeacher(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}

import supabase from '../config/db.js'

const TABLE = 'teacher_classes'
const PK = 'teacher_classesID'

export async function getAllTeacherClasses() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getTeacherClassById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addTeacherClass(record) {
  const { data, error } = await supabase.from(TABLE).insert([record])
  if (error) throw error
  return data
}

export async function updateTeacherClass(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteTeacherClass(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}

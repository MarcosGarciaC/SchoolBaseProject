import supabase from '../config/db.js'

const TABLE = 'tutors_table'
const PK = 'tutorID'

export async function getAllTutors() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getTutorById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addTutor(tutor) {
  const { data, error } = await supabase.from(TABLE).insert([tutor])
  if (error) throw error
  return data
}

export async function updateTutor(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteTutor(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}

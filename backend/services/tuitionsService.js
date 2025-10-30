// services/tuition.js
import supabase from '../config/db.js'

const TABLE = 'tuitions'
const PK = 'tuitionid'

export async function getAllTuitions() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getTuitionById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addTuition(tuition) {
  const { data, error } = await supabase.from(TABLE).insert([tuition])
  if (error) throw error
  return data
}

export async function updateTuition(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteTuition(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}
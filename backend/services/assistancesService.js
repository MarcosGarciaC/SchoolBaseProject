// services/assistance.js
import supabase from '../config/db.js'

const TABLE = 'assistances'
const PK = 'assistanceID'

export async function getAllAssistances() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getAssistanceById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addAssistance(assistance) {
  const { data, error } = await supabase.from(TABLE).insert([assistance])
  if (error) throw error
  return data
}

export async function updateAssistance(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteAssistance(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}
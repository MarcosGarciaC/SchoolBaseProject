// services/academicData.js
import supabase from '../config/db.js'

const TABLE = 'academic_data'
const PK = 'academic_dataid'

export async function getAllAcademicData() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getAcademicDataById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addAcademicData(academicData) {
  const { data, error } = await supabase.from(TABLE).insert([academicData])
  if (error) throw error
  return data
}

export async function updateAcademicData(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteAcademicData(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}
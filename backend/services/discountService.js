// services/discount.js
import supabase from '../config/db.js'

const TABLE = 'discount'
const PK = 'discount_ID'

export async function getAllDiscounts() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getDiscountById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addDiscount(discount) {
  const { data, error } = await supabase.from(TABLE).insert([discount])
  if (error) throw error
  return data
}

export async function updateDiscount(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteDiscount(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}
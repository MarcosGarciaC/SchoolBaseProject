import supabase from '../config/db.js'

const TABLE = 'acta'
const PK = 'actaid'

export async function getAllActas() {
  const { data, error } = await supabase.from(TABLE).select('*');
  if (error) throw error;
  return data;
}

// Obtener una acta por ID
export async function getActaById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

// Crear una nueva acta
export async function createActa(newActa) {
  const { data, error } = await supabase.from(TABLE).insert([newActa]).select();
  if (error) throw error;
  return data[0];
}

// Actualizar un acta existente
export async function updateActa(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq('id', id).select();
  if (error) throw error;
  return data[0];
}

// Eliminar un acta
export async function deleteActa(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw error;
  return { message: 'Acta eliminada correctamente' };
}
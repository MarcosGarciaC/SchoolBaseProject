import supabase from '../config/db.js'
import { processPassword } from '../services/cryptoService.js';

const TABLE = 'users'
const PK = 'userid'


export async function addUser(userData) {
  try {
    // 1. Transformar contraseña
    const secure = processPassword(userData.password);

    const toInsert = {
      user_name: userData.user_name,
      user_type: userData.user_type,
      password: secure.final_encrypted         
    };

    const { data, error } = await supabase
      .from(TABLE)
      .insert([toInsert])
      .select();

    if (error) throw error;
    return data[0];
  } catch (err) {
    console.error('Error en addUser:', err.message);
    throw err;
  }
}


export async function getAllUsers() {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select('*')
      .order(PK, { ascending: true });

    if (error) throw error;
    return data;
  } catch (err) {
    console.error('Error en getAllUsers:', err.message);
    throw err;
  }
}


export async function getUserById(id) {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select('*')
      .eq(PK, id)
      .single();

    if (error) throw error;
    return data;
  } catch (err) {
    console.error('Error en getUserById:', err.message);
    throw err;
  }
} 


export async function updateUser(id, updates) {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .update(updates)
      .eq(PK, id)
      .select();

    if (error) throw error;
    return data[0];
  } catch (err) {
    console.error('Error en updateUser:', err.message);
    throw err;
  }
}


export async function deleteUser(id) {
  try {
    const { error } = await supabase
      .from(TABLE)
      .delete()
      .eq(PK, id);

    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Error en deleteUser:', err.message);
    throw err;
  }
}

export async function getUserByName(user_name) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('user_name', user_name)
    .single();

  if (error) throw error;
  return data;
}
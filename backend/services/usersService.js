import supabase from '../config/db.js'

const TABLE = 'users'
const PK = 'userid'

export async function addUser(userData) {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .insert([userData])
      .select();

    if (error) throw error;
    return data[0]; // retorna el usuario insertado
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

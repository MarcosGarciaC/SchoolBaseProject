import supabase from '../config/db.js'

// Obtener tuitions por level
export async function GetAllByLevel(level) {
  try {
    const { data, error } = await supabase
      .from("tuitions")
      .select("*")
      .eq("level", level);

    if (error) throw error;

    return data;
  } catch (error) {
    console.error("Error en GetAllByLevel:", error);
    throw error;
  }
}

// Actualizar todas las tuitions por level
export async function UpdateAllByLevel(level, updateData) {
  try {
    const { data, error } = await supabase
      .from("tuitions")
      .update(updateData)
      .eq("level", level);

    if (error) throw error;

    return data;
  } catch (error) {
    console.error("Error en UpdateAllByLevel:", error);
    throw error;
  }
}

// Obtener descuentos por tipo
export async function GetAllDiscountByType(type) {
  try {
    const { data, error } = await supabase
      .from("discount")
      .select("*")
      .eq("type", type);

    if (error) throw error;

    return data;
  } catch (err) {
    console.error("Error obteniendo discount por type:", err);
    throw err;
  }
}

// Actualizar el porcentaje de descuento por tipo
export async function UpdateDiscountByType(type, percent) {
  try {
    const { data, error } = await supabase
      .from("discount")
      .update({ percent })
      .eq("type", type)
      .select();

    if (error) throw error;

    return data;
  } catch (err) {
    console.error("Error actualizando discount por type:", err);
    throw err;
  }
}
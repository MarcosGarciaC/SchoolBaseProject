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
//obtener level
export async function getAllLevels() {
  try {
    const { data, error } = await supabase
      .from("school_levels")
      .select("level")
      

    if (error) throw error;

    return data; 
  } catch (err) {
    console.error("Error obteniendo levels:", err);
    return [];
  }
}
// obtener grade by level
export async function getGradesByLevel(level) {
  try {
    const { data, error } = await supabase
      .from("school_levels")
      .select("grade")
      .eq("level", level)
      .order("grade", { ascending: true });

    if (error) throw error;

    return data; 
  } catch (err) {
    console.error("Error obteniendo grades por level:", err);
    return [];
  }
}
//obtener mensualidad by level and grade 
export async function getMonthlyPayment(level, grade) {
  try {
    const { data, error } = await supabase
      .from("school_levels")
      .select("monthly_payment")
      .eq("level", level)
      .eq("grade", grade)
      .maybeSingle(); // devuelve un solo objeto

    if (error) throw error;

    return data; // { monthly_payment: 180 }
  } catch (err) {
    console.error("Error obteniendo monthly_payment:", err);
    return null;
  }
}
//actualizar la mensualidad por level and grade 
export async function updateMonthlyPayment(level, grade, newPayment) {
  try {
    const { data, error } = await supabase
      .from("school_levels")
      .update({ monthly_payment: newPayment })
      .eq("level", level)
      .eq("grade", grade)
      .select("level, grade, monthly_payment"); 

    if (error) throw error;

    return data; 
  } catch (err) {
    console.error("Error actualizando monthly_payment:", err);
    return null;
  }
}



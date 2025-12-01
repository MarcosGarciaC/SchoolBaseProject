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
      .select("level");

    if (error) throw error;

    // Filtrar niveles únicos
    const uniqueLevels = [...new Set(data.map(item => item.level))];

    return uniqueLevels; 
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

    return data; 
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
//obtener el maestro guia
export async function getTeacherByLevelAndGrade(level, grade) {
  try {
    const { data, error } = await supabase
      .from("school_levels")
      .select(`
        teacherid,
        level,
        grade,
        teachers (
          teacherid,
          first_name,
          last_name
        )
      `)
      .eq("level", level)
      .eq("grade", grade)
      .maybeSingle();

    if (error) throw error;

    return {
      teacherid: data.teacherid,
      level: data.level,
      grade: data.grade,
      first_name: data.teachers?.first_name || null,
      last_name: data.teachers?.last_name || null,
    };

  } catch (err) {
    console.error("Error obteniendo teacher info:", err);
    return null;
  }
}

//actualizar al maestro guia
export async function updateTeacherByLevelAndGrade(level, grade, newTeacherId) {
  try {
    //  Verificar si ese teacherid ya está asignado en otro grade
    const { data: existing, error: verifyError } = await supabase
      .from("school_levels")
      .select("teacherid, level, grade")
      .eq("teacherid", newTeacherId);

    if (verifyError) throw verifyError;

    if (existing && existing.length > 0) {
      return {
        error: true,
        message: `El profesor ya está asignado al grado ${existing[0].grade} de ${existing[0].level}.`
      };
    }

    //  Hacer el update
    const { data, error } = await supabase
      .from("school_levels")
      .update({ teacherid: newTeacherId })
      .eq("level", level)
      .eq("grade", grade)
      .select(`
        level,
        grade,
        teacherid,
        teachers (
          first_name,
          last_name
        )
      `);

    if (error) throw error;

    return { error: false, data };

  } catch (err) {
    console.error("Error actualizando teacherid:", err);
    return { error: true, message: "Error actualizando teacher." };
  }
}
///solo profesores activos 
export const getActiveTeachersService = async () => {
  try {
    const { data, error } = await supabase
      .from('teachers')
      .select('teacherid, first_name, last_name')
      .eq('status', true); // solo activos

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error en service getActiveTeachers:", error);
    throw error;
  }
};



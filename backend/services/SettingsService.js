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

//obtener maestros y sus clases
export async function getAllTeacherAndClasses() {
  try {
    const { data, error } = await supabase
      .from("teacher_classes")
      .select(`
        teacherid,
        teachers (
          teacherid,
          first_name,
          last_name
        ),
        level_classesid,
        level_classes (
          level_classesid,
          class_name,
          school_levels (
            level,
            grade
          )
        )
      `);

    if (error) throw error;

    const result = data.map(item => ({
      teacherid: item.teachers.teacherid,
      first_name: item.teachers.first_name,
      last_name: item.teachers.last_name,

      level_classesid: item.level_classes.level_classesid,
      class_name: item.level_classes.class_name,

      level: item.level_classes.school_levels.level,
      grade: item.level_classes.school_levels.grade
    }));

    return result;
  } catch (err) {
    console.error("Error obteniendo teacher classes:", err);
    return [];
  }
}

//metodo le permite a un maestro dar mas de una clase
export async function updateTeacherClass(teacherid, level_classesid) {
  try {
    // 1️⃣ Verificar si la clase ya tiene maestro asignado
    const { data: existing, error: verifyError } = await supabase
      .from("teacher_classes")
      .select("teacher_classesid, teacherid")
      .eq("level_classesid", level_classesid)
      .maybeSingle();

    if (verifyError) throw verifyError;

    // Si existe una fila → ya está asignada
    if (existing) {
      return {
        error: true,
        message: `Esta clase ya está asignada al maestro con ID ${existing.teacherid}.`
      };
    }

    // 2️⃣ Insertar nueva asignación
    const { data, error } = await supabase
      .from("teacher_classes")
      .insert({
        teacherid,
        level_classesid
      })
      .select(`
        teacher_classesid,
        teacherid,
        level_classesid,
        teachers (first_name, last_name),
        level_classes (class_name)
      `)
      .single();

    if (error) throw error;

    return { error: false, data };

  } catch (err) {
    console.error("Error asignando clase al maestro:", err);
    return { error: true, message: "Error asignando clase al maestro." };
  }
}

//metodo para cambiar entre clases 
export async function exchangeTeacherClasses(teacherA, classX, teacherB, classY) {
  try {
    // 1️⃣ Verificar que classX está asignada a teacherA
    const { data: classA, error: errorA } = await supabase
      .from("teacher_classes")
      .select("teacher_classesid, teacherid, level_classesid")
      .eq("teacherid", teacherA)
      .eq("level_classesid", classX)
      .maybeSingle();

    if (errorA) throw errorA;

    if (!classA) {
      return { error: true, message: "La clase X no está asignada al maestro A." };
    }

    // 2️⃣ Verificar que classY está asignada a teacherB
    const { data: classB, error: errorB } = await supabase
      .from("teacher_classes")
      .select("teacher_classesid, teacherid, level_classesid")
      .eq("teacherid", teacherB)
      .eq("level_classesid", classY)
      .maybeSingle();

    if (errorB) throw errorB;

    if (!classB) {
      return { error: true, message: "La clase Y no está asignada al maestro B." };
    }

    // 3️⃣ Hacer el intercambio
    const { error: updateA } = await supabase
      .from("teacher_classes")
      .update({ teacherid: teacherB })
      .eq("teacher_classesid", classA.teacher_classesid);

    if (updateA) throw updateA;

    const { error: updateB } = await supabase
      .from("teacher_classes")
      .update({ teacherid: teacherA })
      .eq("teacher_classesid", classB.teacher_classesid);

    if (updateB) throw updateB;

    return {
      error: false,
      message: "Intercambio realizado correctamente.",
      data: {
        oldA: classA,
        oldB: classB,
      },
    };

  } catch (err) {
    console.error("Error realizando intercambio:", err);
    return { error: true, message: "Hubo un error realizando el intercambio." };
  }
}
//classes free
export async function fetchFreeClasses() {
  try {
    const { data, error } = await supabase
      .from("level_classes")
      .select(`
        level_classesid,
        class_name,
        school_levels:school_levels!inner(level, school_levelid),
        teacher_classes:teacher_classes(level_classesid)
      `);

    if (error) throw error;

    // Filtrar las clases sin maestro (teacher_classes vacío)
    const freeClasses = data.filter(item => !item.teacher_classes || item.teacher_classes.length === 0);

    return { success: true, data: freeClasses };
  } catch (error) {
    console.error("Error fetching free classes:", error);
    return { success: false, error };
  }
}

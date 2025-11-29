// services/schoolGrade.js
import supabase from '../config/db.js'

const TABLE = 'school_levels'
const PK = 'school_levelid'

//este servicio obtiene school_levels y sus level_classes
export async function getAllSchoolGrades() {
  try {
    const { data, error } = await supabase
      .from('school_levels')
      .select(`
        school_levelid,
        grade,
        level,
        teacherid,
        level_classes (
          level_classesid,
          class_name,
          class_description
        )
      `);

    if (error) {
      console.error('Error fetching all grade info:', error);
      throw new Error('Could not fetch all grade info');
    }

    // Limpiar datos mínimos (opcional)
    const cleanData = (data || []).map((level) => ({
      school_levelid: level.school_levelid,
      grade: level.grade,
      level: level.level,
      teacherid: level.teacherid,

      level_classes: (level.level_classes || []).map((cls) => ({
        level_classesid: cls.level_classesid,
        class_name: cleanText(cls.class_name),
        class_description: cleanText(cls.class_description)
      }))
    }));

    return cleanData;

  } catch (error) {
    console.error('Error general en getAllGradesInfo:', error);
    throw error;
  }
}


export async function getSchoolGradeById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addSchoolGrade(schoolGrade) {
  const { data, error } = await supabase.from(TABLE).insert([schoolGrade])
  if (error) throw error
  return data
}

export async function updateSchoolGrade(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteSchoolGrade(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}
//este servicio obtiene primero los grados, aula y las clases y las notas 
export async function getAllGradesInfo() {
  try {
    const { data, error } = await supabase
      .from('school_levels')
      .select(`
        school_levelid,
        grade,
        level,
        teacherid,
        level_classes (
          level_classesid,
          class_name,
          class_description,
          grades (
            gradeid,
            student_tuitionid,
            level_classesid,
            evaluation_type,
            grade,
            feedback,
            grade_max,
            evaluative_cut
          )
        )
      `);

    if (error) {
      console.error('Error fetching all grade info:', error);
      throw new Error('Could not fetch all grade info');
    }

    // Procesar y limpiar los datos
    const cleanData = (data || []).map((level) => ({
      school_levelid: level.school_levelid,
      grade: level.grade,
      level: level.level,
      teacherid: level.teacherid,
      classes: (level.level_classes || []).map((cls) => ({
        level_classesid: cls.level_classesid,
        class_name: cleanText(cls.class_name),
        class_description: cleanText(cls.class_description),
        grades: (cls.grades || []).map((g) => ({
          gradeid: g.gradeid,
          student_tuitionid: g.student_tuitionid,
          level_classesid: g.level_classesid,
          evaluation_type: cleanText(g.evaluation_type),
          grade: g.grade,
          feedback: cleanText(g.feedback),
          grade_max: g.grade_max,
          evaluative_cut: g.evaluative_cut,
        })),
      })),
    }));

    return cleanData;
  } catch (error) {
    console.error('Error general en getAllGradesInfo:', error);
    throw error;
  }
}

// Función para limpiar texto (quita saltos de línea y espacios extra)
function cleanText(text) {
  if (typeof text !== 'string') return text;
  return text.replace(/[\n\r]+/g, ', ').trim();
}

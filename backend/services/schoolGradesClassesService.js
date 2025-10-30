// services/schoolGradesClass.js
import supabase from '../config/db.js'

const TABLE = 'level_classes'
const PK = 'level_classesid'

export async function getAllSchoolGradesClasses() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getSchoolGradesClassById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addSchoolGradesClass(schoolGradesClass) {
  const { data, error } = await supabase.from(TABLE).insert([schoolGradesClass])
  if (error) throw error
  return data
}

export async function updateSchoolGradesClass(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteSchoolGradesClass(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}
//obtener los grados con sus clases, este servicio esta malo no retorna nada se requiere update
export async function getGradesWithClasses() {
  try {
    const { data, error } = await supabase
      .from('level_classes')
      .select(`
        level_classesid,
        class_name,
        class_description,
        school_levels!school_levelid (
          school_levelid,
          grade,
          level,
          monthly_tuition
        )
      `);

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    // Debug
    console.log('Datos crudos de Supabase:', data);

    const gradesMap = new Map();

    data.forEach(item => {
      const level = item.school_levels;
      const gradeKey = level?.school_levelid ?? `no_level_${item.level_classesid}`;

      if (!gradesMap.has(gradeKey)) {
        gradesMap.set(gradeKey, {
          gradeID: level?.school_levelid ?? null,
          grade: level?.grade ?? 'Sin grado',
          level: level?.level ?? 'Sin nivel',
          montlyTuition: level?.monthly_tuition ?? null,
          classes: []
        });
      }

      const cleanName = (item.class_name || '')
        .replace(/[\r\n]+/g, ', ')
        .trim();

      const cleanDesc = (item.class_description || '')
        .replace(/[\r\n]+/g, ', ')
        .trim();

      gradesMap.get(gradeKey).classes.push({
        classID: item.level_classesid,
        className: cleanName,
        classDescription: cleanDesc
      });
    });

    const result = Array.from(gradesMap.values());
    console.log('Resultado final:', result);

    return result;

  } catch (err) {
    console.error('Error en getGradesWithClasses:', err);
    throw new Error(`Error fetching grades with classes: ${err.message}`);
  }
}

//Servicio para obtener las clases y las notas por medio de level classesID es decir id de los grados 
export async function getClassesAndGradesByLevelAndStudent(school_levelid, studentid) {
  try {
    const { data, error } = await supabase
      .from('level_classes')
      .select(`
        level_classesid,
        class_name,
        class_description,
        grades!inner (
          grade,
          evaluation_type,
          feedback,
          student_tuitions!inner (
            studentid,
            school_levelid
          )
        )
      `)
      .eq('grades.student_tuitions.school_levelid', school_levelid)
      .eq('grades.student_tuitions.studentid', studentid);

    if (error) {
      console.error('Error fetching classes and grades:', {
        error,
        school_levelid,
        studentid,
      });
      throw error;
    }

    if (!data || data.length === 0) {
      console.warn('No se encontraron datos en la consulta.', {
        school_levelid,
        studentid,
        query: 'getClassesAndGradesByLevelAndStudent',
      });
      return [];
    }

    const processed = data.flatMap(lc =>
      lc.grades.map(g => ({
        level_classesid: lc.level_classesid,
        class_name: lc.class_name,
        class_description: lc.class_description,
        grade: g.grade,
        evaluation_type: g.evaluation_type,
        feedback: g.feedback,
        studentid: g.student_tuitions.studentid,
        school_levelid: g.student_tuitions.school_levelid,
      }))
    );

    return processed;
  } catch (err) {
    console.error('Error in getClassesAndGradesByLevelAndStudent:', {
      error: err,
      school_levelid,
      studentid,
    });
    throw err;
  }
}





import supabase from '../config/db.js'
//se necesita actualizar 
const TABLE = 'teacher_classes'
const PK = 'teacher_classesid'

export async function getAllTeacherClasses() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getTeacherClassById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addTeacherClass(record) {
  const { data, error } = await supabase.from(TABLE).insert([record])
  if (error) throw error
  return data
}

export async function updateTeacherClass(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteTeacherClass(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}

export async function getAllTeachersWithClasses() {
  try {
    // 1️⃣ Traer todos los profesores con sus clases asignadas
    const { data, error } = await supabase
      .from("teachers")
      .select(`
        teacherid,
        first_name,
        middle_name,
        last_name,
        second_last_name,
        gender,
        email_address,
        phone_number,
        identification_card,
        major,
        teacher_classes (
          teacher_classesid,
          level_classesid,
          level_classes (
            level_classesid,
            class_name,
            class_description
          )
        )
      `)
      .order("teacherid", { ascending: true });

    if (error) {
      console.error("Error obteniendo profesores con clases:", error);
      throw new Error("No se pudieron obtener los profesores con sus clases");
    }

    // 2️⃣ Procesar los datos
    const teachersWithClasses = data
      .filter((teacher) => teacher.teacher_classes?.length > 0)
      .map((teacher) => {
        const classes = (teacher.teacher_classes || [])
          .map((tc) => ({
            classID: tc.level_classes?.level_classesid,
            className:
              tc.level_classes?.class_name?.replace(/[\n\r]+/g, ", ").trim() || "",
            classDescription:
              tc.level_classes?.class_description
                ?.replace(/[\n\r]+/g, ", ")
                .trim() || "",
          }))
          // ✅ Ordenar las clases por nombre alfabéticamente
          .sort((a, b) => a.className.localeCompare(b.className));

        return {
          teacherID: teacher.teacherid,
          first_name: teacher.first_name?.trim() || "",
          middle_name: teacher.middle_name?.trim() || "",
          last_name: teacher.last_name?.trim() || "",
          second_last_name: teacher.second_last_name?.trim() || "",
          gender: teacher.gender,
          email_address: teacher.email_address?.trim() || "",
          phone_number: teacher.phone_number?.trim() || "",
          identification_card: teacher.identification_card?.trim() || "",
          major: teacher.major?.trim() || "",
          classes,
        };
      });

    return teachersWithClasses;
  } catch (error) {
    console.error("Error en getAllTeachersWithClasses:", error);
    throw new Error("No se pudieron obtener los profesores con sus clases");
  }
}



export async function getTeacherWithClassesById(id) {
  try {
    const { data, error } = await supabase
      .from('teachers')
      .select(`
        teacherid,
        first_name,
        middle_name,
        last_name,
        second_last_name,
        gender,
        major,
        identification_card,
        email_address,
        phone_number,
        photo,
        teacher_classes (
          teacher_classesid,
          level_classesid,
          level_classes (
            level_classesid,
            class_name,
            class_description,
            school_levels (
              school_levelid,
              grade,
              level
            )
          )
        )
      `)
      .eq('teacherid', id)
      .single();

    if (error) throw error;

    // Estructuramos el resultado con los datos del aula/grado
    const teacher = {
      teacherID: data.teacherid,
      first_name: data.first_name?.trim() || '',
      middle_name: data.middle_name?.trim() || '',
      last_name: data.last_name?.trim() || '',
      second_last_name: data.second_last_name?.trim() || '',
      gender: data.gender,
      major: data.major,
      ID_card: data.identification_card?.trim() || '',
      email_address: data.email_address?.trim() || '',
      phone_number: data.phone_number?.trim() || '',
      photo: data.photo || null,
      classes: (data.teacher_classes || []).map(tc => {
        const levelClass = tc.level_classes;
        const schoolLevel = levelClass?.school_levels;

        return {
          teacher_classesID: tc.teacher_classesid,
          level_classesID: tc.level_classesid,
          class_name: levelClass?.class_name?.trim() || '',
          class_description: levelClass?.class_description?.trim() || '',
          school_levelID: schoolLevel?.school_levelid || null,
          grade: schoolLevel?.grade?.trim() || '',        // Ej: "7mo Grado"
          level: schoolLevel?.level?.trim() || '',        // Ej: "Secundaria" o "Primaria"
          full_class_name: schoolLevel 
            ? `${schoolLevel.grade} ${levelClass?.class_name || ''}`.trim()
            : levelClass?.class_name || ''
          // Ejemplo de salida: "7mo Grado A"
        };
      })
    };

    return teacher;
  } catch (err) {
    console.error('Error en getTeacherWithClassesById:', err);
    throw new Error('No se pudo obtener el profesor con sus clases o algún dato erróneo');
  }
}


export async function getTeachersWithClassesBySchoolLevel(school_levelid) {
  const { data, error } = await supabase
    .from('teachers')
    .select(`
      teacherid,
      first_name,
      middle_name,
      last_name,
      second_last_name,
      phone_number,
      email_address,
      photo,
      teacher_classes (
        teacher_classesid,
        level_classesid,
        level_classes (
          level_classesid,
          class_name,
          class_description,
          school_levelid
        )
      )
    `)
    .order('teacherid', { ascending: true });

  if (error) throw error;

  // Filtrar solo los maestros cuyas clases pertenecen al school_levelid indicado
  const filteredTeachers = data
    .map(teacher => {
      const filteredClasses = teacher.teacher_classes?.filter(
        tc => tc.level_classes?.school_levelid === school_levelid
      );

      if (!filteredClasses || filteredClasses.length === 0) return null;

      return {
        teacherid: teacher.teacherid,
        first_name: teacher.first_name?.trim() || '',
        middle_name: teacher.middle_name?.trim() || '',
        last_name: teacher.last_name?.trim() || '',
        second_last_name: teacher.second_last_name?.trim() || '',
        email_address: teacher.email_address?.trim() || '',
        phone_number: teacher.phone_number?.trim() || '',
        photo: teacher.photo?.trim() || '',
        classes: filteredClasses.map(fc => ({
          level_classesid: fc.level_classes.level_classesid,
          class_name: fc.level_classes.class_name?.trim() || '',
          class_description: fc.level_classes.class_description?.trim() || ''
        }))
      };
    })
    .filter(Boolean); // elimina los null (profes sin clases del nivel)

  return filteredTeachers;
}

export async function addTeacherWithAssignments(
  teacherData,
  schoolLevelId = null,
  levelClassIds = [],
  userData = null
) {
  try {
    const { data: newTeacherData, error: insertError } = await supabase
      .from('teachers')
      .insert([teacherData])
      .select('*')
      .single();

    if (insertError) {
      console.error('Error insertando maestro:', insertError);
      throw new Error('No se pudo insertar el maestro');
    }

    const teacherId = newTeacherData.teacherid;

    // 👉 CREAR USUARIO SIN HASH PORQUE SE HASHERA EN LA BD
    if (userData) {
      const { user_name, password } = userData;

      if (!user_name || !password) {
        throw new Error('user_name y password son requeridos para crear el usuario');
      }

      const { error: userError } = await supabase
        .from('users')
        .insert([
          {
            user_name: user_name.trim(),
            password: password.trim(), // 🔥 sin hash, tal como lo desea tu trigger/función
            user_type: 'teacher',
            teacherid: teacherId
          }
        ]);

      if (userError) {
        console.error('Error insertando usuario:', userError);
        throw new Error('No se pudo crear el usuario para el maestro');
      }
    }

    // 👉 ASIGNAR MAESTRO AL NIVEL
    if (schoolLevelId) {
      const { error: updateLevelError } = await supabase
        .from('school_levels')
        .update({ teacherid: teacherId })
        .eq('school_levelid', schoolLevelId);

      if (updateLevelError) {
        console.error('Error actualizando school_levels:', updateLevelError);
        throw new Error('No se pudo asignar el maestro al nivel escolar');
      }
    }

    // 👉 ASIGNAR CLASES
    for (const classId of levelClassIds) {
      const { error: assignClassError } = await supabase
        .from('teacher_classes')
        .insert([{ teacherid: teacherId, level_classesid: classId }]);

      if (assignClassError) {
        console.error('Error asignando clase:', assignClassError);
        throw new Error(`No se pudo asignar la clase con ID ${classId}`);
      }
    }

    return await getTeacherWithClassesById(teacherId);
  } catch (error) {
    console.error('Error en addTeacherWithAssignments:', error);
    throw new Error('Falló la adición del maestro con asignaciones');
  }
}

import supabase from '../config/db.js'

const TABLE = 'student_tutors'
const PK = 'student_tutorid'
// se necesita actualizar 
export async function getAllStudentsTutors() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getStudentTutorById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addStudentTutor(record) {
  const { data, error } = await supabase.from(TABLE).insert([record])
  if (error) throw error
  return data
}

export async function updateStudentTutor(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteStudentTutor(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}
//este metodo nos dice los tutores y sus alumnos
export async function getTutorsWithStudents() {
  //  Traemos todas las relaciones desde student_tutors
  const { data: relations, error: relError } = await supabase
    .from("student_tutors")
    .select("tutorid, studentid");

  if (relError) {
    console.error("Error fetching relations:", relError);
    throw new Error("No se pudieron obtener las relaciones tutor-estudiante");
  }

  // Extraemos los IDs únicos
  const tutorIds = [...new Set(relations.map((r) => r.tutorid))];
  const studentIds = [...new Set(relations.map((r) => r.studentid))];

  //  Obtenemos tutores
  const { data: tutors, error: tutorsError } = await supabase
    .from("tutors")
    .select(
      "tutorid, first_name, middle_name, last_name, second_last_name, profession, identification_card, relationship, home_address, email_address, phone_number"
    )
    .in("tutorid", tutorIds);

  if (tutorsError) throw new Error("Error al obtener tutores");

  // Obtenemos estudiantes
  const { data: students, error: studentsError } = await supabase
    .from("students")
    .select(
      "studentid, first_name, middle_name, last_name, second_last_name, gender, home_address, illnesses, phone_number, photo, status, code_MINED"
    )
    .in("studentid", studentIds);

  if (studentsError) throw new Error("Error al obtener estudiantes");

  //  Unimos los datos
  const tutorsMap = new Map();

  tutors.forEach((t) => {
    tutorsMap.set(t.tutorid, { ...t, students: [] });
  });

  relations.forEach((r) => {
    const tutor = tutorsMap.get(r.tutorid);
    const student = students.find((s) => s.studentid === r.studentid);
    if (tutor && student) {
      tutor.students.push({ ...student, relationship: r.relationship });
    }
  });

  return Array.from(tutorsMap.values());
}


//hace lo mismo que el otro solo que requiere tutorID
export async function getStudentsByTutorId(tutorId) {
  try {
    //  Traemos las relaciones del tutor específico
    const { data: relations, error: relError } = await supabase
      .from("student_tutors")
      .select("studentid, tutorid")
      .eq("tutorid", tutorId);

    if (relError) throw new Error("No se pudieron obtener las relaciones");

    if (!relations || relations.length === 0) {
      return { tutor: null, students: [] };
    }

    //  Obtenemos los datos del tutor
    const { data: tutorData, error: tutorError } = await supabase
      .from("tutors")
      .select(
        "tutorid, first_name, middle_name, last_name, second_last_name, profession,relationship, identification_card, home_address, email_address, phone_number"
      )
      .eq("tutorid", tutorId)
      .single();

    if (tutorError || !tutorData) throw new Error("No se encontró el tutor");

    //  Obtenemos los estudiantes vinculados
    const studentIds = relations.map((r) => r.studentid);

    const { data: studentsData, error: studentError } = await supabase
      .from("students")
      .select(
        "studentid, first_name, middle_name, last_name, second_last_name, gender, home_address, illnesses, phone_number, photo, status, code_MINED"
      )
      .in("studentid", studentIds);

    if (studentError) throw new Error("Error al obtener los estudiantes");

    //  Unimos la información
    const students = studentsData.map((s) => {
      const relation = relations.find((r) => r.studentid === s.studentid);
      return {
        ...s,
        relationship: relation?.relationship || "No especificado",
      };
    });

    //  Reordenamos la salida
    const orderedTutor = {
      tutorid: tutorData.tutorid,
      first_name: tutorData.first_name,
      middle_name: tutorData.middle_name,
      last_name: tutorData.last_name,
      second_last_name: tutorData.second_last_name,
      profession: tutorData.profession,
      identification_card: tutorData.identification_card,
      home_address: tutorData.home_address,
      email_address: tutorData.email_address,
      phone_number: tutorData.phone_number,
    };

    return { tutor: orderedTutor, students };
  } catch (error) {
    console.error("Error en getStudentsByTutorId:", error);
    throw new Error("No se pudieron obtener los datos del tutor y sus estudiantes");
  }
}

export async function getTutorsByStudentId(studentid) {
  try {
    const { data, error } = await supabase
      .from('student_tutors')
      .select(`
        student_tutorid,
        studentid,
        tutorid,
        tutors (
          tutorid,
          first_name,
          middle_name,
          last_name,
          second_last_name,
          profession,
          identification_card,
          gender,
          work_place,
          relationship,
          home_address,
          email_address,
          phone_number
        )
      `)
      .eq('studentid', studentid);

    if (error) {
      console.error('Error obteniendo tutores:', error);
      throw new Error('No se pudieron obtener los tutores del estudiante');
    }

    // Transformar los datos para que sea más limpio el retorno
    const tutors = data.map((row) => ({
      student_tutorid: row.student_tutorid,
      tutorid: row.tutors?.tutorid,
      first_name: row.tutors?.first_name,
      middle_name: row.tutors?.middle_name,
      last_name: row.tutors?.last_name,
      second_last_name: row.tutors?.second_last_name,
      profession: row.tutors?.profession,
      identification_card: row.tutors?.identification_card,
      gender: row.tutors?.gender,
      work_place: row.tutors?.work_place,
      relationship: row.tutors?.relationship,
      home_address: row.tutors?.home_address,
      email_address: row.tutors?.email_address,
      phone_number: row.tutors?.phone_number,
    }));

    return tutors;
  } catch (error) {
    console.error('Error en getTutorsByStudentId:', error);
    throw new Error('No se pudo obtener la información de los tutores del estudiante');
  }
}

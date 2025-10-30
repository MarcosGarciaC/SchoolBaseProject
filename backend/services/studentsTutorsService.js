import supabase from '../config/db.js'

const TABLE = 'student_tutors'
const PK = 'student_tutorID'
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
  const { data, error } = await supabase
    .from('student_tutors')
    .select(`
      tutorID,
      studentID,
      tutors_table (
        tutorID,
        first_name,
        middle_name,
        first_lastname,
        second_lastname,
        profession,
        ID_card,
        relationship,
        home_address,
        gmail,
        phone_number
      ),
      students_table (
        studentID,
        first_name,
        middle_name,
        first_lastname,
        second_lastname,
        gender
        home_address,
        illnesses,
        phone_number,
        photo,
        status,
        Code_MINED
      )
    `);

  if (error) throw error;

  const tutorsMap = new Map();

  data.forEach(row => {
    const tutor = row.tutors_table;
    const student = row.students_table;

    if (tutor) {
      if (!tutorsMap.has(tutor.tutorID)) {
        // Reordenamos 
        const orderedTutor = {
          tutorID: tutor.tutorID,
          first_name: tutor.first_name,
          middle_name: tutor.middle_name,
          first_lastname: tutor.first_lastname,
          second_lastname: tutor.second_lastname,
          profession: tutor.profession,
          ID_card: tutor.ID_card,
          relationship: tutor.relationship,
          home_address: tutor.home_address,
          gmail: tutor.gmail,
          phone_number: tutor.phone_number,
          students: [] 
        };
        tutorsMap.set(tutor.tutorID, orderedTutor);
      }

      if (student) {
        const orderedStudent = {
          studentID: student.studentID,
          first_name: student.first_name,
          middle_name: student.middle_name,
          first_lastname: student.first_lastname,
          second_lastname: student.second_lastname,
          gender: student.gender,
          home_address: student.home_address,
          illnesses: student.illnesses,
          phone_number: student.phone_number,
          photo: student.photo,
          status: student.status,
          Code_MINED:student.Code_MINED
        };
        tutorsMap.get(tutor.tutorID).students.push(orderedStudent);
      }
    }
  });

  return Array.from(tutorsMap.values());
}


//hace lo mismo que el otro solo que requiere tutorID
export async function getStudentsByTutorId(tutorId) {
  const { data, error } = await supabase
    .from('student_tutors')
    .select(`
      tutorID,
      studentID,
      tutors_table (
        tutorID,
        first_name,
        middle_name,
        first_lastname,
        second_lastname,
        profession,
        ID_card,
        relationship,
        home_address,
        gmail,
        phone_number
      ),
      students_table (
        studentID,
        first_name,
        middle_name,
        first_lastname,
        second_lastname,
        gender,
        home_address,
        illnesses,
        phone_number,
        photo,
        status,
        Code_MINED
      )
    `)
    .eq('tutorID', tutorId);

  if (error) throw error;

  if (!data || data.length === 0) {
    return { tutor: null, students: [] };
  }

  //  Reordenamos 
  const t = data[0].tutors_table;
  const orderedTutor = {
    tutorID: t.tutorID,
    first_name: t.first_name,
    middle_name: t.middle_name,
    first_lastname: t.first_lastname,
    second_lastname: t.second_lastname,
    profession: t.profession,
    ID_card: t.ID_card,
    relationship: t.relationship,
    home_address: t.home_address,
    gmail: t.gmail,
    phone_number: t.phone_number
  };

  //  Reordenamos 
  const students = data
    .map(row => row.students_table)
    .filter(student => student !== null)
    .map(s => ({
      studentID: s.studentID,
      first_name: s.first_name,
      middle_name: s.middle_name,
      first_lastname: s.first_lastname,
      second_lastname: s.second_lastname,
      gender:s.gender,
      home_address: s.home_address,
      illnesses: s.illnesses,
      phone_number: s.phone_number,
      photo: s.photo,
      status: s.status,
      Code_MINED:s.Code_MINED
    }));

  return { tutor: orderedTutor, students };
}

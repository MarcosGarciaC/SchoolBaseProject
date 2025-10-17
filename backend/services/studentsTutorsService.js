import supabase from '../config/db.js'

const TABLE = 'student_tutors'
const PK = 'student_tutorID'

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
        home_address,
        illnesses,
        phone_number,
        photo,
        status
      )
    `);

  if (error) throw error;

 
  const tutorsMap = new Map();
  data.forEach(row => {
    const tutor = row.tutors_table;
    const student = row.students_table;
    if (tutor) {
      if (!tutorsMap.has(tutor.tutorID)) {
        tutorsMap.set(tutor.tutorID, { ...tutor, students: [] });
      }
      if (student) {
        tutorsMap.get(tutor.tutorID).students.push(student);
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
        home_address,
        illnesses,
        phone_number,
        photo,
        status
      )
    `)
    .eq('tutorID', tutorId);

  if (error) throw error;

  if (!data || data.length === 0) {
    return { tutor: null, students: [] }; 
  }

 
  const tutor = data[0].tutors_table;


  const students = data.map(row => row.students_table).filter(student => student !== null);

  return { tutor, students };
}
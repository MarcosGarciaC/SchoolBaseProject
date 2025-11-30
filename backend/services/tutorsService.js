import supabase from '../config/db.js'

const TABLE = 'tutors'
const PK = 'tutorid'

export async function getAllTutors() {
  const { data, error } = await supabase
    .from(TABLE)
    .select(`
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
      phone_number,
      student_tutors(
        student_tutorid,
        students(
          studentid,
          first_name,
          middle_name,
          last_name,
          second_last_name,
          gender,
          birth_date,
          home_address,
          illnesses,
          phone_number,
          photo,
          status,
          code_MINED
        )
      )
    `)
    .order('tutorid', { ascending: true }); 

  if (error) throw error;

  // Procesar los datos para estructurar mejor la relación
  const tutors = data.map(tutor => ({
    tutorid: tutor.tutorid,
    first_name: tutor.first_name,
    middle_name: tutor.middle_name,
    last_name: tutor.last_name,
    second_last_name: tutor.second_last_name,
    profession: tutor.profession,
    identification_card: tutor.identification_card,
    gender: tutor.gender,
    work_place: tutor.work_place,
    relationship: tutor.relationship,
    home_address: tutor.home_address,
    email_address: tutor.email_address,
    phone_number: tutor.phone_number,
    // Extraer solo los estudiantes de la relación
    students: tutor.student_tutors?.map(st => st.students) || []
  }));

  return tutors;
}

export async function getTutorById(id) {
  const { data, error } = await supabase
    .from(TABLE) 
    .select(`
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
    `)
    .eq('tutorid', id) 
    .single();

  if (error) throw new Error(`Error fetching tutor with ID ${id}: ${error.message}`);


  const tutor = {
    tutorid: data.tutorid,
    first_name: data.first_name,
    middle_name: data.middle_name,
    last_name: data.last_name,
    second_last_name: data.second_last_name,
    profession: data.profession,
    identification_card: data.identification_card,
    gender: data.gender,
    work_place: data.work_place?.trim() || '',
    relationship: data.relationship,
    home_address: data.home_address?.trim() || '',
    email_address: data.emial_address,
    phone_number: data.phone_number
  };

  return tutor;
}


export async function addTutor(tutor) {
  const { data, error } = await supabase.from(TABLE).insert([tutor])
  if (error) throw error
  return data
}

export async function updateTutor(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteTutor(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}

import supabase from '../config/db.js'

const TABLE = 'tutors_table'
const PK = 'tutorID'

export async function getAllTutors() {
  const { data, error } = await supabase
    .from('tutors_table')
    .select(`
      tutorID,
      first_name,
      middle_name,
      first_lastname,
      second_lastname,
      profession,
      ID_card,
      gender,
      work_place,
      relationship,
      home_address,
      gmail,
      phone_number
    `)
    .order('tutorID', { ascending: true }); 

  if (error) throw error;

  // Opcional: mantener el orden de campos en el objeto
  const tutors = data.map(tutor => ({
    tutorID: tutor.tutorID,
    first_name: tutor.first_name,
    middle_name: tutor.middle_name,
    first_lastname: tutor.first_lastname,
    second_lastname: tutor.second_lastname,
    profession: tutor.profession,
    ID_card: tutor.ID_card,
    gender: tutor.gender,
    work_place: tutor.work_place,
    relationship: tutor.relationship,
    home_address: tutor.home_address,
    gmail: tutor.gmail,
    phone_number: tutor.phone_number
  }));

  return tutors;
}

export async function getTutorById(id) {
  const { data, error } = await supabase
    .from(TABLE) 
    .select(`
      tutorID,
      first_name,
      middle_name,
      first_lastname,
      second_lastname,
      profession,
      ID_card,
      gender,
      work_place,
      relationship,
      home_address,
      gmail,
      phone_number
    `)
    .eq('tutorID', id) 
    .single();

  if (error) throw new Error(`Error fetching tutor with ID ${id}: ${error.message}`);


  const tutor = {
    tutorID: data.tutorID,
    first_name: data.first_name,
    middle_name: data.middle_name,
    first_lastname: data.first_lastname,
    second_lastname: data.second_lastname,
    profession: data.profession,
    ID_card: data.ID_card,
    gender: data.gender,
    work_place: data.work_place?.trim() || '',
    relationship: data.relationship,
    home_address: data.home_address?.trim() || '',
    gmail: data.gmail,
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

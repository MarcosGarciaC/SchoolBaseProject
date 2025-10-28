
import supabase from '../config/db.js'

const TABLE = 'teachers'
const PK = 'teacherid'

// --- REPORTE DETALLADO DE MAESTROS Y TAMBIEN OBTIENE SI TIENEN AULAS GUIAS---
export async function getTeachersReport() {
  const { data, error } = await supabase
    .from(TABLE)
    .select(`
      teacherid,
      first_name,
      middle_name,
      last_name,
      second_last_name,
      gender,
      major,
      email_address,
      phone_number,
      identification_card,
      school_levels (
        level,
        grade
      )
    `)
    .order('teacherid', { ascending: true })

  if (error) throw error

  const report = data.map(teacher => {
    // Nombre completo limpio
    const fullName = [
      teacher.first_name,
      teacher.middle_name,
      teacher.last_name,
      teacher.second_last_name
    ]
      .filter(Boolean)
      .map(n => n.trim())
      .join(' ')

    // Obtener los niveles y grados que guía
    const classrooms =
      teacher.school_levels?.map(l => `${l.level} - ${l.grade}`) || []

    return {
      teacherID: teacher.teacherid,
      fullName,
      gender: teacher.gender,
      major: teacher.major,
      email: teacher.email_address?.trim(),
      phoneNumber: teacher.phone_number?.trim(),
      totalGroups: classrooms.length,
      classrooms: classrooms.join(', ')
    }
  })

  return report
}


// --- RESTO DE SERVICIOS QUE YA TENÍAS ---
export async function getAllTeachers() {
  const { data, error } = await supabase
    .from(TABLE)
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
      phone_number
    `)
    .order('teacherid', { ascending: true })

  if (error) throw error

  const teachers = data.map(teacher => ({
    teacherid: teacher.teacherid,
    first_name: teacher.first_name?.trim() || '',
    middle_name: teacher.middle_name?.trim() || '',
    last_name: teacher.last_name?.trim() || '',
    second_last_name: teacher.second_last_name?.trim() || '',
    gender: teacher.gender,
    major: teacher.major,
    identification_card: teacher.identification_card?.trim() || '',
    email_address: teacher.email_address?.trim() || '',
    phone_number: teacher.phone_number?.trim() || ''
  }))

  return teachers
}

export async function getTeacherById(id) {
  const { data, error } = await supabase
    .from(TABLE)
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
      phone_number
    `)
    .eq('teacherid', id)
    .single()

  if (error) throw error

  const teacher = {
    teacherid: data.teacherid,
    first_name: data.first_name?.trim() || '',
    middle_name: data.middle_name?.trim() || '',
    last_name: data.last_name?.trim() || '',
    second_last_name: data.second_last_name?.trim() || '',
    gender: data.gender,
    major: data.major,
    identification_card: data.identification_card?.trim() || '',
    email_address: data.email_address?.trim() || '',
    phone_number: data.phone_number?.trim() || ''
  }

  return teacher
}

export async function addTeacher(teacher) {
  const { data, error } = await supabase.from(TABLE).insert([teacher])
  if (error) throw error
  return data
}

export async function updateTeacher(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deleteTeacher(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}

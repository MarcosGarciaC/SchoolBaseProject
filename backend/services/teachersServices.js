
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
      teacherID,
      first_name,
      middle_name,
      first_lastname,
      second_lastname,
      gender,
      major,
      ID_card,
      gmail,
      phone_number
    `)
    .order('teacherID', { ascending: true })

  if (error) throw error

  const teachers = data.map(teacher => ({
    teacherID: teacher.teacherID,
    first_name: teacher.first_name?.trim() || '',
    middle_name: teacher.middle_name?.trim() || '',
    first_lastname: teacher.first_lastname?.trim() || '',
    second_lastname: teacher.second_lastname?.trim() || '',
    gender: teacher.gender,
    major: teacher.major,
    ID_card: teacher.ID_card?.trim() || '',
    gmail: teacher.gmail?.trim() || '',
    phone_number: teacher.phone_number?.trim() || ''
  }))

  return teachers
}

export async function getTeacherById(id) {
  const { data, error } = await supabase
    .from(TABLE)
    .select(`
      teacherID,
      first_name,
      middle_name,
      first_lastname,
      second_lastname,
      gender,
      major,
      ID_card,
      gmail,
      phone_number
    `)
    .eq('teacherID', id)
    .single()

  if (error) throw error

  const teacher = {
    teacherID: data.teacherID,
    first_name: data.first_name?.trim() || '',
    middle_name: data.middle_name?.trim() || '',
    first_lastname: data.first_lastname?.trim() || '',
    second_lastname: data.second_lastname?.trim() || '',
    gender: data.gender,
    major: data.major,
    ID_card: data.ID_card?.trim() || '',
    gmail: data.gmail?.trim() || '',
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

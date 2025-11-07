import supabase from '../config/db.js'

const TABLE = 'debtors'
const PK = 'debtorid'

/** Obtener todos los registros de deudores */
export async function getAllDebtors() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

/** Obtener un deudor por ID */
export async function getDebtorById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

/** Agregar un nuevo registro de deudor */
export async function addDebtor(debtor) {
  const { data, error } = await supabase.from(TABLE).insert([debtor])
  if (error) throw error
  return data
}

/** Actualizar un deudor existente */
export async function updateDebtor(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

/** Eliminar un deudor */
export async function deleteDebtor(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}

/**
 * 🔍 Obtener deudores con información detallada (estudiante, nivel, matrícula)
 */
export async function getDebtorsWithDetails() {
  console.log("Iniciando getDebtorsWithDetails...")

  try {
    const { data, error } = await supabase
      .from('debtors')
      .select(`
        debtorid,
        tuition_fee_amount,
        forniture_amount,
        technology_amount,
        library_amount,
        school_ensurence_amount,
        date,
        payday,
        status,
        student_tuitions (
          studentid,
          tuitionid,
          tuition_date,
          students (
            first_name,
            middle_name,
            last_name,
            second_last_name
          ),
          school_levels (
            grade,
            level
          )
        )
      `)

    if (error) throw error

    const processed = (data || []).map(item => {
      const tuition = item.student_tuitions
      const student = tuition?.students
      const level = tuition?.school_levels

      const fullName = [
        student?.first_name,
        student?.middle_name,
        student?.last_name,
        student?.second_last_name
      ]
        .filter(Boolean)
        .join(' ')

      const totalDebt =
        (item.tuition_fee_amount || 0) +
        (item.forniture_amount || 0) +
        (item.technology_amount || 0) +
        (item.library_amount || 0) +
        (item.school_ensurence_amount || 0)

      return {
        debtorid: item.debtorid,
        studentName: fullName || 'No registrado',
        grade: level?.grade || 'N/A',
        level: level?.level || 'N/A',
        tuitionDate: tuition?.tuition_date || null,
        totalDebt,
        tuitionFee: item.tuition_fee_amount || 0,
        forniture: item.forniture_amount || 0,
        technology: item.technology_amount || 0,
        library: item.library_amount || 0,
        ensurance: item.school_ensurence_amount || 0,
        date: item.date,
        payday: item.payday,
        status: item.status ? 'Pagado' : 'Pendiente'
      }
    })

    console.log("Reporte procesado con", processed.length, "registros")
    return processed
  } catch (error) {
    console.error("Error en getDebtorsWithDetails:", error)
    throw error
  }
}

/**
 * 🔎 Obtener deudas por studentID (consulta detallada)
 */
export async function getDebtorsWithDetailsByStudentId(studentID) {
  console.log("Iniciando getDebtorsWithDetailsByStudentId...");

  try {
    // 1️⃣ Obtener la última matrícula del estudiante
    const { data: lastTuition, error: tuitionError } = await supabase
      .from('student_tuitions')
      .select(`
        student_tuitionid, 
        tuition_date, 
        tuitionid,
        students (
          first_name,
          middle_name,
          last_name,
          second_last_name
        ),
        school_levels (
          grade,
          level
        ),
        tuitions (
          tuition_fee,
          forniture,
          technology,
          library,
          school_ensurance,
          status
        )
      `)
      .eq('studentid', studentID)
      .order('tuition_date', { ascending: false })
      .limit(1)
      .single();

    if (tuitionError) throw tuitionError;
    if (!lastTuition) {
      console.log("No se encontró matrícula para el estudiante:", studentID);
      return [];
    }

    const lastTuitionId = lastTuition.student_tuitionid;
    console.log(`Última matrícula encontrada (ID: ${lastTuitionId})`);

    // 2️⃣ Obtener los deudores vinculados a esa matrícula (si existen)
    const { data: debtorsData, error: debtorsError } = await supabase
      .from('debtors')
      .select('*')
      .eq('student_tuitionid', lastTuitionId)
      .order('date', { ascending: false });

    if (debtorsError) throw debtorsError;

    // 3️⃣ Procesar los datos
    const fullName = [
      lastTuition.students?.first_name,
      lastTuition.students?.middle_name,
      lastTuition.students?.last_name,
      lastTuition.students?.second_last_name
    ]
      .filter(Boolean)
      .join(' ');

    // Si hay deudores, mapearlos
    const processedDebtors = (debtorsData || []).map(item => {
      const totalDebt =
        (item.tuition_fee_amount || 0) +
        (item.forniture_amount || 0) +
        (item.technology_amount || 0) +
        (item.library_amount || 0) +
        (item.school_ensurence_amount || 0);

      return {
        debtorid: item.debtorid,
        studentName: fullName || 'No registrado',
        grade: lastTuition.school_levels?.grade || 'N/A',
        level: lastTuition.school_levels?.level || 'N/A',
        tuitionDate: lastTuition.tuition_date || null,
        totalDebt,
        tuitionFee: item.tuition_fee_amount || 0,
        forniture: item.forniture_amount || 0,
        technology: item.technology_amount || 0,
        library: item.library_amount || 0,
        ensurance: item.school_ensurence_amount || 0,
        date: item.date,
        payday: item.payday,
        status: item.status ? 'Pagado' : 'Pendiente',
        tuitions: lastTuition.tuitions || {}
      };
    });

    // Si no hay deudores, igual retornamos la info de tuitions
    if (processedDebtors.length === 0) {
      return [
        {
          debtorid: null,
          studentName: fullName || 'No registrado',
          grade: lastTuition.school_levels?.grade || 'N/A',
          level: lastTuition.school_levels?.level || 'N/A',
          tuitionDate: lastTuition.tuition_date || null,
          totalDebt: 0,
          tuitionFee: 0,
          forniture: 0,
          technology: 0,
          library: 0,
          ensurance: 0,
          date: null,
          payday: null,
          status: 'Pendiente',
          tuitions: lastTuition.tuitions || {}
        }
      ];
    }

    console.log(`Deudores obtenidos para la matrícula ${lastTuitionId}: ${processedDebtors.length}`);
    return processedDebtors;

  } catch (error) {
    console.error("Error general en getDebtorsWithDetailsByStudentId:", error);
    throw error;
  }
}

  
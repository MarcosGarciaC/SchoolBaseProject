// services/payment.js
import supabase from '../config/db.js'

const TABLE = 'payments'
const PK = 'paymentID'

export async function getAllPayments() {
  const { data, error } = await supabase.from(TABLE).select('*')
  if (error) throw error
  return data
}

export async function getPaymentById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single()
  if (error) throw error
  return data
}

export async function addPayment(payment) {
  const { data, error } = await supabase.from(TABLE).insert([payment])
  if (error) throw error
  return data
}

export async function updatePayment(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id)
  if (error) throw error
  return data
}

export async function deletePayment(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id)
  if (error) throw error
  return data
}
//obtener estudiantes que no pagaron por año y mes, para que funcione se ingresa mes y años
export async function getStudentsWhoOweMonth(month, year) {
  //  Calcular el rango de fechas del mes
  const startDate = new Date(year, month - 1, 1).toISOString();
  const endDate = new Date(year, month, 0).toISOString();

  //  Obtener todos los pagos dentro del mes
  const { data: payments, error: payError } = await supabase
    .from('payments')
    .select('student_tuitionID, payment_date')
    .gte('payment_date', startDate)
    .lte('payment_date', endDate);

  if (payError) throw payError;

  //  Obtener todas las relaciones estudiante–matrícula–pago
  const { data: studentTuitions, error: stError } = await supabase
    .from('student_tuition')
    .select('student_tuitionID, studentID, student:studentID (full_name, studentID)');

  if (stError) throw stError;

  //  Filtrar los que NO tienen pagos en ese mes
  const paidIDs = payments.map(p => p.student_tuitionID);
  const debtors = studentTuitions.filter(st => !paidIDs.includes(st.student_tuitionID));

  //  Devolver los datos del estudiante que no pagó
  return debtors.map(d => d.student);
}

//obtener estudiantes que si pagaron por año y mes,para que funcione se ingresa mes y años
export async function getPayersByMonthAndYear(month, year) {
  // Calculamos el rango de fechas del mes
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = `${year}-${String(month).padStart(2, '0')}-31`;

  //  Obtenemos todos los pagos de ese mes
  const { data: payments, error: paymentsError } = await supabase
    .from('payments')
    .select('student_tuitionID, payment_date')
    .gte('payment_date', startDate)
    .lte('payment_date', endDate);

  if (paymentsError) throw paymentsError;

  // Extraemos los IDs de student_tuition que pagaron
  const paidTuitionIDs = payments.map(p => p.student_tuitionID);

  if (paidTuitionIDs.length === 0) {
    return []; // Nadie pagó ese mes
  }

  // Obtenemos los datos de los estudiantes que pagaron
  const { data: students, error: studentsError } = await supabase
    .from('student_tuition')
    .select(`
      student_tuitionID,
      student:studentID (
        studentID,
        full_name
      )
    `)
    .in('student_tuitionID', paidTuitionIDs);

  if (studentsError) throw studentsError;

  //  Retornamos los estudiantes que pagaron
  return students.map(s => s.student);
}

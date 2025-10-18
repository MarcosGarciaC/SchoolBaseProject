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
  const startDate = new Date(year, month - 1, 1).toISOString();
  const endDate = new Date(year, month, 0).toISOString();

  // 1. Obtener pagos del mes
  const { data: payments, error: payError } = await supabase
    .from('payments')
    .select('student_tuitionID')
    .gte('payment_date', startDate)
    .lte('payment_date', endDate);

  if (payError) throw payError;

  const paidIDs = new Set(payments.map(p => p.student_tuitionID));

  // 2. Obtener todas las matrículas
  const { data: studentTuitions, error: stError } = await supabase
    .from('student_tuitions')
    .select('student_tuitionID, studentID');

  if (stError) throw stError;

  // 3. Filtrar matrículas sin pago
  const debtors = studentTuitions.filter(st => !paidIDs.has(st.student_tuitionID));

  if (debtors.length === 0) return [];

  // 4. Obtener datos de los estudiantes
  const { data: students, error: studentsError } = await supabase
    .from('students_table')
    .select('studentID, first_name,middle_name,first_lastname,second_lastname,gender')
    .in('studentID', debtors.map(d => d.studentID));

  if (studentsError) throw studentsError;

  return students;
}


//obtener estudiantes que si pagaron por año y mes,para que funcione se ingresa mes y años
export async function getPayersByMonthAndYear(month, year) {
  const startDate = new Date(year, month - 1, 1).toISOString();
  const endDate = new Date(year, month, 0).toISOString();

  // 1. Obtener pagos del mes
  const { data: payments, error: paymentsError } = await supabase
    .from('payments')
    .select('student_tuitionID')
    .gte('payment_date', startDate)
    .lte('payment_date', endDate);

  if (paymentsError) throw paymentsError;

  const paidTuitionIDs = payments.map(p => p.student_tuitionID);

  if (paidTuitionIDs.length === 0) return [];

  // 2. Obtener matrículas con pago
  const { data: studentTuitions, error: stError } = await supabase
    .from('student_tuitions')
    .select('studentID')
    .in('student_tuitionID', paidTuitionIDs);

  if (stError) throw stError;

  // 3. Obtener datos de los estudiantes
  const { data: students, error: studentsError } = await supabase
    .from('students_table')
    .select('studentID, first_name,middle_name,first_lastname,second_lastname,gender')
    .in('studentID', studentTuitions.map(s => s.studentID));

  if (studentsError) throw studentsError;

  return students;
}


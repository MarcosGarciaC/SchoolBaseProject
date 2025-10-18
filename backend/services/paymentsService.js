// services/paymentsService.js
import supabase from '../config/db.js';

const TABLE = 'payments';
const PK = 'paymentID';

// Obtener todos los pagos
export async function getAllPayments() {
  const { data, error } = await supabase.from(TABLE).select('*');
  if (error) throw error;
  return data;
}

// Obtener pago por ID
export async function getPaymentById(id) {
  const { data, error } = await supabase.from(TABLE).select('*').eq(PK, id).single();
  if (error) throw error;
  return data;
}

// Agregar un pago
export async function addPayment(payment) {
  const { data, error } = await supabase.from(TABLE).insert([payment]);
  if (error) throw error;
  return data;
}

// Actualizar un pago
export async function updatePayment(id, updates) {
  const { data, error } = await supabase.from(TABLE).update(updates).eq(PK, id);
  if (error) throw error;
  return data;
}

// Eliminar un pago
export async function deletePayment(id) {
  const { data, error } = await supabase.from(TABLE).delete().eq(PK, id);
  if (error) throw error;
  return data;
}

/* =====================================================
    Obtener estudiantes que NO pagaron en un mes y año
   ===================================================== */
export async function getStudentsWhoOweMonth(month, year) {
  const monthNum = Number(month);
  const yearNum = Number(year);

  if (isNaN(monthNum) || isNaN(yearNum)) {
    throw new Error('Mes o año inválido');
  }

  // Definir rango de fechas
  const startDate = new Date(yearNum, monthNum - 1, 1).toISOString();
  const endDate = new Date(yearNum, monthNum, 0).toISOString();

  // Obtener pagos del mes
  const { data: payments, error: payError } = await supabase
    .from('payments')
    .select('student_tuitionID')
    .gte('payment_date', startDate)
    .lte('payment_date', endDate);

  if (payError) throw payError;

  const paidIDs = new Set(payments.map(p => p.student_tuitionID));

  // Obtener todas las matrículas
  const { data: studentTuitions, error: stError } = await supabase
    .from('student_tuitions')
    .select('student_tuitionID, studentID');

  if (stError) throw stError;

  // Filtrar matrículas sin pago
  const debtors = studentTuitions.filter(st => !paidIDs.has(st.student_tuitionID));

  if (debtors.length === 0) return [];

  // Obtener información de los estudiantes deudores
  const { data: students, error: studentsError } = await supabase
    .from('students_table')
    .select('studentID, first_name, middle_name, first_lastname, second_lastname, gender')
    .in('studentID', debtors.map(d => d.studentID));

  if (studentsError) throw studentsError;

  // Retornar datos legibles
  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  return students.map(s => ({
    fullName: `${s.first_name || ''} ${s.middle_name || ''} ${s.first_lastname || ''} ${s.second_lastname || ''}`.trim(),
    gender: s.gender,
    month: monthNames[monthNum - 1],
    year: yearNum
  }));
}

/* =====================================================
   Obtener estudiantes que SÍ pagaron en un mes y año
   ===================================================== */
export async function getPayersByMonthAndYear(month, year) {
  const monthNum = Number(month);
  const yearNum = Number(year);

  if (isNaN(monthNum) || isNaN(yearNum)) {
    throw new Error('Mes o año inválido');
  }

  // Definir rango de fechas
  const startDate = new Date(yearNum, monthNum - 1, 1).toISOString();
  const endDate = new Date(yearNum, monthNum, 0).toISOString();

  // Obtener pagos del mes
  const { data: payments, error: paymentsError } = await supabase
    .from('payments')
    .select('student_tuitionID')
    .gte('payment_date', startDate)
    .lte('payment_date', endDate);

  if (paymentsError) throw paymentsError;

  const paidTuitionIDs = payments.map(p => p.student_tuitionID);

  if (paidTuitionIDs.length === 0) return [];

  // Obtener matrículas con pago
  const { data: studentTuitions, error: stError } = await supabase
    .from('student_tuitions')
    .select('studentID')
    .in('student_tuitionID', paidTuitionIDs);

  if (stError) throw stError;

  // Obtener datos de los estudiantes
  const { data: students, error: studentsError } = await supabase
    .from('students_table')
    .select('studentID, first_name, middle_name, first_lastname, second_lastname, gender')
    .in('studentID', studentTuitions.map(s => s.studentID));

  if (studentsError) throw studentsError;

  // Retornar datos legibles
  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  return students.map(s => ({
    fullName: `${s.first_name || ''} ${s.middle_name || ''} ${s.first_lastname || ''} ${s.second_lastname || ''}`.trim(),
    gender: s.gender,
    month: monthNames[monthNum - 1],
    year: yearNum
  }));
}

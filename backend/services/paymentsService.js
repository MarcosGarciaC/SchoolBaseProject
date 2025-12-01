// services/paymentsService.js
import supabase from '../config/db.js';

const TABLE = 'payments';
const PK = 'paymentid';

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
//personas que deben mensualidad
export async function getStudentsWhoOweMonth(month, year) {
  const monthNum = Number(month);
  const yearNum = Number(year);

  if (isNaN(monthNum) || isNaN(yearNum) || monthNum < 1 || monthNum > 12) {
    throw new Error("Mes o año inválido");
  }

  //  Definir rango de fechas del mes solicitado
  const startDate = new Date(yearNum, monthNum - 1, 1, 0, 0, 0).toISOString();
  const endDate = new Date(yearNum, monthNum, 0, 23, 59, 59).toISOString();

  console.log("📅 Buscando pagos entre:", startDate, "y", endDate);

  //  Obtener todas las matrículas activas
  const { data: studentTuitions, error: stError } = await supabase
    .from("student_tuitions")
    .select("studentid, student_tuitionid");

  if (stError) throw stError;

  //  Obtener pagos hechos ese mes
  const { data: payments, error: payError } = await supabase
    .from("payments")
    .select("student_tuitionid, payment_date, payment_amount, months, status")
    .gte("payment_date", startDate)
    .lte("payment_date", endDate)
    .not("payment_amount", "is", null)
    .gt("payment_amount", 0)
    .eq("status", "completo"); // opcional, solo pagos completados

  if (payError) throw payError;

  // 3️⃣ IDs de matrículas con pago ese mes
  const paidTuitionIds = new Set(payments.map((p) => p.student_tuitionid));

  //  IDs de estudiantes que sí pagaron
  const paidStudentIds = [
    ...new Set(
      studentTuitions
        .filter((st) => paidTuitionIds.has(st.student_tuitionid))
        .map((st) => st.studentid)
    ),
  ];

  //  IDs de todos los estudiantes con matrícula
  const allStudentIds = [...new Set(studentTuitions.map((st) => st.studentid))];
  const debtorIds = allStudentIds.filter((id) => !paidStudentIds.includes(id));

  if (debtorIds.length === 0) return [];

  //  Traer información de los deudores
  const { data: students, error: studentsError } = await supabase
    .from("students")
    .select(
      "studentid, first_name, middle_name, last_name, second_last_name, gender"
    )
    .in("studentid", debtorIds);

  if (studentsError) throw studentsError;

  const monthNames = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
  ];

  return students.map((s) => ({
    fullName: `${s.first_name || ""} ${s.middle_name || ""} ${s.last_name || ""} ${
      s.second_last_name || ""
    }`.trim(),
    gender: s.gender,
    studentid: s.studentid,
    month: monthNames[monthNum - 1],
    year: yearNum,
    status: "pendiente", 
  }));
}


/* =====================================================
   Obtener estudiantes que SÍ pagaron en un mes y año
   ===================================================== */

  
export async function getPayersByMonthAndYear(month, year) {
  const monthNum = Number(month);
  const yearNum = Number(year);

  if (isNaN(monthNum) || isNaN(yearNum) || monthNum < 1 || monthNum > 12) {
    throw new Error("Mes o año inválido");
  }

  // 🔹 Rango de fechas del mes solicitado
  const startDate = new Date(yearNum, monthNum - 1, 1, 0, 0, 0).toISOString();
  const endDate = new Date(yearNum, monthNum, 0, 23, 59, 59).toISOString();

  console.log("📅 Buscando pagos entre:", startDate, "y", endDate);

  // 1️⃣ Obtener todos los pagos realizados ese mes
  const { data: payments, error: paymentsError } = await supabase
    .from("payments")
    .select("student_tuitionid, payment_date, payment_amount")
    .gte("payment_date", startDate)
    .lte("payment_date", endDate)
    .not("payment_amount", "is", null)
    .gt("payment_amount", 0);

  if (paymentsError) throw paymentsError;
  console.log("💰 Pagos encontrados:", payments.length);

  // 2️⃣ Obtener IDs de matrículas con pago
  const paidTuitionIds = [...new Set(payments.map((p) => p.student_tuitionid))];
  if (paidTuitionIds.length === 0) return [];

  // 3️⃣ Buscar las matrículas que tienen esos IDs
  const { data: studentTuitions, error: stError } = await supabase
    .from("student_tuitions")
    .select("studentid, student_tuitionid")
    .in("student_tuitionid", paidTuitionIds);

  if (stError) throw stError;

  // 4️⃣ Obtener los IDs únicos de estudiantes que pagaron
  const paidStudentIds = [...new Set(studentTuitions.map((st) => st.studentid))];
  console.log("✅ Estudiantes que pagaron:", paidStudentIds);

  // 5️⃣ Traer los datos de los estudiantes que pagaron
  const { data: students, error: studentsError } = await supabase
    .from("students")
    .select(
      "studentid, first_name, middle_name, last_name, second_last_name, gender"
    )
    .in("studentid", paidStudentIds);

  if (studentsError) throw studentsError;

  const monthNames = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ];

  // 6️⃣ Formatear la salida
  return students.map((s) => ({
    fullName: `${s.first_name || ""} ${s.middle_name || ""} ${
      s.last_name || ""
    } ${s.second_last_name || ""}`.trim(),
    gender: s.gender,
    studentid: s.studentid,
    month: monthNames[monthNum - 1],
    year: yearNum,
  }));
}

// Nueva función para el reporte de pagos
export async function getPaymentsReport() {
  const { data, error } = await supabase
    .from('payments')
    .select(`
      paymentid,
      payment_date,
      payment_amount,
      status,
      months,
      student_tuitions!inner (
        tuition_date,
        school_levelid,
        school_levels (
          grade,
          level
        ),
        students!inner (
          studentid,
          first_name,
          middle_name,
          last_name,
          code_MINED,
          status
        )
      )
    `)
    .gt('payment_amount', 0)
    .eq('student_tuitions.students.status', true)
    .order('payment_date', { ascending: false });

  if (error) throw error;

  // Procesar los datos para matching the SQL format
  return data.map((p) => {
    const s = p.student_tuitions?.students || {};
    const st = p.student_tuitions || {};
    const sl = p.student_tuitions?.school_levels || {};

    return {
      Estudiante: `${s.first_name ? s.first_name.charAt(0).toUpperCase() + s.first_name.slice(1).toLowerCase() : ''} ${s.middle_name ? (s.middle_name.charAt(0).toUpperCase() + s.middle_name.slice(1).toLowerCase()) : ''} ${s.last_name ? s.last_name.charAt(0).toUpperCase() + s.last_name.slice(1).toLowerCase() : ''}`.trim(),
      "Código MINED": s.code_MINED,
      "Año Matrícula": st.tuition_date ? new Date(st.tuition_date).getFullYear().toString() : '',
      "Fecha de Pago": p.payment_date ? new Date(p.payment_date).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '',
      Monto: p.payment_amount ? Math.round(p.payment_amount * 100) / 100 : 0,
      Estado: p.status === true ? '✅ Pagado' : p.status === false ? '⏳ Pendiente' : '❓ No registrado',
      Mes: p.months ? p.months.charAt(0).toUpperCase() + p.months.slice(1).toLowerCase() : '',
      Grado: sl.grade,
      Nivel: sl.level
    };
  });
}
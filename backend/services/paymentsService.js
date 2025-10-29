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

/* =====================================================
    Obtener estudiantes que NO pagaron en un mes y año
   ===================================================== */
  export async function getStudentsWhoOweMonth(month, year) {
  const monthNum = Number(month);
  const yearNum = Number(year);

  if (isNaN(monthNum) || isNaN(yearNum) || monthNum < 1 || monthNum > 12) {
    throw new Error("Mes o año inválido");
  }

  // 🔹 Definir rango de fechas del mes solicitado
  const startDate = new Date(yearNum, monthNum - 1, 1, 0, 0, 0).toISOString();
  const endDate = new Date(yearNum, monthNum, 0, 23, 59, 59).toISOString();

  console.log("📅 Buscando pagos entre:", startDate, "y", endDate);

  // 1️⃣ Obtener todas las matrículas activas (no importa el año, pero existen)
  const { data: studentTuitions, error: stError } = await supabase
    .from("student_tuitions")
    .select("studentid, student_tuitionid");

  if (stError) throw stError;
  console.log("🎓 Matrículas encontradas:", studentTuitions.length);

  // 2️⃣ Obtener pagos hechos exactamente en ese mes
  const { data: payments, error: payError } = await supabase
    .from("payments")
    .select("student_tuitionid, payment_date, payment_amount")
    .gte("payment_date", startDate)
    .lte("payment_date", endDate)
    .not("payment_amount", "is", null) // 👈 asegura que tenga monto
    .gt("payment_amount", 0); // 👈 solo pagos reales

  if (payError) throw payError;
  console.log("💰 Pagos encontrados:", payments.length);

  // 3️⃣ Obtener los IDs de matrículas que sí tienen pago ese mes
  const paidTuitionIds = new Set(payments.map(p => p.student_tuitionid));
  console.log("🧾 Matrículas con pago:", Array.from(paidTuitionIds));

  // 4️⃣ Obtener los IDs de estudiantes que pagaron
  const paidStudentIds = [
    ...new Set(
      studentTuitions
        .filter(st => paidTuitionIds.has(st.student_tuitionid))
        .map(st => st.studentid)
    ),
  ];
  console.log("✅ Estudiantes que pagaron:", paidStudentIds);

  // 5️⃣ Filtrar los que no pagaron
  const allStudentIds = [...new Set(studentTuitions.map(st => st.studentid))];
  const debtorIds = allStudentIds.filter(id => !paidStudentIds.includes(id));
  console.log("❌ Estudiantes deudores:", debtorIds);

  if (debtorIds.length === 0) return [];

  // 6️⃣ Traer información de los deudores
  const { data: students, error: studentsError } = await supabase
    .from("students")
    .select(
      "studentid, first_name, middle_name, last_name, second_last_name, gender"
    )
    .in("studentid", debtorIds);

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

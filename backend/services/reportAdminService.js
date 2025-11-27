import supabase from '../config/db.js'

// --- REPORTE DE BOLETINES (por alumno o por grado) ---
export async function getGradeReports(filters = {}) {
  try {
    console.log('🔍 getGradeReports llamado con:', filters);
    
    const { studentId, grade, year, format = 'json' } = filters;

    // Primero obtener los student_tuitionids basados en los filtros
    let tuitionQuery = supabase
      .from('student_tuitions')
      .select(`
        student_tuitionid,
        studentid,
        tuition_date,
        school_levels (
          school_levelid,
          grade,
          level
        )
      `);

    // Aplicar filtros a student_tuitions
    if (studentId) {
      tuitionQuery = tuitionQuery.eq('studentid', studentId);
    }

    if (grade) {
      tuitionQuery = tuitionQuery.eq('school_levels.grade', grade);
    }

    if (year) {
      tuitionQuery = tuitionQuery.eq('tuition_date', `${year}-01-01`);
    }

    const { data: tuitionData, error: tuitionError } = await tuitionQuery;

    if (tuitionError) throw tuitionError;
    if (!tuitionData || tuitionData.length === 0) {
      return [];
    }

    const studentTuitionIds = tuitionData.map(t => t.student_tuitionid);
    const studentIds = [...new Set(tuitionData.map(t => t.studentid))];

    // Obtener información de estudiantes
    const { data: studentsData, error: studentsError } = await supabase
      .from('students')
      .select(`
        studentid,
        first_name,
        middle_name,
        last_name,
        second_last_name
      `)
      .in('studentid', studentIds);

    if (studentsError) throw studentsError;

    // Obtener cortes evaluativos
    const { data: evaluativeCutsData, error: cutsError } = await supabase
      .from('evaluative_cut')
      .select(`
        evaluative_cutid,
        student_tuitionid,
        evaluative_cut,
        grade,
        level_classes (
          level_classesid,
          class_name
        )
      `)
      .in('student_tuitionid', studentTuitionIds);

    if (cutsError) throw cutsError;

    // Obtener notas
    const { data: gradesData, error: gradesError } = await supabase
      .from('grades')
      .select(`
        gradeid,
        student_tuitionid,
        evaluation_type,
        grade,
        grade_max,
        evaluative_cut,
        level_classes (
          level_classesid,
          class_name
        )
      `)
      .in('student_tuitionid', studentTuitionIds);

    if (gradesError) throw gradesError;

    // Procesar datos para el reporte
    const reportData = tuitionData.map(tuition => {
      const student = studentsData.find(s => s.studentid === tuition.studentid);
      
      if (!student) {
        return null;
      }

      const fullName = [
        student.first_name,
        student.middle_name,
        student.last_name,
        student.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' ');

      // Obtener información del grado actual
      const currentGrade = tuition.school_levels;

      // Procesar cortes evaluativos para este estudiante
      const studentEvaluativeCuts = evaluativeCutsData?.filter(cut => 
        cut.student_tuitionid === tuition.student_tuitionid
      ) || [];

      // Procesar notas para este estudiante
      const studentGrades = gradesData?.filter(grade => 
        grade.student_tuitionid === tuition.student_tuitionid
      ) || [];

      // Agrupar notas por corte evaluativo y materia
      const gradesByCutAndSubject = {};
      
      studentGrades.forEach(grade => {
        const cut = grade.evaluative_cut;
        const subject = grade.level_classes?.class_name || 'Sin asignar';
        
        if (!gradesByCutAndSubject[cut]) {
          gradesByCutAndSubject[cut] = {};
        }
        
        if (!gradesByCutAndSubject[cut][subject]) {
          gradesByCutAndSubject[cut][subject] = [];
        }
        
        gradesByCutAndSubject[cut][subject].push({
          evaluationType: grade.evaluation_type,
          grade: grade.grade,
          maxGrade: grade.grade_max,
          percentage: grade.grade_max > 0 ? 
            ((grade.grade / grade.grade_max) * 100).toFixed(1) + '%' : 'N/A'
        });
      });

      // Calcular promedios por corte
      const cutAverages = {};
      Object.keys(gradesByCutAndSubject).forEach(cut => {
        const subjects = gradesByCutAndSubject[cut];
        let totalPercentage = 0;
        let subjectCount = 0;
        
        Object.values(subjects).forEach(subjectGrades => {
          const subjectAverage = subjectGrades.reduce((sum, grade) => {
            if (grade.grade !== null && grade.maxGrade > 0) {
              return sum + (grade.grade / grade.maxGrade * 100);
            }
            return sum;
          }, 0) / subjectGrades.length;
          
          if (!isNaN(subjectAverage)) {
            totalPercentage += subjectAverage;
            subjectCount++;
          }
        });
        
        if (subjectCount > 0) {
          cutAverages[cut] = (totalPercentage / subjectCount).toFixed(1) + '%';
        } else {
          cutAverages[cut] = 'N/A';
        }
      });

      // Calcular promedio general
      const allValidGrades = studentGrades.filter(g => g.grade !== null && g.grade_max > 0);
      const averageGrade = allValidGrades.length > 0 ? 
        (allValidGrades.reduce((sum, g) => sum + (g.grade / g.grade_max * 100), 0) / allValidGrades.length).toFixed(1) + '%' : 'N/A';

      return {
        studentId: student.studentid,
        fullName,
        currentGrade: currentGrade ? `${currentGrade.grade} - ${currentGrade.level}` : 'N/A',
        enrollmentYear: tuition.tuition_date ? new Date(tuition.tuition_date).getFullYear() : 'N/A',
        evaluativeCuts: studentEvaluativeCuts.map(cut => ({
          cut: cut.evaluative_cut,
          grade: cut.grade,
          className: cut.level_classes?.class_name || 'N/A'
        })),
        gradesByCutAndSubject,
        cutAverages,
        averageGrade,
        totalGrades: allValidGrades.length
      };
    }).filter(Boolean); // Remover elementos null

    console.log('✅ Reporte de boletines generado exitosamente');
    return reportData;

  } catch (error) {
    console.error('❌ Error en getGradeReports:', error);
    throw error;
  }
}

// --- REPORTE DE ESTUDIANTES Y TUTORES CON AÑOS DE MATRÍCULA ---
export async function getStudentsTutorsReport(filters = {}) {
  try {
    console.log('🔍 getStudentsTutorsReport llamado con:', filters);

    const { format = 'json' } = filters;

    // Obtener estudiantes activos
    const { data: studentsData, error: studentsError } = await supabase
      .from('students')
      .select(`
        studentid,
        first_name,
        middle_name,
        last_name,
        second_last_name,
        gender,
        birth_date,
        phone_number,
        status
      `)
      .eq('status', true)
      .order('last_name', { ascending: true });

    if (studentsError) throw studentsError;

    // Obtener matrículas de estudiantes
    const studentIds = studentsData.map(s => s.studentid);
    
    const { data: tuitionData, error: tuitionError } = await supabase
      .from('student_tuitions')
      .select(`
        student_tuitionid,
        studentid,
        tuition_date,
        school_levels (
          grade,
          level
        )
      `)
      .in('studentid', studentIds)
      .order('tuition_date', { ascending: false });

    if (tuitionError) throw tuitionError;

    // Obtener tutores
    const { data: tutorsData, error: tutorsError } = await supabase
      .from('student_tutors')
      .select(`
        student_tutorid,
        studentid,
        tutorid,
        tutors (
          tutorid,
          first_name,
          middle_name,
          last_name,
          second_last_name,
          relationship,
          phone_number,
          email_address,
          identification_card
        )
      `)
      .in('studentid', studentIds);

    if (tutorsError) throw tutorsError;

    // Procesar datos para agrupar por estudiante con múltiples años
    const studentsMap = new Map();

    studentsData.forEach(student => {
      const fullName = [
        student.first_name,
        student.middle_name,
        student.last_name,
        student.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' ');

      // Obtener años de matrícula únicos para este estudiante
      const studentTuitions = tuitionData?.filter(t => t.studentid === student.studentid) || [];
      const enrollmentYears = [...new Set(
        studentTuitions.map(t => new Date(t.tuition_date).getFullYear())
      )].sort((a, b) => b - a);

      // Obtener tutores para este estudiante
      const studentTutors = tutorsData?.filter(st => st.studentid === student.studentid) || [];
      const tutors = studentTutors.map(st => {
        const tutor = st.tutors;
        return {
          tutorId: tutor.tutorid,
          fullName: [
            tutor.first_name,
            tutor.middle_name,
            tutor.last_name,
            tutor.second_last_name
          ].filter(Boolean).map(n => n.trim()).join(' '),
          relationship: tutor.relationship,
          phone: tutor.phone_number,
          email: tutor.email_address,
          identification: tutor.identification_card
        };
      });

      // Obtener grado actual (última matrícula)
      const currentTuition = studentTuitions[0];
      const currentGrade = currentTuition?.school_levels;

      studentsMap.set(student.studentid, {
        studentId: student.studentid,
        fullName,
        gender: student.gender,
        birthDate: student.birth_date,
        phone: student.phone_number,
        tutors,
        enrollmentYears,
        currentGrade: currentGrade ? `${currentGrade.grade} - ${currentGrade.level}` : 'N/A',
        totalEnrollmentYears: enrollmentYears.length
      });
    });

    const reportData = Array.from(studentsMap.values());

    console.log('✅ Reporte de estudiantes y tutores generado exitosamente');
    return reportData;

  } catch (error) {
    console.error('❌ Error en getStudentsTutorsReport:', error);
    throw error;
  }
}

// --- REPORTE DE MAESTROS Y SUS CLASES ---
export async function getTeachersClassesReport(filters = {}) {
  try {
    console.log('🔍 getTeachersClassesReport llamado con:', filters);

    const { format = 'json' } = filters;

    // Obtener maestros
    const { data: teachersData, error: teachersError } = await supabase
      .from('teachers')
      .select(`
        teacherid,
        first_name,
        middle_name,
        last_name,
        second_last_name,
        gender,
        phone_number,
        email_address,
        major,
        identification_card
      `)
      .order('last_name', { ascending: true });

    if (teachersError) throw teachersError;

    // Obtener clases de maestros
    const teacherIds = teachersData.map(t => t.teacherid);
    
    const { data: teacherClassesData, error: teacherClassesError } = await supabase
      .from('teacher_classes')
      .select(`
        teacher_classesid,
        teacherid,
        level_classesid,
        level_classes (
          level_classesid,
          class_name,
          class_description,
          school_levels (
            grade,
            level
          )
        )
      `)
      .in('teacherid', teacherIds);

    if (teacherClassesError) throw teacherClassesError;

    // Obtener grados dirigidos por maestros
    const { data: schoolLevelsData, error: schoolLevelsError } = await supabase
      .from('school_levels')
      .select(`
        school_levelid,
        grade,
        level,
        teacherid
      `)
      .in('teacherid', teacherIds);

    if (schoolLevelsError) throw schoolLevelsError;

    const reportData = teachersData.map(teacher => {
      const fullName = [
        teacher.first_name,
        teacher.middle_name,
        teacher.last_name,
        teacher.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' ');

      // Clases que imparte
      const teacherClasses = teacherClassesData?.filter(tc => 
        tc.teacherid === teacher.teacherid
      ) || [];
      
      const classes = teacherClasses.map(tc => {
        const levelClass = tc.level_classes;
        return {
          classId: levelClass.level_classesid,
          className: levelClass.class_name,
          description: levelClass.class_description,
          grade: levelClass.school_levels?.grade || 'N/A',
          level: levelClass.school_levels?.level || 'N/A'
        };
      });

      // Grados que dirige (si es director de grado)
      const directedGrades = schoolLevelsData?.filter(sl => 
        sl.teacherid === teacher.teacherid
      ).map(sl => ({
        grade: sl.grade,
        level: sl.level
      })) || [];

      return {
        teacherId: teacher.teacherid,
        fullName,
        gender: teacher.gender,
        phone: teacher.phone_number,
        email: teacher.email_address,
        major: teacher.major,
        identification: teacher.identification_card,
        classes,
        directedGrades,
        totalClasses: classes.length,
        totalDirectedGrades: directedGrades.length
      };
    });

    console.log('✅ Reporte de maestros y clases generado exitosamente');
    return reportData;

  } catch (error) {
    console.error('❌ Error en getTeachersClassesReport:', error);
    throw error;
  }
}

// --- REPORTE DE NOTAS INDIVIDUALES POR ESTUDIANTE ---
export async function getIndividualGradesReport(studentId, filters = {}) {
  try {
    console.log('🔍 getIndividualGradesReport llamado con:', { studentId, filters });

    if (!studentId) {
      throw new Error('studentId es requerido');
    }

    const { format = 'json' } = filters;

    // Obtener información del estudiante
    const { data: studentData, error: studentError } = await supabase
      .from('students')
      .select(`
        studentid,
        first_name,
        middle_name,
        last_name,
        second_last_name
      `)
      .eq('studentid', studentId)
      .single();

    if (studentError) throw studentError;

    // Obtener matrículas del estudiante
    const { data: tuitionData, error: tuitionError } = await supabase
      .from('student_tuitions')
      .select(`
        student_tuitionid,
        school_levels (
          grade,
          level
        )
      `)
      .eq('studentid', studentId)
      .order('tuition_date', { ascending: false })
      .limit(1);

    if (tuitionError) throw tuitionError;

    const studentTuitionId = tuitionData?.[0]?.student_tuitionid;

    if (!studentTuitionId) {
      throw new Error('No se encontró matrícula para el estudiante');
    }

    // Obtener notas del estudiante
    const { data: gradesData, error: gradesError } = await supabase
      .from('grades')
      .select(`
        gradeid,
        evaluation_type,
        grade,
        grade_max,
        evaluative_cut,
        feedback,
        assignmentid,
        assignments(
          title,
          description,
          due_date
        ),
        level_classes(
          class_name,
          class_description
        )
      `)
      .eq('student_tuitionid', studentTuitionId)
      .order('evaluative_cut', { ascending: true });

    if (gradesError) throw gradesError;

    // Procesar datos del estudiante
    const fullName = [
      studentData.first_name,
      studentData.middle_name,
      studentData.last_name,
      studentData.second_last_name
    ].filter(Boolean).map(n => n.trim()).join(' ');

    const currentGrade = tuitionData[0]?.school_levels;

    // Procesar notas
    const gradesByCut = {};
    
    gradesData.forEach(grade => {
      const cut = grade.evaluative_cut;
      if (!gradesByCut[cut]) {
        gradesByCut[cut] = [];
      }

      gradesByCut[cut].push({
        evaluationType: grade.evaluation_type,
        grade: grade.grade,
        maxGrade: grade.grade_max,
        percentage: grade.grade_max > 0 ? 
          ((grade.grade / grade.grade_max) * 100).toFixed(1) + '%' : 'N/A',
        className: grade.level_classes.class_name,
        assignment: grade.assignments?.title || 'Evaluación',
        feedback: grade.feedback,
        dueDate: grade.assignments?.due_date
      });
    });

    // Calcular promedios por corte
    const cutAverages = {};
    Object.keys(gradesByCut).forEach(cut => {
      const cutGrades = gradesByCut[cut].filter(g => g.grade !== null && g.maxGrade > 0);
      if (cutGrades.length > 0) {
        const average = cutGrades.reduce((sum, g) => {
          const percentage = (g.grade / g.maxGrade) * 100;
          return sum + percentage;
        }, 0) / cutGrades.length;
        cutAverages[cut] = average.toFixed(1) + '%';
      } else {
        cutAverages[cut] = 'N/A';
      }
    });

    const reportData = {
      studentId: studentData.studentid,
      fullName,
      currentGrade: currentGrade ? `${currentGrade.grade} - ${currentGrade.level}` : 'N/A',
      gradesByCut,
      cutAverages,
      totalGrades: gradesData.length,
      generatedDate: new Date().toLocaleDateString('es-ES')
    };

    console.log('✅ Reporte de notas individuales generado exitosamente');
    return reportData;

  } catch (error) {
    console.error('❌ Error en getIndividualGradesReport:', error);
    throw error;
  }
}

// --- REPORTE DE PAGOS DE MENSUALIDADES ---
export async function getPaymentsReport(filters = {}) {
  try {
    console.log('🔍 getPaymentsReport llamado con:', filters);

    const { year, month, format = 'json' } = filters;

    let query = supabase
      .from('payments')
      .select(`
        paymentid,
        payment_date,
        payment_amount,
        status,
        months,
        student_tuitions!inner(
          student_tuitionid,
          studentid,
          students!inner(
            studentid,
            first_name,
            middle_name,
            last_name,
            second_last_name
          ),
          school_levels!inner(
            grade,
            level
          ),
          discountid,
          discount(
            discountid,
            type,
            percent
          )
        )
      `)
      .order('payment_date', { ascending: false });

    // Aplicar filtros de fecha
    if (year) {
      const startDate = `${year}-01-01`;
      const endDate = `${year}-12-31`;
      query = query.gte('payment_date', startDate).lte('payment_date', endDate);
    }

    if (month && year) {
      const startDate = `${year}-${month.toString().padStart(2, '0')}-01`;
      const endDate = `${year}-${month.toString().padStart(2, '0')}-31`;
      query = query.gte('payment_date', startDate).lte('payment_date', endDate);
    }

    const { data, error } = await query;

    if (error) throw error;

    const reportData = data.map(payment => {
      const student = payment.student_tuitions?.students;
      const fullName = student ? [
        student.first_name,
        student.middle_name,
        student.last_name,
        student.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' ') : 'Estudiante no encontrado';

      const gradeInfo = payment.student_tuitions?.school_levels;
      const discount = payment.student_tuitions?.discount;

      // Calcular monto con descuento
      const originalAmount = parseFloat(payment.payment_amount) || 0;
      const discountPercent = discount?.percent || 0;
      const discountAmount = originalAmount * (discountPercent / 100);
      const finalAmount = originalAmount - discountAmount;

      return {
        paymentId: payment.paymentid,
        studentName: fullName,
        grade: gradeInfo ? `${gradeInfo.grade} - ${gradeInfo.level}` : 'N/A',
        paymentDate: payment.payment_date,
        originalAmount,
        discountType: discount?.type || 'Ninguno',
        discountPercent,
        discountAmount,
        finalAmount,
        status: payment.status ? 'Pagado' : 'Pendiente',
        months: payment.months,
        year: new Date(payment.payment_date).getFullYear(),
        month: new Date(payment.payment_date).getMonth() + 1
      };
    });

    // Calcular totales
    const totals = {
      totalPayments: reportData.length,
      totalAmount: reportData.reduce((sum, p) => sum + p.finalAmount, 0),
      totalDiscount: reportData.reduce((sum, p) => sum + p.discountAmount, 0),
      paidCount: reportData.filter(p => p.status === 'Pagado').length,
      pendingCount: reportData.filter(p => p.status === 'Pendiente').length
    };

    console.log('✅ Reporte de pagos generado exitosamente');
    return { payments: reportData, totals };

  } catch (error) {
    console.error('❌ Error en getPaymentsReport:', error);
    throw error;
  }
}

// --- REPORTE DE DEUDORES ---
export async function getDebtorsReport(filters = {}) {
  try {
    console.log('🔍 getDebtorsReport llamado con:', filters);

    const { format = 'json' } = filters;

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
        student_tuitions!inner(
          student_tuitionid,
          studentid,
          students!inner(
            studentid,
            first_name,
            middle_name,
            last_name,
            second_last_name,
            phone_number
          ),
          school_levels!inner(
            grade,
            level
          ),
          tuitionid,
          tuitions!inner(
            tuitionid,
            tuition_fee,
            forniture,
            technology,
            library,
            school_ensurance
          )
        )
      `)
      .or('status.is.null,status.eq.false')
      .order('date', { ascending: false });

    if (error) throw error;

    const reportData = data.map(debtor => {
      const student = debtor.student_tuitions?.students;
      const fullName = student ? [
        student.first_name,
        student.middle_name,
        student.last_name,
        student.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' ') : 'Estudiante no encontrado';

      const gradeInfo = debtor.student_tuitions?.school_levels;
      const tuitionInfo = debtor.student_tuitions?.tuitions;

      // Calcular deudas
      const debts = {
        tuition: parseFloat(debtor.tuition_fee_amount) || 0,
        forniture: parseFloat(debtor.forniture_amount) || 0,
        technology: parseFloat(debtor.technology_amount) || 0,
        library: parseFloat(debtor.library_amount) || 0,
        schoolEnsurence: parseFloat(debtor.school_ensurence_amount) || 0
      };

      const totalDebt = Object.values(debts).reduce((sum, amount) => sum + amount, 0);

      // Montos originales esperados
      const expectedAmounts = {
        tuition: parseFloat(tuitionInfo?.tuition_fee) || 0,
        forniture: parseFloat(tuitionInfo?.forniture) || 0,
        technology: parseFloat(tuitionInfo?.technology) || 0,
        library: parseFloat(tuitionInfo?.library) || 0,
        schoolEnsurence: parseFloat(tuitionInfo?.school_ensurance) || 0
      };

      const totalExpected = Object.values(expectedAmounts).reduce((sum, amount) => sum + amount, 0);

      return {
        debtorId: debtor.debtorid,
        studentName: fullName,
        studentPhone: student?.phone_number || 'N/A',
        grade: gradeInfo ? `${gradeInfo.grade} - ${gradeInfo.level}` : 'N/A',
        debtDate: debtor.date,
        payday: debtor.payday,
        status: debtor.status ? 'Pagado' : 'Pendiente',
        debts,
        expectedAmounts,
        totalDebt,
        totalExpected,
        debtPercentage: totalExpected > 0 ? ((totalDebt / totalExpected) * 100).toFixed(1) + '%' : 'N/A',
        daysOverdue: debtor.payday ? 
          Math.max(0, Math.floor((new Date() - new Date(debtor.payday)) / (1000 * 60 * 60 * 24))) : 0
      };
    });

    // Calcular totales generales
    const totals = {
      totalDebtors: reportData.length,
      totalDebtAmount: reportData.reduce((sum, d) => sum + d.totalDebt, 0),
      totalExpectedAmount: reportData.reduce((sum, d) => sum + d.totalExpected, 0),
      averageDebt: reportData.length > 0 ? 
        reportData.reduce((sum, d) => sum + d.totalDebt, 0) / reportData.length : 0
    };

    console.log('✅ Reporte de deudores generado exitosamente');
    return { debtors: reportData, totals };

  } catch (error) {
    console.error('❌ Error en getDebtorsReport:', error);
    throw error;
  }
}
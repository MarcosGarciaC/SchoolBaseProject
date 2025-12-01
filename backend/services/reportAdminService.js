import supabase from '../config/db.js'

// --- REPORTE DE BOLETINES 
export async function getGradeReports(filters = {}) {
  try {
    console.log('🔍 getGradeReports llamado con:', filters);
    
    const { studentId, grade, year, format = 'json' } = filters;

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

    if (studentId) {
      tuitionQuery = tuitionQuery.eq('studentid', studentId);
      console.log('🎯 Filtro studentId aplicado:', studentId);
    }

    // Filtrar por grado
    if (grade) {
      console.log('🎯 Buscando school_levels para grado:', grade);
      
      const { data: schoolLevelsData, error: schoolLevelsError } = await supabase
        .from('school_levels')
        .select('school_levelid, grade, level')
        .eq('grade', grade.trim());

      if (schoolLevelsError) {
        console.error('❌ Error obteniendo school_levels:', schoolLevelsError);
        throw schoolLevelsError;
      }

      console.log('📋 SchoolLevels encontrados:', schoolLevelsData);

      if (schoolLevelsData && schoolLevelsData.length > 0) {
        const schoolLevelIds = schoolLevelsData.map(sl => sl.school_levelid);
        tuitionQuery = tuitionQuery.in('school_levelid', schoolLevelIds);
        console.log('✅ Filtro grade aplicado:', grade, 'SchoolLevelIDs:', schoolLevelIds);
      } else {
        console.log('⚠️ No se encontraron school_levels para el grado:', grade);
        return {
          grade: grade || 'Todos los grados',
          year: year || new Date().getFullYear().toString(),
          subjects: [],
          partials: ['I P', 'II P', 'III P', 'IV P'],
          totalStudents: 0,
          reportData: [],
          generatedDate: new Date().toLocaleDateString('es-ES'),
          message: `No se encontró el grado: ${grade} en el sistema`
        };
      }
    }

    // Filtrar por año
    if (year) {
      tuitionQuery = tuitionQuery.gte('tuition_date', `${year}-01-01`)
                 .lte('tuition_date', `${year}-12-31`);
      console.log('🎯 Filtro year aplicado:', year);
    }

    const { data: tuitionData, error: tuitionError } = await tuitionQuery;

    if (tuitionError) {
      console.error('❌ Error en consulta de matrículas:', tuitionError);
      throw tuitionError;
    }
    
    console.log('📊 Matrículas encontradas después de filtros:', tuitionData?.length || 0);

    if (!tuitionData || tuitionData.length === 0) {
      console.log('ℹ️ No se encontraron matrículas con los filtros aplicados');
      return {
        grade: grade || 'Todos los grados',
        year: year || new Date().getFullYear().toString(),
        subjects: [],
        partials: ['I P', 'II P', 'III P', 'IV P'],
        totalStudents: 0,
        reportData: [],
        generatedDate: new Date().toLocaleDateString('es-ES'),
        message: 'No se encontraron estudiantes matriculados con los filtros aplicados'
      };
    }

    const studentTuitionIds = tuitionData.map(t => t.student_tuitionid);
    const studentIds = [...new Set(tuitionData.map(t => t.studentid))];

    console.log('📝 StudentTuitionIDs:', studentTuitionIds);
    console.log('👥 StudentIDs:', studentIds);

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

    if (studentsError) {
      console.error('❌ Error en consulta de estudiantes:', studentsError);
      throw studentsError;
    }

    console.log('👤 Estudiantes encontrados:', studentsData?.length || 0);

    const schoolLevelId = tuitionData[0]?.school_levels?.school_levelid;
    
    if (!schoolLevelId) {
      console.log('❌ No se pudo obtener school_levelid');
      throw new Error('No se pudo identificar el nivel escolar');
    }

    console.log('🎯 Usando school_levelid:', schoolLevelId);

    // OBTENER TODAS LAS NOTAS - INCLUYENDO LAS DE evaluative_cut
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
          class_name,
          class_description
        )
      `)
      .in('student_tuitionid', studentTuitionIds)
      .not('grade', 'is', null)
      .order('evaluative_cut', { ascending: true });

    if (gradesError) {
      console.error('❌ Error en consulta de notas:', gradesError);
      throw gradesError;
    }

    console.log('📊 Notas encontradas:', gradesData?.length || 0);

    // OBTENER NOTAS DE evaluative_cut (PARCIALES)
    const { data: evaluativeCutData, error: evaluativeCutError } = await supabase
      .from('evaluative_cut')
      .select(`
        evaluative_cutid,
        student_tuitionid,
        level_classesid,
        evaluative_cut,
        grade,
        level_classes (
          level_classesid,
          class_name
        )
      `)
      .in('student_tuitionid', studentTuitionIds);

    if (evaluativeCutError) {
      console.error('❌ Error en consulta de evaluative_cut:', evaluativeCutError);
      throw evaluativeCutError;
    }

    console.log('📊 Notas de evaluative_cut encontradas:', evaluativeCutData?.length || 0);

    // COMBINAR AMBAS FUENTES DE NOTAS
    const allGradesData = [...gradesData || [], ...evaluativeCutData?.map(ec => ({
      gradeid: ec.evaluative_cutid,
      student_tuitionid: ec.student_tuitionid,
      evaluation_type: 'Parcial',
      grade: ec.grade,
      grade_max: 100, // Asumir escala de 100 para evaluative_cut
      evaluative_cut: ec.evaluative_cut,
      level_classes: ec.level_classes
    })) || []];

    console.log('📊 Total de notas combinadas:', allGradesData.length);

    const validGrades = allGradesData.filter(grade => grade.level_classes?.class_name);
    const uniqueSubjects = [...new Set(validGrades.map(grade => grade.level_classes.class_name))].sort();

    console.log('📚 Materias únicas encontradas:', uniqueSubjects);

    const standardPartials = ['I P', 'II P', 'III P', 'IV P'];

    const reportData = tuitionData.map(tuition => {
      const student = studentsData.find(s => s.studentid === tuition.studentid);
      
      if (!student) {
        console.warn(`⚠️ No se encontró estudiante para studentid: ${tuition.studentid}`);
        return null;
      }

      const fullName = [
        student.first_name,
        student.middle_name,
        student.last_name,
        student.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' ');

      const currentGrade = tuition.school_levels;

      const studentGrades = allGradesData.filter(grade => 
        grade.student_tuitionid === tuition.student_tuitionid
      ) || [];

      console.log(`📝 Estudiante ${fullName}: ${studentGrades.length} notas encontradas`);

      const studentSubjects = [];

      uniqueSubjects.forEach(subject => {
        const subjectData = {
          subjectName: subject,
          partials: {},
          annualAverage: 0
        };

        // Inicializar todos los parciales como '-'
        standardPartials.forEach(partial => {
          subjectData.partials[partial] = '-';
        });

        const partialAverages = [];

        standardPartials.forEach(partial => {
          const partialNotes = studentGrades.filter(grade => 
            grade.level_classes?.class_name === subject && 
            grade.evaluative_cut === partial
          );

          console.log(`   📊 ${subject} - ${partial}: ${partialNotes.length} notas encontradas`);

          if (partialNotes.length > 0) {
            const validGrades = partialNotes.filter(g => g.grade !== null && !isNaN(parseFloat(g.grade)));
            
            if (validGrades.length > 0) {
              // CALCULO CORREGIDO: Suma directa de puntos, no promedio
              const totalPoints = validGrades.reduce((total, g) => {
                const points = parseFloat(g.grade);
                return total + points;
              }, 0);

              // Para parciales, usar la suma directa en lugar del promedio
              const partialTotal = totalPoints;
              
              subjectData.partials[partial] = Math.round(partialTotal * 100) / 100;
              partialAverages.push(partialTotal);
              
              console.log(`   ➕ ${subject} - ${partial}: Suma = ${partialTotal} (de ${validGrades.length} notas)`);
            }
          }
        });

        // CALCULO CORREGIDO DEL PROMEDIO ANUAL: Promedio de las sumas de parciales
        if (partialAverages.length > 0) {
          const annualAvg = partialAverages.reduce((sum, grade) => sum + grade, 0) / partialAverages.length;
          subjectData.annualAverage = Math.round(annualAvg * 100) / 100;
          console.log(`   📈 ${subject} - Promedio anual: ${subjectData.annualAverage} (de ${partialAverages.length} parciales)`);
        }

        if (partialAverages.length > 0) {
          studentSubjects.push(subjectData);
        }
      });

      // CALCULO CORREGIDO DEL PROMEDIO GENERAL: Promedio de promedios anuales de materias
      const validAnnualAverages = studentSubjects
        .map(subject => subject.annualAverage)
        .filter(avg => avg > 0 && !isNaN(avg));

      const overallAverage = validAnnualAverages.length > 0 
        ? Math.round(validAnnualAverages.reduce((sum, avg) => sum + avg, 0) / validAnnualAverages.length * 100) / 100
        : '-';

      console.log(`   🎯 ${fullName} - Promedio general: ${overallAverage} (de ${validAnnualAverages.length} materias)`);

      return {
        studentId: student.studentid,
        fullName,
        currentGrade: currentGrade ? `${currentGrade.grade} - ${currentGrade.level}` : 'N/A',
        enrollmentYear: tuition.tuition_date ? new Date(tuition.tuition_date).getFullYear() : 'N/A',
        subjects: studentSubjects,
        overallAverage,
        totalSubjects: studentSubjects.length,
        _debug: {
          studentTuitionId: tuition.student_tuitionid,
          totalStudentGrades: studentGrades.length,
          subjectCount: studentSubjects.length,
          validAnnualAveragesCount: validAnnualAverages.length
        }
      };
    }).filter(Boolean);

    const reportWithGradeInfo = {
      grade: grade || 'Todos los grados',
      year: year || new Date().getFullYear().toString(),
      subjects: uniqueSubjects,
      partials: standardPartials,
      totalStudents: reportData.length,
      reportData: reportData,
      generatedDate: new Date().toLocaleDateString('es-ES'),
      message: reportData.length > 0 ? 'Reporte generado exitosamente' : 'No se pudieron procesar los datos',
      calculationMethod: 'Sumatoria directa de puntos por parcial'
    };

    console.log('📋 RESUMEN FINAL - Reporte de boletines (CORREGIDO):');
    console.log(`• Grado: ${reportWithGradeInfo.grade}`);
    console.log(`• Año: ${reportWithGradeInfo.year}`);
    console.log(`• Materias: ${uniqueSubjects.join(', ')}`);
    console.log(`• Parciales: ${standardPartials.join(', ')}`);
    console.log(`• Total estudiantes: ${reportData.length}`);
    console.log(`• Estudiantes con datos: ${reportData.filter(s => s.totalSubjects > 0).length}`);
    console.log(`• Método de cálculo: ${reportWithGradeInfo.calculationMethod}`);
    console.log(`• Mensaje: ${reportWithGradeInfo.message}`);
    
    return reportWithGradeInfo;

  } catch (error) {
    console.error('❌ Error en getGradeReports:', error);
    console.error('🔍 Stack trace:', error.stack);
    throw error;
  }
}

// --- REPORTE DE ESTUDIANTES Y TUTORES CON AÑOS DE MATRÍCULA ---
export async function getStudentsTutorsReport(filters = {}) {
  try {
    console.log('🔍 getStudentsTutorsReport llamado con:', filters);

    const { grade, year, format = 'json' } = filters;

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

    if (grade) {
      console.log('🎯 Buscando school_levels para grado:', grade);
      
      const { data: schoolLevelsData, error: schoolLevelsError } = await supabase
        .from('school_levels')
        .select('school_levelid, grade, level')
        .eq('grade', grade.trim());

      if (schoolLevelsError) {
        console.error('❌ Error obteniendo school_levels:', schoolLevelsError);
        throw schoolLevelsError;
      }

      console.log('📋 SchoolLevels encontrados:', schoolLevelsData);

      if (schoolLevelsData && schoolLevelsData.length > 0) {
        const schoolLevelIds = schoolLevelsData.map(sl => sl.school_levelid);
        tuitionQuery = tuitionQuery.in('school_levelid', schoolLevelIds);
        console.log('✅ Filtro grade aplicado:', grade, 'SchoolLevelIDs:', schoolLevelIds);
      } else {
        console.log('⚠️ No se encontraron school_levels para el grado:', grade);
        return {
          grade: grade || 'Todos los grados',
          year: year || 'Todos los años',
          totalStudents: 0,
          reportData: [],
          generatedDate: new Date().toLocaleDateString('es-ES'),
          message: `No se encontraron estudiantes para el grado: ${grade}`
        };
      }
    }

    if (year) {
      tuitionQuery = tuitionQuery.gte('tuition_date', `${year}-01-01`)
                 .lte('tuition_date', `${year}-12-31`);
      console.log('🎯 Filtro año aplicado:', year);
    }

    tuitionQuery = tuitionQuery.order('tuition_date', { ascending: false });

    const { data: tuitionData, error: tuitionError } = await tuitionQuery;

    if (tuitionError) throw tuitionError;

    console.log('📊 Matrículas encontradas después de filtros:', tuitionData?.length || 0);

    if (!tuitionData || tuitionData.length === 0) {
      console.log('ℹ️ No se encontraron matrículas con los filtros aplicados');
      return {
        grade: grade || 'Todos los grados',
        year: year || 'Todos los años',
        totalStudents: 0,
        reportData: [],
        generatedDate: new Date().toLocaleDateString('es-ES'),
        message: 'No se encontraron matrículas con los filtros aplicados'
      };
    }

    const studentIds = [...new Set(tuitionData.map(t => t.studentid))];
    console.log('👥 StudentIDs después de filtros:', studentIds);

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
      .in('studentid', studentIds)
      .eq('status', true)
      .order('last_name', { ascending: true });

    if (studentsError) throw studentsError;

    console.log('👤 Estudiantes encontrados después de filtros:', studentsData?.length || 0);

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

    const studentsMap = new Map();

    studentsData.forEach(student => {
      const fullName = [
        student.first_name,
        student.middle_name,
        student.last_name,
        student.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' ');

      const studentTuitions = tuitionData?.filter(t => t.studentid === student.studentid) || [];
      const enrollmentYears = [...new Set(
        studentTuitions.map(t => new Date(t.tuition_date).getFullYear())
      )].sort((a, b) => b - a);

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

    const reportWithFilterInfo = {
      grade: grade || 'Todos los grados',
      year: year || 'Todos los años',
      totalStudents: reportData.length,
      reportData: reportData,
      generatedDate: new Date().toLocaleDateString('es-ES')
    };

    console.log('✅ Reporte de estudiantes y tutores generado exitosamente');
    console.log(`• Grado: ${reportWithFilterInfo.grade}`);
    console.log(`• Año: ${reportWithFilterInfo.year}`);
    console.log(`• Total estudiantes: ${reportData.length}`);

    return reportWithFilterInfo;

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

    const fullName = [
      studentData.first_name,
      studentData.middle_name,
      studentData.last_name,
      studentData.second_last_name
    ].filter(Boolean).map(n => n.trim()).join(' ');

    const currentGrade = tuitionData[0]?.school_levels;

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

      const debts = {
        tuition: parseFloat(debtor.tuition_fee_amount) || 0,
        forniture: parseFloat(debtor.forniture_amount) || 0,
        technology: parseFloat(debtor.technology_amount) || 0,
        library: parseFloat(debtor.library_amount) || 0,
        schoolEnsurence: parseFloat(debtor.school_ensurence_amount) || 0
      };

      const totalDebt = Object.values(debts).reduce((sum, amount) => sum + amount, 0);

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

// --- FUNCIÓN DE DIAGNÓSTICO PARA GRADOS ---
export async function diagnoseGradeIssues(grade) {
  try {
    console.log('🔧 Iniciando diagnóstico para grado:', grade);
    
    // 1. Verificar si el grado existe
    const { data: schoolLevels, error: levelsError } = await supabase
      .from('school_levels')
      .select('school_levelid, grade, level')
      .eq('grade', grade.trim());

    if (levelsError) throw levelsError;
    
    if (!schoolLevels || schoolLevels.length === 0) {
      return {
        exists: false,
        message: `El grado ${grade} no existe en la base de datos`
      };
    }

    const schoolLevelIds = schoolLevels.map(sl => sl.school_levelid);
    console.log('📋 SchoolLevelIDs encontrados:', schoolLevelIds);

    // 2. Verificar si hay matrículas para este grado
    const { data: tuitions, error: tuitionError } = await supabase
      .from('student_tuitions')
      .select('student_tuitionid, studentid')
      .in('school_levelid', schoolLevelIds);

    if (tuitionError) throw tuitionError;

    console.log('🎫 Matrículas encontradas:', tuitions?.length || 0);

    if (!tuitions || tuitions.length === 0) {
      return {
        exists: true,
        hasTuitions: false,
        message: `El grado ${grade} existe pero no tiene estudiantes matriculados`
      };
    }

    const studentTuitionIds = tuitions.map(t => t.student_tuitionid);

    // 3. Verificar si hay notas para estas matrículas
    const { data: grades, error: gradesError } = await supabase
      .from('grades')
      .select('gradeid, student_tuitionid, level_classes(class_name)')
      .in('student_tuitionid', studentTuitionIds)
      .not('grade', 'is', null);

    if (gradesError) throw gradesError;

    console.log('📊 Notas encontradas:', grades?.length || 0);

    // 4. Verificar si hay materias asignadas a las notas
    const gradesWithSubjects = grades?.filter(g => g.level_classes?.class_name) || [];
    const uniqueSubjects = [...new Set(gradesWithSubjects.map(g => g.level_classes.class_name))];

    // 5. Verificar level_classes para este grado
    const { data: levelClasses, error: classesError } = await supabase
      .from('level_classes')
      .select('level_classesid, class_name, school_levelid')
      .in('school_levelid', schoolLevelIds);

    if (classesError) throw classesError;

    console.log('📚 Clases definidas para el grado:', levelClasses?.length || 0);

    return {
      exists: true,
      hasTuitions: true,
      totalTuitions: tuitions.length,
      totalGrades: grades?.length || 0,
      gradesWithSubjects: gradesWithSubjects.length,
      gradesWithoutSubjects: (grades?.length || 0) - gradesWithSubjects.length,
      uniqueSubjects: uniqueSubjects,
      definedClasses: levelClasses?.map(lc => lc.class_name) || [],
      definedClassesCount: levelClasses?.length || 0,
      message: `Diagnóstico completado para grado ${grade}`,
      recommendations: [
        grades?.length === 0 ? '• No hay notas registradas para este grado' : null,
        gradesWithSubjects.length === 0 ? '• Las notas no tienen materias asignadas (level_classes es null)' : null,
        levelClasses?.length === 0 ? '• No hay materias/clases definidas para este grado' : null
      ].filter(Boolean)
    };

  } catch (error) {
    console.error('❌ Error en diagnoseGradeIssues:', error);
    throw error;
  }
}
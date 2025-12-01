import supabase from '../config/db.js'

// --- REPORTE DE ASISTENCIAS MEJORADO (con fechas específicas) ---
export async function getAttendanceReport(levelClassId, startDate = null, endDate = null) {
  try {
    console.log('🔍 getAttendanceReport llamado con:', { levelClassId, startDate, endDate });
    
    if (!levelClassId) {
      throw new Error('levelClassId es requerido');
    }

    // Primero obtener información de la clase
    const { data: classData, error: classError } = await supabase
      .from('level_classes')
      .select(`
        level_classesid,
        class_name,
        school_levels (
          school_levelid,
          grade,
          level,
          teacherid,
          teachers (
            first_name,
            middle_name,
            last_name,
            second_last_name
          )
        )
      `)
      .eq('level_classesid', levelClassId)
      .single();

    if (classError) throw classError;
    if (!classData) throw new Error('Clase no encontrada');
    if (!classData.school_levels) throw new Error('No se encontró información del nivel escolar');

    const schoolLevelId = classData.school_levels.school_levelid;
    if (!schoolLevelId) throw new Error('school_levelid no está definido');

    // Obtener estudiantes activos
    const { data: studentsData, error: studentsError } = await supabase
      .from('student_tuitions')
      .select(`
        student_tuitionid,
        studentid,
        students (
          studentid,
          first_name,
          middle_name,
          last_name,
          second_last_name,
          status
        )
      `)
      .eq('school_levelid', schoolLevelId)
      .eq('scholarship', false);

    if (studentsError) throw studentsError;

    const activeStudents = studentsData.filter(item => 
      item.students && item.students.status === true
    );

    // Determinar rango de fechas
    let dateRange = [];
    let dateFilter = {};
    
    if (startDate && endDate) {
      // Validar que las fechas sean válidas y que startDate <= endDate
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      if (start > end) {
        throw new Error('La fecha inicial no puede ser mayor que la fecha final');
      }

      // Generar rango de fechas excluyendo sábados y domingos
      dateRange = generateDateRange(start, end);
      dateFilter = { 
        gte: startDate, 
        lte: endDate 
      };
    } else {
      // Por defecto: último mes
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
      const defaultStartDate = oneMonthAgo.toISOString().split('T')[0];
      const defaultEndDate = new Date().toISOString().split('T')[0];
      
      dateRange = generateDateRange(new Date(defaultStartDate), new Date(defaultEndDate));
      dateFilter = { gte: defaultStartDate };
    }

    // Obtener asistencias
    const studentTuitionIds = activeStudents.map(st => st.student_tuitionid);

    const { data: assistancesData, error: assistancesError } = await supabase
      .from('assistances')
      .select(`
        student_tuitionid,
        assistance_date,
        status
      `)
      .in('student_tuitionid', studentTuitionIds)
      .gte('assistance_date', dateFilter.gte)
      .lte('assistance_date', dateFilter.lte)
      .order('assistance_date', { ascending: true });

    if (assistancesError) throw assistancesError;

    // Procesar datos de asistencia con el nuevo formato
    const reportData = activeStudents.map(studentTuition => {
      const student = studentTuition.students;
      
      const fullName = [
        student.first_name,
        student.middle_name,
        student.last_name,
        student.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' ');

      // Obtener asistencias de este estudiante
      const studentAssistances = assistancesData?.filter(a => 
        a.student_tuitionid === studentTuition.student_tuitionid
      ) || [];

      // Crear objeto con asistencia por fecha
      const attendanceByDate = {};
      dateRange.forEach(date => {
        const assistance = studentAssistances.find(a => a.assistance_date === date);
        attendanceByDate[date] = assistance ? (assistance.status ? 'P' : 'A') : '';
      });

      // Calcular totales
      const presentCount = studentAssistances.filter(a => a.status).length;
      const totalRegistered = studentAssistances.length;
      const attendancePercentage = totalRegistered > 0 ? 
        ((presentCount / totalRegistered) * 100).toFixed(1) : 0;

      return {
        fullName,
        attendanceByDate,
        presentCount,
        totalRegistered,
        attendancePercentage: `${attendancePercentage}%`,
        lastAttendance: studentAssistances[0]?.assistance_date || 'Sin registro'
      };
    });

    // Ordenar alfabéticamente
    reportData.sort((a, b) => a.fullName.localeCompare(b.fullName));

    const classInfo = {
      schoolName: 'Primer Templo Bíblico',
      className: classData.class_name,
      grade: classData.school_levels.grade,
      level: classData.school_levels.level,
      teacherName: [
        classData.school_levels.teachers.first_name,
        classData.school_levels.teachers.middle_name,
        classData.school_levels.teachers.last_name,
        classData.school_levels.teachers.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' '),
      reportPeriod: startDate && endDate 
        ? `Del ${formatDate(startDate)} al ${formatDate(endDate)}`
        : `Último mes (desde ${dateRange[0] || 'N/A'})`,
      totalStudents: reportData.length,
      dateRange: dateRange,
      generatedDate: new Date().toLocaleDateString('es-ES')
    };

    console.log('✅ Reporte de asistencias generado exitosamente');
    return { classInfo, students: reportData };

  } catch (error) {
    console.error('❌ Error en getAttendanceReport:', error);
    throw error;
  }
}

// --- REPORTE DE ASIGNACIONES CORREGIDO ---
export async function getAssignmentGradesReport(levelClassId) {
  try {
    console.log('🔍 getAssignmentGradesReport llamado con levelClassId:', levelClassId);
    
    if (!levelClassId) {
      throw new Error('levelClassId es requerido');
    }

    const { data: classData, error: classError } = await supabase
      .from('level_classes')
      .select(`
        level_classesid,
        class_name,
        school_levels (
          school_levelid,
          grade,
          level,
          teachers (
            first_name,
            middle_name,
            last_name,
            second_last_name
          )
        )
      `)
      .eq('level_classesid', levelClassId)
      .single();

    if (classError) throw classError;
    if (!classData) throw new Error('Clase no encontrada');

    const schoolLevelId = classData.school_levels.school_levelid;

    // Obtener asignaciones
    const { data: assignmentsData, error: assignmentsError } = await supabase
      .from('assignments')
      .select(`
        assignmentid,
        title,
        description,
        max_score,
        semester_cut,
        due_date
      `)
      .eq('level_classesid', levelClassId)
      .order('due_date', { ascending: true });

    if (assignmentsError) throw assignmentsError;

    // Obtener estudiantes activos
    const { data: studentsData, error: studentsError } = await supabase
      .from('student_tuitions')
      .select(`
        student_tuitionid,
        studentid,
        students (
          studentid,
          first_name,
          middle_name,
          last_name,
          second_last_name,
          status
        )
      `)
      .eq('school_levelid', schoolLevelId)
      .eq('scholarship', false);

    if (studentsError) throw studentsError;

    const activeStudents = studentsData.filter(item => 
      item.students && item.students.status === true
    );

    // Obtener calificaciones
    const studentTuitionIds = activeStudents.map(st => st.student_tuitionid);
    const assignmentIds = assignmentsData.map(a => a.assignmentid);
    
    const { data: gradesData, error: gradesError } = await supabase
      .from('grades')
      .select(`
        student_tuitionid,
        assignmentid,
        grade,
        grade_max,
        feedback,
        evaluative_cut
      `)
      .in('student_tuitionid', studentTuitionIds)
      .in('assignmentid', assignmentIds);

    if (gradesError) throw gradesError;

    // Procesar datos - NOTA FINAL COMO SUMATORIA
    const reportData = activeStudents.map(studentTuition => {
      const student = studentTuition.students;
      const studentGrades = gradesData?.filter(g => 
        g.student_tuitionid === studentTuition.student_tuitionid
      ) || [];

      const fullName = [
        student.first_name,
        student.middle_name,
        student.last_name,
        student.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' ');

      // CÁLCULO - NOTA COMO SUMATORIA DIRECTA
      const assignmentScores = {};
      let totalScore = 0;
      let totalMaxScore = 0;
      let assignmentsWithGrades = 0;

      assignmentsData.forEach(assignment => {
        const grade = studentGrades.find(g => g.assignmentid === assignment.assignmentid);
        const score = grade?.grade !== null && grade?.grade !== undefined ? 
          parseFloat(grade.grade) : null;
        const maxScore = parseFloat(assignment.max_score) || 100;
        
        const isValidScore = score !== null && !isNaN(score) && score >= 0;
        const isValidMaxScore = !isNaN(maxScore) && maxScore > 0;
        
        assignmentScores[assignment.assignmentid] = {
          score: isValidScore ? score : null,
          maxScore: isValidMaxScore ? maxScore : 100,
          percentage: (isValidScore && isValidMaxScore) ? 
            ((score / maxScore) * 100).toFixed(1) + '%' : 'N/A',
          evaluativeCut: grade?.evaluative_cut || assignment.semester_cut 
        };

        if (isValidScore && isValidMaxScore) {
          totalScore += score;
          totalMaxScore += maxScore;
          assignmentsWithGrades++;
        }
      });

      // NOTA FINAL COMO SUMATORIA DIRECTA (no porcentaje)
      const finalScore = totalScore;

      return {
        fullName,
        assignmentScores,
        totalScore: totalScore.toFixed(1),
        totalMaxScore: totalMaxScore.toFixed(1),
        finalGrade: finalScore.toFixed(1), // Sumatoria directa, no porcentaje
        numericFinalGrade: finalScore,
        assignmentsCompleted: assignmentsWithGrades,
        totalAssignments: assignmentsData.length
      };
    });

    // Ordenar alfabéticamente
    reportData.sort((a, b) => a.fullName.localeCompare(b.fullName));

    const classInfo = {
      schoolName: 'Primer Templo Bíblico',
      className: classData.class_name,
      grade: classData.school_levels.grade,
      level: classData.school_levels.level,
      teacherName: [
        classData.school_levels.teachers.first_name,
        classData.school_levels.teachers.middle_name,
        classData.school_levels.teachers.last_name,
        classData.school_levels.teachers.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' '),
      totalAssignments: assignmentsData.length,
      totalStudents: reportData.length,
      generatedDate: new Date().toLocaleDateString('es-ES')
    };

    return { 
      classInfo, 
      students: reportData,
      assignments: assignmentsData.map(a => ({
        assignmentid: a.assignmentid,
        title: a.title,
        description: a.description,
        maxScore: a.max_score,
        semester: a.semester_cut,
        dueDate: a.due_date
      }))
    };

  } catch (error) {
    console.error('❌ Error en getAssignmentGradesReport:', error);
    throw error;
  }
}

// --- FUNCIONES AUXILIARES ---

// Generar rango de fechas excluyendo fines de semana
function generateDateRange(startDate, endDate) {
  const dateArray = [];
  const currentDate = new Date(startDate);
  const finalDate = new Date(endDate);

  while (currentDate <= finalDate) {
    const dayOfWeek = currentDate.getDay();
    // Excluir sábado (6) y domingo (0)
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      dateArray.push(currentDate.toISOString().split('T')[0]);
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return dateArray;
}

// Formatear fecha para mostrar
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

// --- REPORTE DE NOTAS PROMEDIO 
export async function getAverageGradesReport(levelClassId, partial = 'all') {
  try {
    console.log('🔍 getAverageGradesReport llamado con:', { levelClassId, partial });
    
    if (!levelClassId) {
      throw new Error('levelClassId es requerido');
    }

    const assignmentReport = await getAssignmentGradesReport(levelClassId);
    
    if (!assignmentReport || !assignmentReport.students) {
      throw new Error('No se pudieron obtener los datos de estudiantes');
    }

    const simplifiedData = assignmentReport.students.map(student => {
      let totalScore = 0;
      let assignmentsWithGrades = 0;
      let hasGrades = false;

      const partialSums = {
        'I P': { total: 0, count: 0 },
        'II P': { total: 0, count: 0 },
        'III P': { total: 0, count: 0 },
        'IV P': { total: 0, count: 0 }
      };

      if (student.assignmentScores) {
        Object.values(student.assignmentScores).forEach(score => {
          const assignmentPartial = score.evaluativeCut || 'I P';

          if (partial === 'all' || assignmentPartial === partial) {
            if (score.score !== null && score.score !== undefined) {
              const numericScore = parseFloat(score.score);
              
              if (partial === 'all') {
                if (partialSums[assignmentPartial]) {
                  partialSums[assignmentPartial].total += numericScore;
                  partialSums[assignmentPartial].count++;
                }
              } else {
                totalScore += numericScore;
                assignmentsWithGrades++;
                hasGrades = true;
              }
            }
          }
        });
      }

      let finalGrade = 'N/A';
      let numericFinalGrade = 0;

      if (partial === 'all') {
        const partialAverages = [];
        
        Object.keys(partialSums).forEach(partialKey => {
          const partialData = partialSums[partialKey];
          if (partialData.count > 0) {
            const partialAverage = partialData.total / partialData.count;
            partialAverages.push(partialAverage);
            hasGrades = true;
          }
        });

        if (partialAverages.length > 0) {

          const averageOfAverages = partialAverages.reduce((sum, avg) => sum + avg, 0) / partialAverages.length;
          finalGrade = averageOfAverages.toFixed(1);
          numericFinalGrade = averageOfAverages;
          assignmentsWithGrades = partialAverages.length;
        }
      } else {

        if (hasGrades) {
          finalGrade = totalScore.toFixed(1);
          numericFinalGrade = totalScore;
        }
      }

      return {
        fullName: student.fullName,
        totalGrade: finalGrade,
        numericGrade: numericFinalGrade,
        assignmentsCompleted: assignmentsWithGrades,
        totalAssignments: student.totalAssignments,
        calculationMethod: partial === 'all' ? 'Promedio de parciales' : 'Suma directa'
      };
    });

    const sortedData = [...simplifiedData].sort((a, b) => 
      a.fullName.localeCompare(b.fullName)
    );

    const partialTitles = {
      'all': 'Todos los Parciales (Promedio)',
      'I P': 'Primer Parcial (I P)',
      'II P': 'Segundo Parcial (II P)', 
      'III P': 'Tercer Parcial (III P)',
      'IV P': 'Cuarto Parcial (IV P)'
    };

    const partialTitle = partialTitles[partial] || 'Todos los Parciales (Promedio)';

    console.log('📊 Reporte de notas promedio (con filtro parcial):', {
      totalEstudiantes: sortedData.length,
      parcial: partial,
      estudiantesConNotas: sortedData.filter(s => s.totalGrade !== 'N/A').length,
      metodoCalculo: partial === 'all' ? 'Promedio de parciales' : 'Suma directa'
    });

    return {
      classInfo: {
        ...assignmentReport.classInfo,
        partial: partialTitle
      },
      students: sortedData,
      reportType: 'notas-promedio',
      partial: partial,
      partialTitle: partialTitle,
      calculationMethod: partial === 'all' ? 'Promedio de parciales' : 'Suma directa',
      order: 'alphabetical',
      columns: ['Nombre', 'Nota Total']
    };

  } catch (error) {
    console.error('❌ Error en getAverageGradesReport:', error);
    throw error;
  }
}

// --- REPORTE DE MEJORES ESTUDIANTES 
export async function getTopStudentsReport(levelClassId, topCount = 10, partial = 'all') {
  try {
    console.log('🔍 getTopStudentsReport llamado con:', { levelClassId, topCount, partial });
    
    if (!levelClassId) {
      throw new Error('levelClassId es requerido');
    }

    const averageReport = await getAverageGradesReport(levelClassId, partial);
    
    if (!averageReport || !averageReport.students) {
      throw new Error('No se pudieron obtener los datos de promedios');
    }

    const studentsWithValidGrades = averageReport.students
      .filter(student => student.totalGrade !== 'N/A' && student.numericGrade > 0);

    const sortedByGrade = [...studentsWithValidGrades].sort((a, b) => 
      b.numericGrade - a.numericGrade
    );

    const topStudents = sortedByGrade.slice(0, topCount);

    const criteriaTitles = {
      'all': 'Mejores estudiantes por promedio de todos los parciales',
      'I P': 'Mejores estudiantes - Primer Parcial (I P)',
      'II P': 'Mejores estudiantes - Segundo Parcial (II P)',
      'III P': 'Mejores estudiantes - Tercer Parcial (III P)', 
      'IV P': 'Mejores estudiantes - Cuarto Parcial (IV P)'
    };

    const criteria = criteriaTitles[partial] || criteriaTitles['all'];

    console.log('🏆 Reporte de mejores estudiantes (con filtro parcial):', {
      totalEnRanking: topStudents.length,
      parcial: partial,
      metodoCalculo: averageReport.calculationMethod,
      rangoNotas: topStudents.length > 0 ? 
        `${topStudents[topStudents.length - 1].numericGrade.toFixed(1)} - ${topStudents[0].numericGrade.toFixed(1)}` : 'N/A'
    });

    return {
      classInfo: averageReport.classInfo,
      students: topStudents.map((student, index) => ({
        fullName: student.fullName,
        totalGrade: student.totalGrade,
        position: index + 1,
        numericGrade: student.numericGrade,
        assignmentsCompleted: student.assignmentsCompleted,
        totalAssignments: student.totalAssignments
      })),
      criteria: criteria,
      topCount: topCount,
      actualCount: topStudents.length,
      reportType: 'mejores-estudiantes',
      partial: partial,
      partialTitle: averageReport.partialTitle,
      calculationMethod: averageReport.calculationMethod,
      order: 'by-total-grade-desc',
      columns: ['Nombre', 'Nota Total']
    };

  } catch (error) {
    console.error('❌ Error en getTopStudentsReport:', error);
    throw error;
  }
}
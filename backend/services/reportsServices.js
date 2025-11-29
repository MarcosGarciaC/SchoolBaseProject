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

// --- REPORTE DE ASIGNACIONES MEJORADO ---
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
    if (!classData.school_levels) throw new Error('No se encontró información del nivel escolar');

    const schoolLevelId = classData.school_levels.school_levelid;
    if (!schoolLevelId) throw new Error('school_levelid no está definido');

    // Obtener asignaciones de esta clase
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
        feedback
      `)
      .in('student_tuitionid', studentTuitionIds)
      .in('assignmentid', assignmentIds);

    if (gradesError) throw gradesError;

    // Procesar datos con el nuevo formato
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

      // Calcular notas por asignación y total
      const assignmentScores = {};
      let totalScore = 0;
      let totalMaxScore = 0;

      assignmentsData.forEach(assignment => {
        const grade = studentGrades.find(g => g.assignmentid === assignment.assignmentid);
        const score = grade?.grade || null;
        const maxScore = assignment.max_score;
        
        assignmentScores[assignment.assignmentid] = {
          score: score,
          maxScore: maxScore,
          percentage: score !== null ? ((score / maxScore) * 100).toFixed(1) + '%' : 'N/A'
        };

        if (score !== null) {
          totalScore += parseFloat(score);
          totalMaxScore += parseFloat(maxScore);
        }
      });

      const finalGrade = totalMaxScore > 0 ? (totalScore / totalMaxScore * 100).toFixed(1) : 0;

      return {
        fullName,
        assignmentScores,
        totalScore: totalScore.toFixed(1),
        totalMaxScore: totalMaxScore.toFixed(1),
        finalGrade: `${finalGrade}%`,
        assignmentsCompleted: studentGrades.length,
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

// --- REPORTE DE NOTAS PROMEDIO (SIMPLIFICADO - 2 COLUMNAS) ---
export async function getAverageGradesReport(levelClassId) {
  try {
    console.log('🔍 getAverageGradesReport llamado con levelClassId:', levelClassId);
    
    if (!levelClassId) {
      throw new Error('levelClassId es requerido');
    }

    // Obtener el reporte completo de asignaciones
    const assignmentReport = await getAssignmentGradesReport(levelClassId);
    
    if (!assignmentReport || !assignmentReport.students) {
      throw new Error('No se pudieron obtener los datos de estudiantes');
    }

    // Procesar datos para promedios - SOLO 2 COLUMNAS
    const simplifiedData = assignmentReport.students.map(student => {
      // Calcular la nota total sumando todas las asignaciones
      let totalGrade = 0;
      let hasGrades = false;

      if (student.assignmentScores) {
        Object.values(student.assignmentScores).forEach(score => {
          if (score.score !== null && score.score !== undefined) {
            totalGrade += parseFloat(score.score);
            hasGrades = true;
          }
        });
      }

      return {
        fullName: student.fullName,
        totalGrade: hasGrades ? totalGrade.toFixed(1) : 'N/A',
        numericGrade: hasGrades ? totalGrade : 0 // Para ordenamiento
      };
    });

    // ORDENAR POR NOMBRE (ALFABÉTICO) - SOLO 2 COLUMNAS
    const sortedData = [...simplifiedData].sort((a, b) => 
      a.fullName.localeCompare(b.fullName)
    );

    console.log('📊 Reporte de notas promedio (simplificado):', {
      totalEstudiantes: sortedData.length,
      columnas: ['Nombre', 'Nota Total'],
      orden: 'alfabético por nombre'
    });

    return {
      classInfo: assignmentReport.classInfo,
      students: sortedData,
      reportType: 'notas-promedio',
      order: 'alphabetical',
      columns: ['Nombre', 'Nota Total']
    };

  } catch (error) {
    console.error('❌ Error en getAverageGradesReport:', error);
    throw error;
  }
}

// --- REPORTE DE MEJORES ESTUDIANTES (SIMPLIFICADO - 2 COLUMNAS) ---
export async function getTopStudentsReport(levelClassId, topCount = 10) {
  try {
    console.log('🔍 getTopStudentsReport llamado con levelClassId:', levelClassId);
    
    if (!levelClassId) {
      throw new Error('levelClassId es requerido');
    }

    // Obtener el reporte de promedios
    const averageReport = await getAverageGradesReport(levelClassId);
    
    if (!averageReport || !averageReport.students) {
      throw new Error('No se pudieron obtener los datos de promedios');
    }

    // Filtrar solo estudiantes con notas válidas y ordenar por nota (mayor a menor)
    const studentsWithValidGrades = averageReport.students
      .filter(student => student.totalGrade !== 'N/A' && student.numericGrade > 0);

    // ORDENAR POR NOTA TOTAL (MAYOR A MENOR) - SOLO 2 COLUMNAS
    const sortedByGrade = [...studentsWithValidGrades].sort((a, b) => 
      b.numericGrade - a.numericGrade  // Orden descendente
    );

    // Tomar los mejores (hasta topCount, o todos si hay menos)
    const topStudents = sortedByGrade.slice(0, topCount);

    console.log('🏆 Reporte de mejores estudiantes (simplificado):', {
      totalEnRanking: topStudents.length,
      columnas: ['Nombre', 'Nota Total'],
      orden: 'descendente por nota total',
      rangoNotas: topStudents.length > 0 ? 
        `${topStudents[topStudents.length - 1].numericGrade.toFixed(1)} - ${topStudents[0].numericGrade.toFixed(1)}` : 'N/A'
    });

    return {
      classInfo: averageReport.classInfo,
      students: topStudents.map((student, index) => ({
        fullName: student.fullName,
        totalGrade: student.totalGrade,
        position: index + 1,
        numericGrade: student.numericGrade
      })),
      criteria: 'Mejores estudiantes por nota total',
      topCount: topCount,
      actualCount: topStudents.length,
      reportType: 'mejores-estudiantes',
      order: 'by-total-grade-desc',
      columns: ['Nombre', 'Nota Total']
    };

  } catch (error) {
    console.error('❌ Error en getTopStudentsReport:', error);
    throw error;
  }
}
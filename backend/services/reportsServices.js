import supabase from '../config/db.js'

// --- REPORTE DE ASISTENCIAS ---
export async function getAttendanceReport(levelClassId) {
  try {
    console.log('🔍 getAttendanceReport llamado con levelClassId:', levelClassId);
    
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

    if (classError) {
      console.error('❌ Error en consulta de clase:', classError);
      throw classError;
    }

    if (!classData) {
      throw new Error('Clase no encontrada');
    }

    if (!classData.school_levels) {
      throw new Error('No se encontró información del nivel escolar para esta clase');
    }

    const schoolLevelId = classData.school_levels.school_levelid;
    
    if (!schoolLevelId) {
      throw new Error('school_levelid no está definido en los datos de la clase');
    }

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

    if (studentsError) {
      console.error('❌ Error en consulta de estudiantes:', studentsError);
      throw studentsError;
    }

    const activeStudents = studentsData.filter(item => 
      item.students && item.students.status === true
    );

    // Obtener asistencias del último mes
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    const formattedDate = oneMonthAgo.toISOString().split('T')[0];

    const studentTuitionIds = activeStudents.map(st => st.student_tuitionid);

    const { data: assistancesData, error: assistancesError } = await supabase
      .from('assistances')
      .select(`
        student_tuitionid,
        assistance_date,
        status
      `)
      .in('student_tuitionid', studentTuitionIds)
      .gte('assistance_date', formattedDate)
      .order('assistance_date', { ascending: false });

    if (assistancesError) {
      console.error('❌ Error en consulta de asistencias:', assistancesError);
      throw assistancesError;
    }

    // Procesar datos de asistencia
    const reportData = activeStudents.map(studentTuition => {
      const student = studentTuition.students;
      const studentAssistances = assistancesData?.filter(a => 
        a.student_tuitionid === studentTuition.student_tuitionid
      ) || [];

      const totalAssistances = studentAssistances.length;
      const presentAssistances = studentAssistances.filter(a => a.status).length;
      const absenceCount = totalAssistances - presentAssistances;
      const attendancePercentage = totalAssistances > 0 ? 
        ((presentAssistances / totalAssistances) * 100).toFixed(1) : 0;

      const fullName = [
        student.first_name,
        student.middle_name,
        student.last_name,
        student.second_last_name
      ].filter(Boolean).map(n => n.trim()).join(' ');

      return {
        fullName,
        totalAssistances,
        presentAssistances,
        absenceCount,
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
      reportPeriod: `Último mes (desde ${formattedDate})`,
      totalStudents: reportData.length,
      generatedDate: new Date().toLocaleDateString('es-ES')
    };

    console.log('✅ Reporte de asistencias generado exitosamente');
    return { classInfo, students: reportData };

  } catch (error) {
    console.error('❌ Error en getAttendanceReport:', error);
    throw error;
  }
}

// --- REPORTE DE NOTAS POR ASIGNACIONES ---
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
        semester_cut
      `)
      .eq('level_classesid', levelClassId)
      .order('due_date', { ascending: false });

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

    // Procesar datos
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

      // Calcular promedio
      const validGrades = studentGrades.filter(g => g.grade !== null);
      const averageGrade = validGrades.length > 0 ? 
        (validGrades.reduce((sum, g) => sum + parseFloat(g.grade), 0) / validGrades.length).toFixed(1) : 'N/A';

      // Notas por asignación
      const assignmentGrades = assignmentsData.map(assignment => {
        const grade = studentGrades.find(g => g.assignmentid === assignment.assignmentid);
        return {
          assignment: assignment.title,
          grade: grade?.grade || 'N/A',
          maxScore: assignment.max_score,
          percentage: grade?.grade ? ((grade.grade / assignment.max_score) * 100).toFixed(1) + '%' : 'N/A'
        };
      });

      return {
        fullName,
        averageGrade,
        totalAssignments: assignmentsData.length,
        completedAssignments: validGrades.length,
        assignmentGrades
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
        title: a.title,
        description: a.description,
        maxScore: a.max_score,
        semester: a.semester_cut
      }))
    };

  } catch (error) {
    console.error('❌ Error en getAssignmentGradesReport:', error);
    throw error;
  }
}

// --- REPORTE DE NOTAS PROMEDIO ---
export async function getAverageGradesReport(levelClassId) {
  try {
    console.log('🔍 getAverageGradesReport llamado con levelClassId:', levelClassId);
    
    if (!levelClassId) {
      throw new Error('levelClassId es requerido');
    }

    const assignmentReport = await getAssignmentGradesReport(levelClassId);
    
    // Simplificar para solo promedios
    const simplifiedData = assignmentReport.students.map(student => ({
      fullName: student.fullName,
      averageGrade: student.averageGrade,
      completedAssignments: student.completedAssignments,
      totalAssignments: student.totalAssignments,
      completionRate: student.totalAssignments > 0 ? 
        ((student.completedAssignments / student.totalAssignments) * 100).toFixed(1) + '%' : '0%'
    }));

    // Ordenar por promedio (mayor a menor)
    simplifiedData.sort((a, b) => {
      if (a.averageGrade === 'N/A') return 1;
      if (b.averageGrade === 'N/A') return -1;
      return parseFloat(b.averageGrade) - parseFloat(a.averageGrade);
    });

    return {
      classInfo: assignmentReport.classInfo,
      students: simplifiedData
    };

  } catch (error) {
    console.error('❌ Error en getAverageGradesReport:', error);
    throw error;
  }
}

// --- REPORTE DE MEJORES ESTUDIANTES ---
export async function getTopStudentsReport(levelClassId, topCount = 10) {
  try {
    console.log('🔍 getTopStudentsReport llamado con levelClassId:', levelClassId);
    
    if (!levelClassId) {
      throw new Error('levelClassId es requerido');
    }

    const averageReport = await getAverageGradesReport(levelClassId);
    
    // Filtrar solo estudiantes con promedio válido y tomar los mejores
    const topStudents = averageReport.students
      .filter(student => student.averageGrade !== 'N/A')
      .slice(0, topCount);

    return {
      classInfo: averageReport.classInfo,
      students: topStudents,
      criteria: 'Mejores promedios académicos'
    };

  } catch (error) {
    console.error('❌ Error en getTopStudentsReport:', error);
    throw error;
  }
}
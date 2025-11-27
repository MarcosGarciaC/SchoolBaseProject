import {
  getAllTeachers,
  getTeacherById,
  addTeacher,
  updateTeacher,
  deleteTeacher,
  getTeachersReport,
  getTeachersReportById, 
  getTeacherClasses, 
  countTeacher,
  getAttendanceReport,
  getAssignmentGradesReport,
  getAverageGradesReport,
  getTopStudentsReport
} from '../services/teachersServices.js'

// Importar supabase para usar en getTeacherClassesByUserId
import supabase from '../config/db.js'

export async function getTeachers(req, res) {
  try {
    const data = await getAllTeachers()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function getTeacher(req, res) {
  try {
    const data = await getTeacherById(req.params.id)
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function createTeacher(req, res) {
  try {
    const teacherData = req.body; // first_name, last_name, email, etc.
    const file = req.file; // la imagen enviada desde frontend

    const data = await addTeacher(teacherData, file);

    res.status(201).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}

export async function editTeacher(req, res) {
  try {
    const { id } = req.params;
    const data = await updateTeacher(id, req.body, req.file);
  } catch (error) {
    console.error('editTeacher error:', error);
    res.status(500).json({ error: error.message });
  }
}

export async function removeTeacher(req, res) {
  try {
    await deleteTeacher(req.params.id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Controlador para el reporte de maestros
export async function getReportTeachers(req, res) {
  try {
    const data = await getTeachersReport()
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Controlador para obtener el reporte del maestro guía de un school_level específico
export async function getReportTeacherById(req, res) {
  try {
    const { schoolLevelId } = req.params
    const data = await getTeachersReportById(schoolLevelId)
    if (!data) {
      return res.status(404).json({ error: 'Teacher report not found for the given schoolLevelId' })
    }
    res.json(data)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export async function getTeacherClassesByUserId(req, res) {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    // Primero, obtener el teacherId desde el userId
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('teacherid')
      .eq('userid', userId)
      .single();

    if (userError || !userData) {
      return res.status(404).json({ error: 'User not found or not a teacher' });
    }

    const teacherId = userData.teacherid;
    
    if (!teacherId) {
      return res.status(400).json({ error: 'User is not associated with a teacher' });
    }

    // Obtener las clases del profesor - usar la función del servicio
    const classes = await getTeacherClasses(teacherId);
    res.json({ classes });
    
  } catch (error) {
    console.error('Error in getTeacherClassesByUserId:', error);
    res.status(500).json({ error: error.message });
  }
}

export async function countTeacherController(req, res) {
  try {
    const result = await countTeacher();

    return res.status(200).json({
      success: true,
      message: "Conteo de maestros por género obtenido correctamente.",
      data: result
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error al obtener el conteo de maestros por género.",
      error: error.message
    });
  }
}

import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';

// Reporte de Asistencias
export async function generateAttendanceReport(req, res) {
  try {
    const { levelClassId, format } = req.params;
    
    console.log('🎯 generateAttendanceReport llamado con:', { levelClassId, format });
    
    if (!levelClassId) {
      return res.status(400).json({ 
        success: false, 
        error: 'levelClassId es requerido' 
      });
    }

    const reportData = await getAttendanceReport(levelClassId);
    
    if (format === 'excel') {
      await generateAttendanceExcel(reportData, res);
      // NO llamar res.end() aquí - la función Excel ya maneja la respuesta
    } else if (format === 'pdf') {
      await generateAttendancePDF(reportData, res);
      // NO llamar res.end() aquí - la función PDF ya maneja la respuesta
    } else {
      return res.status(400).json({ 
        success: false, 
        error: 'Formato no válido' 
      });
    }

  } catch (error) {
    console.error('❌ Error en generateAttendanceReport:', error);
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Error al generar el reporte de asistencias: ' + error.message 
      });
    }
  }
}

// Reporte de Notas por Asignaciones
export async function generateAssignmentGradesReport(req, res) {
  try {
    const { levelClassId, format } = req.params;
    
    console.log('🎯 generateAssignmentGradesReport llamado con:', { levelClassId, format });
    
    if (!levelClassId) {
      return res.status(400).json({ 
        success: false, 
        error: 'levelClassId es requerido' 
      });
    }

    const reportData = await getAssignmentGradesReport(levelClassId);
    
    if (format === 'excel') {
      await generateAssignmentGradesExcel(reportData, res);
    } else if (format === 'pdf') {
      await generateAssignmentGradesPDF(reportData, res);
    } else {
      return res.status(400).json({ 
        success: false, 
        error: 'Formato no válido' 
      });
    }

  } catch (error) {
    console.error('❌ Error en generateAssignmentGradesReport:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error al generar el reporte de notas: ' + error.message 
    });
  }
}

// Reporte de Notas Promedio
export async function generateAverageGradesReport(req, res) {
  try {
    const { levelClassId, format } = req.params;
    
    console.log('🎯 generateAverageGradesReport llamado con:', { levelClassId, format });
    
    if (!levelClassId) {
      return res.status(400).json({ 
        success: false, 
        error: 'levelClassId es requerido' 
      });
    }

    const reportData = await getAverageGradesReport(levelClassId);
    
    if (format === 'excel') {
      await generateAverageGradesExcel(reportData, res);
    } else if (format === 'pdf') {
      await generateAverageGradesPDF(reportData, res);
    } else {
      return res.status(400).json({ 
        success: false, 
        error: 'Formato no válido' 
      });
    }

  } catch (error) {
    console.error('❌ Error en generateAverageGradesReport:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error al generar el reporte de promedios: ' + error.message 
    });
  }
}

// Reporte de Mejores Estudiantes
export async function generateTopStudentsReport(req, res) {
  try {
    const { levelClassId, format } = req.params;
    
    console.log('🎯 generateTopStudentsReport llamado con:', { levelClassId, format });
    
    if (!levelClassId) {
      return res.status(400).json({ 
        success: false, 
        error: 'levelClassId es requerido' 
      });
    }

    const reportData = await getTopStudentsReport(levelClassId);
    
    if (format === 'excel') {
      await generateTopStudentsExcel(reportData, res);
    } else if (format === 'pdf') {
      await generateTopStudentsPDF(reportData, res);
    } else {
      return res.status(400).json({ 
        success: false, 
        error: 'Formato no válido' 
      });
    }

  } catch (error) {
    console.error('❌ Error en generateTopStudentsReport:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Error al generar el reporte de mejores estudiantes: ' + error.message 
    });
  }
}

// --- FUNCIONES DE GENERACIÓN EXCEL Y PDF ---
async function generateAttendanceExcel(reportData, res) {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Asistencias');

    // Información de la clase
    worksheet.mergeCells('A1:F1');
    worksheet.getCell('A1').value = 'PRIMER TEMPLO BÍBLICO - REPORTE DE ASISTENCIAS';
    worksheet.getCell('A1').font = { bold: true, size: 16 };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A2:F2');
    worksheet.getCell('A2').value = `Clase: ${reportData.classInfo.className}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A3:F3');
    worksheet.getCell('A3').value = `Grado: ${reportData.classInfo.grade} - Nivel: ${reportData.classInfo.level}`;
    worksheet.getCell('A3').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A4:F4');
    worksheet.getCell('A4').value = `Profesor: ${reportData.classInfo.teacherName}`;
    worksheet.getCell('A4').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A5:F5');
    worksheet.getCell('A5').value = `Período: ${reportData.classInfo.reportPeriod}`;
    worksheet.getCell('A5').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A6:F6');
    worksheet.getCell('A6').value = `Total Estudiantes: ${reportData.classInfo.totalStudents}`;
    worksheet.getCell('A6').alignment = { horizontal: 'center' };

    // Espacio
    worksheet.getRow(7).height = 5;

    // Headers
    const headers = ['Nombre Completo', 'Total Asistencias', 'Presente', 'Ausencias', 'Porcentaje Asistencia', 'Última Asistencia'];
    const headerRow = worksheet.getRow(8);
    
    headers.forEach((header, index) => {
      const cell = headerRow.getCell(index + 1);
      cell.value = header;
      cell.font = { bold: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE6E6FA' }};
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });

    // Datos
    reportData.students.forEach((student, rowIndex) => {
      const row = worksheet.getRow(9 + rowIndex);
      const rowData = [
        student.fullName,
        student.totalAssistances,
        student.presentAssistances,
        student.absenceCount,
        student.attendancePercentage,
        student.lastAttendance
      ];
      
      rowData.forEach((value, colIndex) => {
        const cell = row.getCell(colIndex + 1);
        cell.value = value;
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
      });
    });

    // Ajustar columnas
    worksheet.columns = [
      { width: 30 }, // Nombre
      { width: 15 }, // Total Asistencias
      { width: 12 }, // Presente
      { width: 12 }, // Ausencias
      { width: 18 }, // Porcentaje
      { width: 15 }  // Última Asistencia
    ];

    // Configurar headers ANTES de escribir
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="reporte-asistencias-${reportData.classInfo.className}.xlsx"`);
    res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');

    // Escribir el workbook al response
    await workbook.xlsx.write(res);
    
    // NO llamar res.end() - ExcelJS ya maneja el stream

  } catch (error) {
    console.error('❌ Error en generateAttendanceExcel:', error);
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Error al generar Excel: ' + error.message 
      });
    }
  }
}

// REPORTE DE ASISTENCIAS - PDF
async function generateAttendancePDF(reportData, res) {
  const doc = new PDFDocument({ margin: 50 });
  
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="reporte-asistencias-${reportData.classInfo.className}.pdf"`);

  doc.pipe(res);

  // Encabezado
  doc.fontSize(16).font('Helvetica-Bold').text('PRIMER TEMPLO BÍBLICO', { align: 'center' });
  doc.fontSize(14).text('REPORTE DE ASISTENCIAS', { align: 'center' });
  
  doc.moveDown(0.5);
  doc.fontSize(10).font('Helvetica')
     .text(`Clase: ${reportData.classInfo.className}`, { align: 'center' })
     .text(`Grado: ${reportData.classInfo.grade} - Nivel: ${reportData.classInfo.level}`, { align: 'center' })
     .text(`Profesor: ${reportData.classInfo.teacherName}`, { align: 'center' })
     .text(`Período: ${reportData.classInfo.reportPeriod}`, { align: 'center' })
     .text(`Total Estudiantes: ${reportData.classInfo.totalStudents}`, { align: 'center' });

  doc.moveDown(1);

  // Tabla
  let yPosition = doc.y;
  const headers = ['Nombre', 'Total', 'Presente', 'Ausencias', 'Porcentaje'];
  const columnWidths = [150, 50, 50, 50, 60];

  doc.font('Helvetica-Bold').fontSize(8);
  let xPosition = 50;
  headers.forEach((header, i) => {
    doc.text(header, xPosition, yPosition, { width: columnWidths[i], align: 'left' });
    xPosition += columnWidths[i];
  });

  yPosition += 15;
  doc.moveTo(50, yPosition).lineTo(360, yPosition).stroke();

  doc.font('Helvetica').fontSize(7);
  reportData.students.forEach((student, index) => {
    if (yPosition > 700) {
      doc.addPage();
      yPosition = 50;
      doc.font('Helvetica-Bold').fontSize(8);
      xPosition = 50;
      headers.forEach((header, i) => {
        doc.text(header, xPosition, yPosition, { width: columnWidths[i], align: 'left' });
        xPosition += columnWidths[i];
      });
      yPosition += 15;
      doc.moveTo(50, yPosition).lineTo(360, yPosition).stroke();
      doc.font('Helvetica').fontSize(7);
    }

    const rowData = [
      student.fullName,
      student.totalAssistances.toString(),
      student.presentAssistances.toString(),
      student.absenceCount.toString(),
      student.attendancePercentage
    ];

    yPosition += 12;
    xPosition = 50;
    rowData.forEach((cell, i) => {
      doc.text(cell, xPosition, yPosition, { width: columnWidths[i], align: 'left', ellipsis: true });
      xPosition += columnWidths[i];
    });
  });

  doc.end();
}

// REPORTE DE NOTAS POR ASIGNACIONES - EXCEL
async function generateAssignmentGradesExcel(reportData, res) {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Notas por Asignaciones');

    // Información de la clase
    worksheet.mergeCells('A1:G1');
    worksheet.getCell('A1').value = 'PRIMER TEMPLO BÍBLICO - REPORTE DE NOTAS POR ASIGNACIONES';
    worksheet.getCell('A1').font = { bold: true, size: 16 };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A2:G2');
    worksheet.getCell('A2').value = `Clase: ${reportData.classInfo.className}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A3:G3');
    worksheet.getCell('A3').value = `Grado: ${reportData.classInfo.grade} - Nivel: ${reportData.classInfo.level}`;
    worksheet.getCell('A3').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A4:G4');
    worksheet.getCell('A4').value = `Profesor: ${reportData.classInfo.teacherName}`;
    worksheet.getCell('A4').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A5:G5');
    worksheet.getCell('A5').value = `Total Asignaciones: ${reportData.classInfo.totalAssignments}`;
    worksheet.getCell('A5').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A6:G6');
    worksheet.getCell('A6').value = `Total Estudiantes: ${reportData.classInfo.totalStudents}`;
    worksheet.getCell('A6').alignment = { horizontal: 'center' };

    // Espacio
    worksheet.getRow(7).height = 5;

    // Headers principales
    const mainHeaders = ['Nombre Completo', 'Promedio General', 'Asignaciones Completadas', 'Total Asignaciones'];
    const headerRow = worksheet.getRow(8);
    
    mainHeaders.forEach((header, index) => {
      const cell = headerRow.getCell(index + 1);
      cell.value = header;
      cell.font = { bold: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE6E6FA' }};
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });

    // Headers de asignaciones específicas (si existen)
    if (reportData.assignments && reportData.assignments.length > 0) {
      const assignmentHeaders = reportData.assignments.map(a => a.title);
      const assignmentHeaderRow = worksheet.getRow(9);
      
      assignmentHeaders.forEach((header, index) => {
        const cell = assignmentHeaderRow.getCell(index + 5); // Empezar desde columna E
        cell.value = header;
        cell.font = { bold: true, size: 10 };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F8FF' }};
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
      });
    }

    // Datos
    const startRow = reportData.assignments && reportData.assignments.length > 0 ? 10 : 9;
    
    reportData.students.forEach((student, rowIndex) => {
      const row = worksheet.getRow(startRow + rowIndex);
      
      // Datos principales
      const mainData = [
        student.fullName,
        student.averageGrade,
        student.completedAssignments,
        student.totalAssignments
      ];
      
      mainData.forEach((value, colIndex) => {
        const cell = row.getCell(colIndex + 1);
        cell.value = value;
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
      });

      // Notas por asignación (si existen)
      if (student.assignmentGrades) {
        student.assignmentGrades.forEach((assignment, assIndex) => {
          const cell = row.getCell(5 + assIndex);
          cell.value = assignment.grade;
          cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
          };
        });
      }
    });

    // Ajustar columnas
    const columnWidths = [30, 15, 20, 18]; // Columnas principales
    
    if (reportData.assignments && reportData.assignments.length > 0) {
      reportData.assignments.forEach(() => columnWidths.push(12));
    }
    
    worksheet.columns = columnWidths.map(width => ({ width }));

    // Configurar headers
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="reporte-notas-asignaciones-${reportData.classInfo.className}.xlsx"`);
    res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');

    await workbook.xlsx.write(res);

  } catch (error) {
    console.error('❌ Error en generateAssignmentGradesExcel:', error);
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Error al generar Excel: ' + error.message 
      });
    }
  }
}

// REPORTE DE NOTAS POR ASIGNACIONES - PDF
async function generateAssignmentGradesPDF(reportData, res) {
  const doc = new PDFDocument({ margin: 50 });
  
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="reporte-notas-asignaciones-${reportData.classInfo.className}.pdf"`);

  doc.pipe(res);

  doc.fontSize(16).font('Helvetica-Bold').text('PRIMER TEMPLO BÍBLICO', { align: 'center' });
  doc.fontSize(14).text('REPORTE DE NOTAS POR ASIGNACIONES', { align: 'center' });
  
  doc.moveDown(0.5);
  doc.fontSize(10).font('Helvetica')
     .text(`Clase: ${reportData.classInfo.className}`, { align: 'center' })
     .text(`Grado: ${reportData.classInfo.grade} - Nivel: ${reportData.classInfo.level}`, { align: 'center' })
     .text(`Profesor: ${reportData.classInfo.teacherName}`, { align: 'center' })
     .text(`Total Asignaciones: ${reportData.classInfo.totalAssignments}`, { align: 'center' })
     .text(`Total Estudiantes: ${reportData.classInfo.totalStudents}`, { align: 'center' });

  doc.moveDown(1);

  // Para PDF, simplificamos mostrando solo promedios
  let yPosition = doc.y;
  const headers = ['Nombre', 'Promedio', 'Completadas', 'Total', 'Tasa Completitud'];
  const columnWidths = [150, 50, 50, 40, 50];

  doc.font('Helvetica-Bold').fontSize(8);
  let xPosition = 50;
  headers.forEach((header, i) => {
    doc.text(header, xPosition, yPosition, { width: columnWidths[i], align: 'left' });
    xPosition += columnWidths[i];
  });

  yPosition += 15;
  doc.moveTo(50, yPosition).lineTo(340, yPosition).stroke();

  doc.font('Helvetica').fontSize(7);
  reportData.students.forEach((student, index) => {
    if (yPosition > 700) {
      doc.addPage();
      yPosition = 50;
      doc.font('Helvetica-Bold').fontSize(8);
      xPosition = 50;
      headers.forEach((header, i) => {
        doc.text(header, xPosition, yPosition, { width: columnWidths[i], align: 'left' });
        xPosition += columnWidths[i];
      });
      yPosition += 15;
      doc.moveTo(50, yPosition).lineTo(340, yPosition).stroke();
      doc.font('Helvetica').fontSize(7);
    }

    const completionRate = student.totalAssignments > 0 ? 
      ((student.completedAssignments / student.totalAssignments) * 100).toFixed(1) + '%' : '0%';

    const rowData = [
      student.fullName,
      student.averageGrade.toString(),
      student.completedAssignments.toString(),
      student.totalAssignments.toString(),
      completionRate
    ];

    yPosition += 12;
    xPosition = 50;
    rowData.forEach((cell, i) => {
      doc.text(cell, xPosition, yPosition, { width: columnWidths[i], align: 'left', ellipsis: true });
      xPosition += columnWidths[i];
    });
  });

  doc.end();
}

// REPORTE DE NOTAS PROMEDIO - EXCEL
// REPORTE DE NOTAS PROMEDIO - EXCEL (CORREGIDO)
async function generateAverageGradesExcel(reportData, res) {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Notas Promedio');

    // Información de la clase
    worksheet.mergeCells('A1:E1');
    worksheet.getCell('A1').value = 'PRIMER TEMPLO BÍBLICO - REPORTE DE NOTAS PROMEDIO';
    worksheet.getCell('A1').font = { bold: true, size: 16 };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A2:E2');
    worksheet.getCell('A2').value = `Clase: ${reportData.classInfo.className}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A3:E3');
    worksheet.getCell('A3').value = `Grado: ${reportData.classInfo.grade} - Nivel: ${reportData.classInfo.level}`;
    worksheet.getCell('A3').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A4:E4');
    worksheet.getCell('A4').value = `Profesor: ${reportData.classInfo.teacherName}`;
    worksheet.getCell('A4').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A5:E5');
    worksheet.getCell('A5').value = `Total Estudiantes: ${reportData.classInfo.totalStudents}`;
    worksheet.getCell('A5').alignment = { horizontal: 'center' };

    // Espacio
    worksheet.getRow(7).height = 5;

    // Headers
    const headers = ['Nombre Completo', 'Promedio General', 'Asignaciones Completadas', 'Total Asignaciones', 'Tasa de Completitud'];
    const headerRow = worksheet.getRow(8);
    
    headers.forEach((header, index) => {
      const cell = headerRow.getCell(index + 1);
      cell.value = header;
      cell.font = { bold: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE6E6FA' }};
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });

    // Datos
    reportData.students.forEach((student, rowIndex) => {
      const row = worksheet.getRow(9 + rowIndex);
      const rowData = [
        student.fullName,
        student.averageGrade,
        student.completedAssignments,
        student.totalAssignments,
        student.completionRate
      ];
      
      rowData.forEach((value, colIndex) => {
        const cell = row.getCell(colIndex + 1);
        cell.value = value;
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
      });
    });

    // Ajustar columnas
    worksheet.columns = [
      { width: 30 }, // Nombre
      { width: 15 }, // Promedio
      { width: 20 }, // Completadas
      { width: 18 }, // Total
      { width: 18 }  // Tasa
    ];

    // Configurar headers
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="reporte-notas-promedio-${reportData.classInfo.className}.xlsx"`);
    res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');

    await workbook.xlsx.write(res);

  } catch (error) {
    console.error('❌ Error en generateAverageGradesExcel:', error);
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Error al generar Excel: ' + error.message 
      });
    }
  }
}

// REPORTE DE NOTAS PROMEDIO - PDF
async function generateAverageGradesPDF(reportData, res) {
  const doc = new PDFDocument({ margin: 50 });
  
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="reporte-notas-promedio-${reportData.classInfo.className}.pdf"`);

  doc.pipe(res);

  doc.fontSize(16).font('Helvetica-Bold').text('PRIMER TEMPLO BÍBLICO', { align: 'center' });
  doc.fontSize(14).text('REPORTE DE NOTAS PROMEDIO', { align: 'center' });
  
  doc.moveDown(0.5);
  doc.fontSize(10).font('Helvetica')
     .text(`Clase: ${reportData.classInfo.className}`, { align: 'center' })
     .text(`Grado: ${reportData.classInfo.grade} - Nivel: ${reportData.classInfo.level}`, { align: 'center' })
     .text(`Profesor: ${reportData.classInfo.teacherName}`, { align: 'center' })
     .text(`Total Estudiantes: ${reportData.classInfo.totalStudents}`, { align: 'center' });

  doc.moveDown(1);

  // Tabla
  let yPosition = doc.y;
  const headers = ['Nombre', 'Promedio', 'Completadas', 'Total', 'Tasa Completitud'];
  const columnWidths = [150, 50, 50, 40, 50];

  doc.font('Helvetica-Bold').fontSize(8);
  let xPosition = 50;
  headers.forEach((header, i) => {
    doc.text(header, xPosition, yPosition, { width: columnWidths[i], align: 'left' });
    xPosition += columnWidths[i];
  });

  yPosition += 15;
  doc.moveTo(50, yPosition).lineTo(340, yPosition).stroke();

  doc.font('Helvetica').fontSize(7);
  reportData.students.forEach((student, index) => {
    if (yPosition > 700) {
      doc.addPage();
      yPosition = 50;
      doc.font('Helvetica-Bold').fontSize(8);
      xPosition = 50;
      headers.forEach((header, i) => {
        doc.text(header, xPosition, yPosition, { width: columnWidths[i], align: 'left' });
        xPosition += columnWidths[i];
      });
      yPosition += 15;
      doc.moveTo(50, yPosition).lineTo(340, yPosition).stroke();
      doc.font('Helvetica').fontSize(7);
    }

    const rowData = [
      student.fullName,
      student.averageGrade.toString(),
      student.completedAssignments.toString(),
      student.totalAssignments.toString(),
      student.completionRate
    ];

    yPosition += 12;
    xPosition = 50;
    rowData.forEach((cell, i) => {
      doc.text(cell, xPosition, yPosition, { width: columnWidths[i], align: 'left', ellipsis: true });
      xPosition += columnWidths[i];
    });
  });

  doc.end();
}

// REPORTE DE MEJORES ESTUDIANTES - EXCEL
async function generateTopStudentsExcel(reportData, res) {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Mejores Estudiantes');

    // Información de la clase
    worksheet.mergeCells('A1:E1');
    worksheet.getCell('A1').value = 'PRIMER TEMPLO BÍBLICO - MEJORES ESTUDIANTES';
    worksheet.getCell('A1').font = { bold: true, size: 16 };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A2:E2');
    worksheet.getCell('A2').value = `Clase: ${reportData.classInfo.className}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A3:E3');
    worksheet.getCell('A3').value = `Criterio: ${reportData.criteria}`;
    worksheet.getCell('A3').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A4:E4');
    worksheet.getCell('A4').value = `Total en ranking: ${reportData.students.length}`;
    worksheet.getCell('A4').alignment = { horizontal: 'center' };

    // Espacio
    worksheet.getRow(7).height = 5;

    // Headers
    const headers = ['Posición', 'Nombre Completo', 'Promedio General', 'Asignaciones Completadas', 'Tasa de Completitud'];
    const headerRow = worksheet.getRow(8);
    
    headers.forEach((header, index) => {
      const cell = headerRow.getCell(index + 1);
      cell.value = header;
      cell.font = { bold: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE6E6FA' }};
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });

    // Datos
    reportData.students.forEach((student, rowIndex) => {
      const row = worksheet.getRow(9 + rowIndex);
      const rowData = [
        rowIndex + 1,
        student.fullName,
        student.averageGrade,
        student.completedAssignments,
        student.completionRate
      ];
      
      rowData.forEach((value, colIndex) => {
        const cell = row.getCell(colIndex + 1);
        cell.value = value;
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
        
        // Destacar los primeros 3 puestos
        if (rowIndex < 3) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFF00' }};
        }
      });
    });

    // Ajustar columnas
    worksheet.columns = [
      { width: 12 }, // Posición
      { width: 30 }, // Nombre
      { width: 15 }, // Promedio
      { width: 20 }, // Completadas
      { width: 18 }  // Tasa
    ];

    // Configurar headers
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="reporte-mejores-estudiantes-${reportData.classInfo.className}.xlsx"`);
    res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');

    await workbook.xlsx.write(res);

  } catch (error) {
    console.error('❌ Error en generateTopStudentsExcel:', error);
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Error al generar Excel: ' + error.message 
      });
    }
  }
}

// REPORTE DE MEJORES ESTUDIANTES - PDF
async function generateTopStudentsPDF(reportData, res) {
  const doc = new PDFDocument({ margin: 50 });
  
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="reporte-mejores-estudiantes-${reportData.classInfo.className}.pdf"`);

  doc.pipe(res);

  doc.fontSize(16).font('Helvetica-Bold').text('PRIMER TEMPLO BÍBLICO', { align: 'center' });
  doc.fontSize(14).text('MEJORES ESTUDIANTES', { align: 'center' });
  
  doc.moveDown(0.5);
  doc.fontSize(10).font('Helvetica')
     .text(`Clase: ${reportData.classInfo.className}`, { align: 'center' })
     .text(`Grado: ${reportData.classInfo.grade} - Nivel: ${reportData.classInfo.level}`, { align: 'center' })
     .text(`Criterio: ${reportData.criteria}`, { align: 'center' })
     .text(`Total en ranking: ${reportData.students.length}`, { align: 'center' });

  doc.moveDown(1);

  // Tabla
  let yPosition = doc.y;
  const headers = ['Pos', 'Nombre', 'Promedio', 'Completadas', 'Tasa'];
  const columnWidths = [25, 150, 40, 50, 40];

  doc.font('Helvetica-Bold').fontSize(8);
  let xPosition = 50;
  headers.forEach((header, i) => {
    doc.text(header, xPosition, yPosition, { width: columnWidths[i], align: 'left' });
    xPosition += columnWidths[i];
  });

  yPosition += 15;
  doc.moveTo(50, yPosition).lineTo(305, yPosition).stroke();

  doc.font('Helvetica').fontSize(7);
  reportData.students.forEach((student, index) => {
    if (yPosition > 700) {
      doc.addPage();
      yPosition = 50;
      doc.font('Helvetica-Bold').fontSize(8);
      xPosition = 50;
      headers.forEach((header, i) => {
        doc.text(header, xPosition, yPosition, { width: columnWidths[i], align: 'left' });
        xPosition += columnWidths[i];
      });
      yPosition += 15;
      doc.moveTo(50, yPosition).lineTo(305, yPosition).stroke();
      doc.font('Helvetica').fontSize(7);
    }

    const rowData = [
      (index + 1).toString(),
      student.fullName,
      student.averageGrade.toString(),
      student.completedAssignments.toString(),
      student.completionRate
    ];

    yPosition += 12;
    xPosition = 50;
    rowData.forEach((cell, i) => {
      // Destacar primeros 3 puestos
      if (index < 3) {
        doc.font('Helvetica-Bold');
      }
      doc.text(cell, xPosition, yPosition, { width: columnWidths[i], align: 'left', ellipsis: true });
      if (index < 3) {
        doc.font('Helvetica');
      }
      xPosition += columnWidths[i];
    });
  });

  doc.end();
}
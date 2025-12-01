import {
  getAttendanceReport,
  getAssignmentGradesReport,
  getAverageGradesReport,
  getTopStudentsReport
} from '../services/reportsServices.js'

import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';

// Reporte de Asistencias (ahora acepta parámetros de fecha)
export async function generateAttendanceReport(req, res) {
  try {
    const { levelClassId, format } = req.params;
    const { startDate, endDate } = req.query; // Nuevos parámetros opcionales
    
    console.log('🎯 generateAttendanceReport llamado con:', { levelClassId, format, startDate, endDate });
    
    if (!levelClassId) {
      return res.status(400).json({ 
        success: false, 
        error: 'levelClassId es requerido' 
      });
    }

    const reportData = await getAttendanceReport(levelClassId, startDate, endDate);
    
    if (format === 'excel') {
      await generateAttendanceExcel(reportData, res);
    } else if (format === 'pdf') {
      await generateAttendancePDF(reportData, res);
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
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Error al generar el reporte de notas: ' + error.message 
      });
    }
  }
}

// --- REPORTE DE NOTAS PROMEDIO 
export async function generateAverageGradesReport(req, res) {
  try {
    const { levelClassId, format } = req.params;
    const { partial = 'all' } = req.query; 
    
    console.log('🎯 generateAverageGradesReport llamado con:', { levelClassId, format, partial });
    
    if (!levelClassId) {
      return res.status(400).json({ 
        success: false, 
        error: 'levelClassId es requerido' 
      });
    }

    const reportData = await getAverageGradesReport(levelClassId, partial);
    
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
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Error al generar el reporte de promedios: ' + error.message 
      });
    }
  }
}

// --- REPORTE DE MEJORES ESTUDIANTES
export async function generateTopStudentsReport(req, res) {
  try {
    const { levelClassId, format } = req.params;
    const { partial = 'all', topCount = 10 } = req.query; 
    
    console.log('🎯 generateTopStudentsReport llamado con:', { levelClassId, format, partial, topCount });
    
    if (!levelClassId) {
      return res.status(400).json({ 
        success: false, 
        error: 'levelClassId es requerido' 
      });
    }

    const reportData = await getTopStudentsReport(levelClassId, parseInt(topCount), partial);
    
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
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Error al generar el reporte de mejores estudiantes: ' + error.message 
      });
    }
  }
}

// --- FUNCIONES DE GENERACIÓN EXCEL Y PDF ---

// REPORTE DE ASISTENCIAS - EXCEL (NUEVO FORMATO)
async function generateAttendanceExcel(reportData, res) {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Asistencias');

    // Información de la clase
    worksheet.mergeCells('A1:Z1');
    worksheet.getCell('A1').value = 'PRIMER TEMPLO BÍBLICO - REPORTE DE ASISTENCIAS';
    worksheet.getCell('A1').font = { bold: true, size: 16 };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A2:Z2');
    worksheet.getCell('A2').value = `Clase: ${reportData.classInfo.className}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A3:Z3');
    worksheet.getCell('A3').value = `Grado: ${reportData.classInfo.grade} - Nivel: ${reportData.classInfo.level}`;
    worksheet.getCell('A3').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A4:Z4');
    worksheet.getCell('A4').value = `Profesor: ${reportData.classInfo.teacherName}`;
    worksheet.getCell('A4').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A5:Z5');
    worksheet.getCell('A5').value = `Período: ${reportData.classInfo.reportPeriod}`;
    worksheet.getCell('A5').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A6:Z6');
    worksheet.getCell('A6').value = `Total Estudiantes: ${reportData.classInfo.totalStudents}`;
    worksheet.getCell('A6').alignment = { horizontal: 'center' };

    // Espacio
    worksheet.getRow(7).height = 5;

    // Headers dinámicos basados en las fechas
    const headers = ['Nombre Completo'];
    
    // Agregar cada fecha como columna
    reportData.classInfo.dateRange.forEach(date => {
      headers.push(formatExcelDate(date));
    });
    
    // Agregar columnas de totales
    headers.push('Total Presente', 'Total Registrado', '% Asistencia');

    const headerRow = worksheet.getRow(8);
    
    headers.forEach((header, index) => {
      const cell = headerRow.getCell(index + 1);
      cell.value = header;
      cell.font = { bold: true };
      cell.fill = { 
        type: 'pattern', 
        pattern: 'solid', 
        fgColor: { argb: index === 0 ? 'FFE6E6FA' : 'FFF0F8FF' }
      };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    // Datos de estudiantes
    reportData.students.forEach((student, rowIndex) => {
      const row = worksheet.getRow(9 + rowIndex);
      
      // Nombre del estudiante
      const nameCell = row.getCell(1);
      nameCell.value = student.fullName;
      nameCell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };

      // Asistencias por fecha
      reportData.classInfo.dateRange.forEach((date, dateIndex) => {
        const cell = row.getCell(2 + dateIndex);
        cell.value = student.attendanceByDate[date] || '';
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
        cell.alignment = { horizontal: 'center' };
        
        // Colores condicionales
        if (cell.value === 'P') {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF90EE90' } };
        } else if (cell.value === 'A') {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFB6C1' } };
        }
      });

      // Totales
      const totalPresentCell = row.getCell(2 + reportData.classInfo.dateRange.length);
      totalPresentCell.value = student.presentCount;
      totalPresentCell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };

      const totalRegisteredCell = row.getCell(3 + reportData.classInfo.dateRange.length);
      totalRegisteredCell.value = student.totalRegistered;
      totalRegisteredCell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };

      const percentageCell = row.getCell(4 + reportData.classInfo.dateRange.length);
      percentageCell.value = student.attendancePercentage;
      percentageCell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
    });

    // Ajustar columnas
    const columnWidths = [{ width: 30 }]; // Columna de nombres
    
    reportData.classInfo.dateRange.forEach(() => {
      columnWidths.push({ width: 10 }); // Columnas de fechas
    });
    
    columnWidths.push(
      { width: 15 }, // Total Presente
      { width: 15 }, // Total Registrado
      { width: 15 }  // Porcentaje
    );

    worksheet.columns = columnWidths;

    // Configurar respuesta
    const buffer = await workbook.xlsx.writeBuffer();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="reporte-asistencias-${reportData.classInfo.className}.xlsx"`);
    res.setHeader('Content-Length', buffer.length);
    res.send(Buffer.from(buffer));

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

// REPORTE DE ASISTENCIAS - PDF (NUEVO FORMATO CON FECHAS) y Diseño
async function generateAttendancePDF(reportData, res) {
  try {
    const doc = new PDFDocument({ margin: 30, size: 'A4', layout: 'landscape' });
    
    // Configurar headers primero
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="reporte-asistencias-${reportData.classInfo?.className || 'clase'}.pdf"`);

    doc.pipe(res);

    // Encabezado con manejo seguro de propiedades
    doc.fontSize(14).font('Helvetica-Bold').text('PRIMER TEMPLO BÍBLICO - REPORTE DE ASISTENCIAS', { align: 'center' });
    
    doc.moveDown(0.3);
    doc.fontSize(10).font('Helvetica')
       .text(`Clase: ${reportData.classInfo?.className || 'No especificada'}`, { align: 'center' })
       .text(`Grado: ${reportData.classInfo?.grade || 'No especificado'} - Nivel: ${reportData.classInfo?.level || 'No especificado'}`, { align: 'center' })
       .text(`Profesor: ${reportData.classInfo?.teacherName || 'No especificado'}`, { align: 'center' })
       .text(`Período: ${reportData.classInfo?.reportPeriod || 'No especificado'}`, { align: 'center' })
       .text(`Total Estudiantes: ${reportData.classInfo?.totalStudents || 0}`, { align: 'center' });

    doc.moveDown(0.5);

    // Verificar que existan estudiantes y fechas
    const students = reportData.students || [];
    const dateRange = reportData.classInfo?.dateRange || [];
    
    if (students.length === 0) {
      doc.fontSize(12).text('No hay datos de estudiantes para mostrar', 50, doc.y);
      doc.end();
      return;
    }

    // Calcular dimensiones de columnas
    const pageWidth = doc.page.width - 60; // Margen izquierdo + derecho
    const nameColumnWidth = 80;
    const dateColumnWidth = 15;
    const totalColumnsWidth = 60;
    
    const availableWidthForDates = pageWidth - nameColumnWidth - totalColumnsWidth;
    const maxDateColumns = Math.floor(availableWidthForDates / dateColumnWidth);
    
    // Dividir las fechas en chunks si son demasiadas
    const dateChunks = [];
    for (let i = 0; i < dateRange.length; i += maxDateColumns) {
      dateChunks.push(dateRange.slice(i, i + maxDateColumns));
    }

    // Generar una página por cada chunk de fechas
    dateChunks.forEach((dateChunk, chunkIndex) => {
      if (chunkIndex > 0) {
        doc.addPage({ size: 'A4', layout: 'landscape' });
      }

      let yPosition = doc.y;
      
      // Headers - Nombre
      doc.font('Helvetica-Bold').fontSize(7);
      doc.text('NOMBRE', 30, yPosition, { width: nameColumnWidth, align: 'left' });
      
      // Headers - Fechas
      let xPosition = 30 + nameColumnWidth;
      dateChunk.forEach(date => {
        const formattedDate = formatPDFDate(date);
        doc.text(formattedDate, xPosition, yPosition, { 
          width: dateColumnWidth, 
          align: 'center' 
        });
        xPosition += dateColumnWidth;
      });
      
      // Headers - Totales
      doc.text('TOTAL P', xPosition, yPosition, { width: 20, align: 'center' });
      doc.text('TOTAL R', xPosition + 20, yPosition, { width: 20, align: 'center' });
      doc.text('% ASIS.', xPosition + 40, yPosition, { width: 20, align: 'center' });

      yPosition += 10;
      
      // Línea separadora
      doc.moveTo(30, yPosition).lineTo(30 + nameColumnWidth + (dateChunk.length * dateColumnWidth) + totalColumnsWidth, yPosition).stroke();
      yPosition += 5;

      // Datos de estudiantes
      doc.font('Helvetica').fontSize(6);
      
      students.forEach((student, studentIndex) => {
        // Verificar si necesita nueva página
        if (yPosition > doc.page.height - 50) {
          doc.addPage({ size: 'A4', layout: 'landscape' });
          yPosition = 30;
          
          // Redibujar headers en nueva página
          doc.font('Helvetica-Bold').fontSize(7);
          doc.text('NOMBRE', 30, yPosition, { width: nameColumnWidth, align: 'left' });
          
          xPosition = 30 + nameColumnWidth;
          dateChunk.forEach(date => {
            const formattedDate = formatPDFDate(date);
            doc.text(formattedDate, xPosition, yPosition, { 
              width: dateColumnWidth, 
              align: 'center' 
            });
            xPosition += dateColumnWidth;
          });
          
          doc.text('TOTAL P', xPosition, yPosition, { width: 20, align: 'center' });
          doc.text('TOTAL R', xPosition + 20, yPosition, { width: 20, align: 'center' });
          doc.text('% ASIS.', xPosition + 40, yPosition, { width: 20, align: 'center' });

          yPosition += 15;
          doc.font('Helvetica').fontSize(6);
        }

        // Nombre del estudiante (truncado si es muy largo)
        const studentName = student.fullName || 'No especificado';
        const truncatedName = studentName.length > 20 ? studentName.substring(0, 17) + '...' : studentName;
        doc.text(truncatedName, 30, yPosition, { 
          width: nameColumnWidth, 
          align: 'left' 
        });

        // Asistencias por fecha
        xPosition = 30 + nameColumnWidth;
        dateChunk.forEach(date => {
          const attendance = student.attendanceByDate?.[date] || '';
          const attendanceText = attendance === 'P' ? 'P' : (attendance === 'A' ? 'A' : '');
          
          // Color condicional
          if (attendance === 'P') {
            doc.fillColor('green');
          } else if (attendance === 'A') {
            doc.fillColor('red');
          } else {
            doc.fillColor('black');
          }
          
          doc.text(attendanceText, xPosition, yPosition, { 
            width: dateColumnWidth, 
            align: 'center' 
          });
          
          doc.fillColor('black'); // Reset color
          xPosition += dateColumnWidth;
        });

        // Totales
        doc.text((student.presentCount || 0).toString(), xPosition, yPosition, { width: 20, align: 'center' });
        doc.text((student.totalRegistered || 0).toString(), xPosition + 20, yPosition, { width: 20, align: 'center' });
        doc.text(student.attendancePercentage || '0%', xPosition + 40, yPosition, { width: 20, align: 'center' });

        yPosition += 8;
      });
    });

    doc.end();
  } catch (error) {
    console.error('❌ Error en generateAttendancePDF:', error);
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Error al generar PDF: ' + error.message 
      });
    }
  }
}

// FUNCIÓN  AUXILIAR PARA FORMATEAR FECHAS EN PDF
function formatPDFDate(dateString) {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit'
    }).replace('/', '/');
  } catch (error) {
    return dateString || '';
  }
}

// REPORTE DE ASIGNACIONES - EXCEL (NUEVO FORMATO)
async function generateAssignmentGradesExcel(reportData, res) {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Notas por Asignaciones');

    // Información de la clase
    worksheet.mergeCells('A1:Z1');
    worksheet.getCell('A1').value = 'PRIMER TEMPLO BÍBLICO - REPORTE DE NOTAS POR ASIGNACIONES';
    worksheet.getCell('A1').font = { bold: true, size: 16 };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A2:Z2');
    worksheet.getCell('A2').value = `Clase: ${reportData.classInfo.className}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A3:Z3');
    worksheet.getCell('A3').value = `Grado: ${reportData.classInfo.grade} - Nivel: ${reportData.classInfo.level}`;
    worksheet.getCell('A3').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A4:Z4');
    worksheet.getCell('A4').value = `Profesor: ${reportData.classInfo.teacherName}`;
    worksheet.getCell('A4').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A5:Z5');
    worksheet.getCell('A5').value = `Total Asignaciones: ${reportData.classInfo.totalAssignments}`;
    worksheet.getCell('A5').alignment = { horizontal: 'center' };

    // Espacio
    worksheet.getRow(7).height = 5;

    // Headers dinámicos
    const headers = ['Nombre Completo'];
    
    // Agregar cada asignación como columna
    reportData.assignments.forEach(assignment => {
      headers.push(assignment.title);
    });
    
    // Agregar columnas de totales
    headers.push('Nota Total', 'Nota Máxima', 'Calificación Final');

    const headerRow = worksheet.getRow(8);
    
    headers.forEach((header, index) => {
      const cell = headerRow.getCell(index + 1);
      cell.value = header;
      cell.font = { bold: true };
      cell.fill = { 
        type: 'pattern', 
        pattern: 'solid', 
        fgColor: { argb: index === 0 ? 'FFE6E6FA' : 'FFF0F8FF' }
      };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    // Datos de estudiantes
    reportData.students.forEach((student, rowIndex) => {
      const row = worksheet.getRow(9 + rowIndex);
      
      // Nombre del estudiante
      const nameCell = row.getCell(1);
      nameCell.value = student.fullName;
      nameCell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };

      // Notas por asignación
      reportData.assignments.forEach((assignment, assIndex) => {
        const cell = row.getCell(2 + assIndex);
        const assignmentScore = student.assignmentScores[assignment.assignmentid];
        cell.value = assignmentScore?.score !== null ? assignmentScore.score : 'N/A';
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
        cell.alignment = { horizontal: 'center' };
      });

      // Totales
      const totalScoreCell = row.getCell(2 + reportData.assignments.length);
      totalScoreCell.value = student.totalScore;
      totalScoreCell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };

      const totalMaxScoreCell = row.getCell(3 + reportData.assignments.length);
      totalMaxScoreCell.value = student.totalMaxScore;
      totalMaxScoreCell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };

      const finalGradeCell = row.getCell(4 + reportData.assignments.length);
      finalGradeCell.value = student.finalGrade;
      finalGradeCell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
    });

    // Ajustar columnas
    const columnWidths = [{ width: 30 }]; // Columna de nombres
    
    reportData.assignments.forEach(() => {
      columnWidths.push({ width: 15 }); // Columnas de asignaciones
    });
    
    columnWidths.push(
      { width: 12 }, // Nota Total
      { width: 12 }, // Nota Máxima
      { width: 15 }  // Calificación Final
    );

    worksheet.columns = columnWidths;

    // Configurar respuesta
    const buffer = await workbook.xlsx.writeBuffer();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="reporte-notas-asignaciones-${reportData.classInfo.className}.xlsx"`);
    res.setHeader('Content-Length', buffer.length);
    res.send(Buffer.from(buffer));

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

// --- FUNCIÓN AUXILIAR ---
function formatExcelDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit'
  });
}

// REPORTE DE ASIGNACIONES - PDF (NUEVO FORMATO CON ASIGNACIONES DESGLOSADAS)
async function generateAssignmentGradesPDF(reportData, res) {
  try {
    const doc = new PDFDocument({ margin: 30, size: 'A4', layout: 'landscape' });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="reporte-notas-asignaciones-${reportData.classInfo?.className || 'clase'}.pdf"`);

    doc.pipe(res);

    doc.fontSize(14).font('Helvetica-Bold').text('PRIMER TEMPLO BÍBLICO - REPORTE DE NOTAS POR ASIGNACIONES', { align: 'center' });
    
    doc.moveDown(0.3);
    doc.fontSize(10).font('Helvetica')
       .text(`Clase: ${reportData.classInfo?.className || 'No especificada'}`, { align: 'center' })
       .text(`Grado: ${reportData.classInfo?.grade || 'No especificado'} - Nivel: ${reportData.classInfo?.level || 'No especificado'}`, { align: 'center' })
       .text(`Profesor: ${reportData.classInfo?.teacherName || 'No especificado'}`, { align: 'center' })
       .text(`Total Asignaciones: ${reportData.assignments?.length || 0}`, { align: 'center' })
       .text(`Total Estudiantes: ${reportData.classInfo?.totalStudents || 0}`, { align: 'center' });

    doc.moveDown(0.5);

    // Verificar que existan estudiantes y asignaciones
    const students = reportData.students || [];
    const assignments = reportData.assignments || [];
    
    if (students.length === 0) {
      doc.fontSize(12).text('No hay datos de estudiantes para mostrar', 50, doc.y);
      doc.end();
      return;
    }

    // Calcular dimensiones de columnas
    const pageWidth = doc.page.width - 60;
    const nameColumnWidth = 80;
    const assignmentColumnWidth = 25;
    const totalColumnsWidth = 80;
    
    const availableWidthForAssignments = pageWidth - nameColumnWidth - totalColumnsWidth;
    const maxAssignmentColumns = Math.floor(availableWidthForAssignments / assignmentColumnWidth);
    
    // Dividir las asignaciones en chunks si son demasiadas
    const assignmentChunks = [];
    for (let i = 0; i < assignments.length; i += maxAssignmentColumns) {
      assignmentChunks.push(assignments.slice(i, i + maxAssignmentColumns));
    }

    // Generar una página por cada chunk de asignaciones
    assignmentChunks.forEach((assignmentChunk, chunkIndex) => {
      if (chunkIndex > 0) {
        doc.addPage({ size: 'A4', layout: 'landscape' });
      }

      let yPosition = doc.y;
      
      // Headers - Nombre
      doc.font('Helvetica-Bold').fontSize(7);
      doc.text('NOMBRE', 30, yPosition, { width: nameColumnWidth, align: 'left' });
      
      // Headers - Asignaciones (nombres truncados)
      let xPosition = 30 + nameColumnWidth;
      assignmentChunk.forEach(assignment => {
        const assignmentTitle = assignment.title || 'Asig.';
        const truncatedTitle = assignmentTitle.length > 8 ? assignmentTitle.substring(0, 6) + '..' : assignmentTitle;
        doc.text(truncatedTitle, xPosition, yPosition, { 
          width: assignmentColumnWidth, 
          align: 'center' 
        });
        xPosition += assignmentColumnWidth;
      });
      
      // Headers - Totales
      doc.text('NOTA T', xPosition, yPosition, { width: 20, align: 'center' });
      doc.text('NOTA M', xPosition + 20, yPosition, { width: 20, align: 'center' });
      doc.text('CALIF.', xPosition + 40, yPosition, { width: 20, align: 'center' });
      doc.text('COMPL.', xPosition + 60, yPosition, { width: 20, align: 'center' });

      yPosition += 10;
      
      // Línea separadora
      doc.moveTo(30, yPosition).lineTo(30 + nameColumnWidth + (assignmentChunk.length * assignmentColumnWidth) + totalColumnsWidth, yPosition).stroke();
      yPosition += 5;

      // Datos de estudiantes
      doc.font('Helvetica').fontSize(6);
      
      students.forEach((student, studentIndex) => {
        // Verificar si necesita nueva página
        if (yPosition > doc.page.height - 50) {
          doc.addPage({ size: 'A4', layout: 'landscape' });
          yPosition = 30;
          
          // Redibujar headers en nueva página
          doc.font('Helvetica-Bold').fontSize(7);
          doc.text('NOMBRE', 30, yPosition, { width: nameColumnWidth, align: 'left' });
          
          xPosition = 30 + nameColumnWidth;
          assignmentChunk.forEach(assignment => {
            const assignmentTitle = assignment.title || 'Asig.';
            const truncatedTitle = assignmentTitle.length > 8 ? assignmentTitle.substring(0, 6) + '..' : assignmentTitle;
            doc.text(truncatedTitle, xPosition, yPosition, { 
              width: assignmentColumnWidth, 
              align: 'center' 
            });
            xPosition += assignmentColumnWidth;
          });
          
          doc.text('NOTA T', xPosition, yPosition, { width: 20, align: 'center' });
          doc.text('NOTA M', xPosition + 20, yPosition, { width: 20, align: 'center' });
          doc.text('CALIF.', xPosition + 40, yPosition, { width: 20, align: 'center' });
          doc.text('COMPL.', xPosition + 60, yPosition, { width: 20, align: 'center' });

          yPosition += 15;
          doc.font('Helvetica').fontSize(6);
        }

        // Nombre del estudiante
        const studentName = student.fullName || 'No especificado';
        const truncatedName = studentName.length > 20 ? studentName.substring(0, 17) + '...' : studentName;
        doc.text(truncatedName, 30, yPosition, { 
          width: nameColumnWidth, 
          align: 'left' 
        });

        // Notas por asignación
        xPosition = 30 + nameColumnWidth;
        assignmentChunk.forEach(assignment => {
          const assignmentScore = student.assignmentScores?.[assignment.assignmentid];
          const score = assignmentScore?.score !== null && assignmentScore?.score !== undefined ? 
            assignmentScore.score.toString() : 'N/A';
          
          doc.text(score, xPosition, yPosition, { 
            width: assignmentColumnWidth, 
            align: 'center' 
          });
          
          xPosition += assignmentColumnWidth;
        });

        // Totales
        doc.text(student.totalScore || '0', xPosition, yPosition, { width: 20, align: 'center' });
        doc.text(student.totalMaxScore || '0', xPosition + 20, yPosition, { width: 20, align: 'center' });
        doc.text(student.finalGrade || '0%', xPosition + 40, yPosition, { width: 20, align: 'center' });
        doc.text(`${student.assignmentsCompleted || 0}/${student.totalAssignments || 0}`, xPosition + 60, yPosition, { width: 20, align: 'center' });

        yPosition += 8;
      });

      // Leyenda de asignaciones (en la última página del chunk)
      if (chunkIndex === assignmentChunks.length - 1) {
        yPosition += 10;
        doc.font('Helvetica-Bold').fontSize(6).text('LEYENDA DE ASIGNACIONES:', 30, yPosition);
        yPosition += 6;
        
        doc.font('Helvetica').fontSize(5);
        let legendX = 30;
        assignmentChunk.forEach((assignment, index) => {
          if (legendX > doc.page.width - 150) {
            legendX = 30;
            yPosition += 4;
          }
          
          const assignmentTitle = assignment.title || 'Sin título';
          const truncatedLegend = assignmentTitle.length > 25 ? assignmentTitle.substring(0, 23) + '...' : assignmentTitle;
          doc.text(`${assignmentChunk.indexOf(assignment) + 1}. ${truncatedLegend}`, legendX, yPosition, {
            width: 120,
            align: 'left'
          });
          legendX += 130;
        });
      }
    });

    doc.end();
  } catch (error) {
    console.error('❌ Error en generateAssignmentGradesPDF:', error);
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Error al generar PDF: ' + error.message 
      });
    }
  }
}

// REPORTE DE NOTAS PROMEDIO - EXCEL (ACTUALIZADO CON PARCIAL)
async function generateAverageGradesExcel(reportData, res) {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Notas Promedio');

    // Información de la clase CON PARCIAL
    worksheet.mergeCells('A1:B1');
    worksheet.getCell('A1').value = 'PRIMER TEMPLO BÍBLICO - REPORTE DE NOTAS PROMEDIO';
    worksheet.getCell('A1').font = { bold: true, size: 16 };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A2:B2');
    worksheet.getCell('A2').value = `Clase: ${reportData.classInfo.className} | ${reportData.partialTitle}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A3:B3');
    worksheet.getCell('A3').value = `Grado: ${reportData.classInfo.grade} - Nivel: ${reportData.classInfo.level}`;
    worksheet.getCell('A3').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A4:B4');
    worksheet.getCell('A4').value = `Profesor: ${reportData.classInfo.teacherName}`;
    worksheet.getCell('A4').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A5:B5');
    worksheet.getCell('A5').value = `Total Estudiantes: ${reportData.students.length} | Parcial: ${reportData.partialTitle}`;
    worksheet.getCell('A5').alignment = { horizontal: 'center' };

    // Espacio
    worksheet.getRow(7).height = 5;

    // Headers - SOLO 2 COLUMNAS
    const headers = ['Nombre Completo', 'Nota Total'];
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
      cell.alignment = { horizontal: index === 0 ? 'left' : 'center' };
    });

    // Datos - SOLO 2 COLUMNAS
    reportData.students.forEach((student, rowIndex) => {
      const row = worksheet.getRow(9 + rowIndex);
      const rowData = [
        student.fullName,
        student.totalGrade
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
        
        // Alinear nombre a la izquierda, nota al centro
        if (colIndex === 0) {
          cell.alignment = { horizontal: 'left' };
        } else {
          cell.alignment = { horizontal: 'center' };
        }
      });
    });

    // Ajustar columnas - SOLO 2 COLUMNAS
    worksheet.columns = [
      { width: 40 }, // Nombre (más ancho)
      { width: 15 }  // Nota Total
    ];

    const buffer = await workbook.xlsx.writeBuffer();
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="reporte-notas-promedio-${reportData.classInfo.className}-${reportData.partial}.xlsx"`);
    res.setHeader('Content-Length', buffer.length);
    
    res.send(Buffer.from(buffer));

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
  try {
    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="reporte-notas-promedio-${reportData.classInfo?.className || 'clase'}-${reportData.partial}.pdf"`);

    doc.pipe(res);

    doc.fontSize(16).font('Helvetica-Bold').text('PRIMER TEMPLO BÍBLICO', { align: 'center' });
    doc.fontSize(14).text('REPORTE DE NOTAS PROMEDIO', { align: 'center' });
    
    doc.moveDown(0.5);
    doc.fontSize(10).font('Helvetica')
       .text(`Clase: ${reportData.classInfo?.className || 'No especificada'}`, { align: 'center' })
       .text(`Grado: ${reportData.classInfo?.grade || 'No especificado'} - Nivel: ${reportData.classInfo?.level || 'No especificado'}`, { align: 'center' })
       .text(`Profesor: ${reportData.classInfo?.teacherName || 'No especificado'}`, { align: 'center' })
       .text(`Parcial: ${reportData.partialTitle || 'Todos los parciales'}`, { align: 'center' })
       .text(`Total Estudiantes: ${reportData.students?.length || 0}`, { align: 'center' })
       .text(`Orden: Alfabético por nombre`, { align: 'center' });

    doc.moveDown(1);

    let yPosition = doc.y;
    const headers = ['Nombre del Estudiante', 'Nota Total'];
    const columnWidths = [350, 100]; 

    doc.font('Helvetica-Bold').fontSize(9);
    let xPosition = 50;
    headers.forEach((header, i) => {
      doc.text(header, xPosition, yPosition, { 
        width: columnWidths[i], 
        align: i === 0 ? 'left' : 'center' 
      });
      xPosition += columnWidths[i];
    });

    yPosition += 15;
    doc.moveTo(50, yPosition).lineTo(500, yPosition).stroke();

    doc.font('Helvetica').fontSize(8);

    const students = reportData.students || [];
    
    students.forEach((student, index) => {
      if (yPosition > 700) {
        doc.addPage();
        yPosition = 50;
        doc.font('Helvetica-Bold').fontSize(9);
        xPosition = 50;
        headers.forEach((header, i) => {
          doc.text(header, xPosition, yPosition, { 
            width: columnWidths[i], 
            align: i === 0 ? 'left' : 'center' 
          });
          xPosition += columnWidths[i];
        });
        yPosition += 15;
        doc.moveTo(50, yPosition).lineTo(500, yPosition).stroke();
        doc.font('Helvetica').fontSize(8);
      }

      const rowData = [
        student.fullName || 'No especificado',
        student.totalGrade || 'N/A'
      ];

      yPosition += 12;
      xPosition = 50;
      rowData.forEach((cell, i) => {
        const cellText = cell ? cell.toString() : '';
        const alignment = i === 0 ? 'left' : 'center';
        
        doc.text(cellText, xPosition, yPosition, { 
          width: columnWidths[i], 
          align: alignment,
          ellipsis: i === 0 
        });
        xPosition += columnWidths[i];
      });
    });

    if (students.length > 0) {
      yPosition += 20;
      doc.fontSize(9).font('Helvetica-Bold');
      doc.text('RESUMEN DEL REPORTE:', 50, yPosition);
      yPosition += 12;
      doc.fontSize(8).font('Helvetica');
      doc.text(`• Total de estudiantes: ${students.length}`, 50, yPosition);
      yPosition += 10;
      doc.text(`• Parcial reportado: ${reportData.partialTitle}`, 50, yPosition);
      yPosition += 10;
      doc.text(`• Estudiantes con notas: ${students.filter(s => s.totalGrade !== 'N/A').length}`, 50, yPosition);
      yPosition += 10;
      doc.text(`• Fecha de generación: ${reportData.classInfo?.generatedDate || new Date().toLocaleDateString('es-ES')}`, 50, yPosition);
    }

    if (students.length === 0) {
      doc.fontSize(12).text('No hay datos de estudiantes para mostrar', 50, yPosition + 20);
    }

    doc.end();
  } catch (error) {
    console.error('❌ Error en generateAverageGradesPDF:', error);
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Error al generar PDF: ' + error.message 
      });
    }
  }
}

// REPORTE DE MEJORES ESTUDIANTES - EXCEL
async function generateTopStudentsExcel(reportData, res) {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Mejores Estudiantes');

    worksheet.mergeCells('A1:C1');
    worksheet.getCell('A1').value = 'PRIMER TEMPLO BÍBLICO - MEJORES ESTUDIANTES';
    worksheet.getCell('A1').font = { bold: true, size: 16 };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A2:C2');
    worksheet.getCell('A2').value = `Clase: ${reportData.classInfo.className} | ${reportData.partialTitle}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A3:C3');
    worksheet.getCell('A3').value = `Criterio: ${reportData.criteria}`;
    worksheet.getCell('A3').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A4:C4');
    worksheet.getCell('A4').value = `Total en ranking: ${reportData.actualCount || reportData.students.length} | Parcial: ${reportData.partialTitle}`;
    worksheet.getCell('A4').alignment = { horizontal: 'center' };

    worksheet.getRow(6).height = 5;

    const headers = ['Posición', 'Nombre Completo', 'Nota Total'];
    const headerRow = worksheet.getRow(7);
    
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
      cell.alignment = { horizontal: 'center' };
    });

    reportData.students.forEach((student, rowIndex) => {
      const row = worksheet.getRow(8 + rowIndex);
      const rowData = [
        student.position,
        student.fullName,
        student.totalGrade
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

        if (rowIndex < 3) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFF00' }};
        }

        if (colIndex === 0 || colIndex === 2) {
          cell.alignment = { horizontal: 'center' };
        } else {
          cell.alignment = { horizontal: 'left' };
        }
      });
    });

    const infoRow = worksheet.getRow(8 + reportData.students.length + 2);
    worksheet.mergeCells(`A${8 + reportData.students.length + 2}:C${8 + reportData.students.length + 2}`);
    infoRow.getCell(1).value = `Información del Reporte - Generado el: ${reportData.classInfo?.generatedDate || new Date().toLocaleDateString('es-ES')}`;
    infoRow.getCell(1).font = { italic: true };
    infoRow.getCell(1).alignment = { horizontal: 'center' };

    worksheet.columns = [
      { width: 12 },  
      { width: 40 },  
      { width: 15 }  
    ];

    const buffer = await workbook.xlsx.writeBuffer();
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="reporte-mejores-estudiantes-${reportData.classInfo.className}-${reportData.partial}.xlsx"`);
    res.setHeader('Content-Length', buffer.length);
    
    res.send(Buffer.from(buffer));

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
  try {
    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="reporte-mejores-estudiantes-${reportData.classInfo?.className || 'clase'}-${reportData.partial}.pdf"`);

    doc.pipe(res);

    doc.fontSize(16).font('Helvetica-Bold').text('PRIMER TEMPLO BÍBLICO', { align: 'center' });
    doc.fontSize(14).text('MEJORES ESTUDIANTES', { align: 'center' });
    
    doc.moveDown(0.5);
    doc.fontSize(10).font('Helvetica')
       .text(`Clase: ${reportData.classInfo?.className || 'No especificada'}`, { align: 'center' })
       .text(`Grado: ${reportData.classInfo?.grade || 'No especificado'} - Nivel: ${reportData.classInfo?.level || 'No especificado'}`, { align: 'center' })
       .text(`Criterio: ${reportData.criteria || 'Mejores por nota total'}`, { align: 'center' })
       .text(`Parcial: ${reportData.partialTitle || 'Todos los parciales'}`, { align: 'center' })
       .text(`Total en ranking: ${reportData.actualCount || reportData.students?.length || 0}`, { align: 'center' })
       .text(`Orden: Por nota total (mayor a menor)`, { align: 'center' });

    doc.moveDown(1);

    let yPosition = doc.y;
    const headers = ['Posición', 'Nombre del Estudiante', 'Nota Total'];
    const columnWidths = [60, 320, 80];

    doc.font('Helvetica-Bold').fontSize(9);
    let xPosition = 50;
    headers.forEach((header, i) => {
      doc.text(header, xPosition, yPosition, { 
        width: columnWidths[i], 
        align: 'center' 
      });
      xPosition += columnWidths[i];
    });

    yPosition += 15;
    doc.moveTo(50, yPosition).lineTo(510, yPosition).stroke();

    doc.font('Helvetica').fontSize(8);

    const students = reportData.students || [];
    
    students.forEach((student, index) => {
      if (yPosition > 700) {
        doc.addPage();
        yPosition = 50;
        doc.font('Helvetica-Bold').fontSize(9);
        xPosition = 50;
        headers.forEach((header, i) => {
          doc.text(header, xPosition, yPosition, { 
            width: columnWidths[i], 
            align: 'center' 
          });
          xPosition += columnWidths[i];
        });
        yPosition += 15;
        doc.moveTo(50, yPosition).lineTo(510, yPosition).stroke();
        doc.font('Helvetica').fontSize(8);
      }

      const rowData = [
        student.position.toString(),
        student.fullName || 'No especificado',
        student.totalGrade || 'N/A'
      ];

      yPosition += 12;
      xPosition = 50;
      rowData.forEach((cell, i) => {
        const cellText = cell ? cell.toString() : '';

        if (index < 3) {
          doc.font('Helvetica-Bold');
        }
        
        doc.text(cellText, xPosition, yPosition, { 
          width: columnWidths[i], 
          align: 'center',
          ellipsis: i === 1 
        });
        
        if (index < 3) {
          doc.font('Helvetica');
        }
        xPosition += columnWidths[i];
      });
    });

    if (students.length > 0) {
      yPosition += 20;
      doc.fontSize(9).font('Helvetica-Bold');
      doc.text('RESUMEN DEL RANKING:', 50, yPosition);
      yPosition += 12;
      doc.fontSize(8).font('Helvetica');
      
      const topStudent = students[0];
      const lastStudent = students[students.length - 1];
      
      doc.text(`• Mejor nota: ${topStudent.totalGrade} - ${topStudent.fullName}`, 50, yPosition);
      yPosition += 10;
      doc.text(`• Rango de notas: ${lastStudent.totalGrade} - ${topStudent.totalGrade}`, 50, yPosition);
      yPosition += 10;
      doc.text(`• Parcial reportado: ${reportData.partialTitle}`, 50, yPosition);
      yPosition += 10;
      doc.text(`• Fecha de generación: ${reportData.classInfo?.generatedDate || new Date().toLocaleDateString('es-ES')}`, 50, yPosition);
    }

    if (students.length === 0) {
      doc.fontSize(12).text('No hay datos de estudiantes para mostrar', 50, yPosition + 20);
    }

    doc.end();
  } catch (error) {
    console.error('❌ Error en generateTopStudentsPDF:', error);
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Error al generar PDF: ' + error.message 
      });
    }
  }
}
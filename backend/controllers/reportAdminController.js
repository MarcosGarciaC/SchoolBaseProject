import {
  getGradeReports,
  getStudentsTutorsReport,
  getTeachersClassesReport,
  getIndividualGradesReport,
  getPaymentsReport,
  getDebtorsReport
} from '../services/reportAdminService.js'

import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';

// --- REPORTE DE BOLETINES ---
export async function generateGradeReports(req, res) {
  try {
    const { format } = req.params;
    const { studentId, grade, year } = req.query;
    
    console.log('🎯 generateGradeReports llamado con:', { format, studentId, grade, year });
    
    const filters = { studentId, grade, year, format };
    const reportData = await getGradeReports(filters);
    
    if (format === 'excel') {
      await generateGradeReportsExcel(reportData, res);
    } else if (format === 'pdf') {
      await generateGradeReportsPDF(reportData, res);
    } else {
      res.json({
        success: true,
        data: reportData,
        message: 'Reporte de boletines generado exitosamente'
      });
    }

  } catch (error) {
    console.error('❌ Error en generateGradeReports:', error);
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Error al generar el reporte de boletines: ' + error.message 
      });
    }
  }
}

// --- REPORTE DE ESTUDIANTES Y TUTORES ---
export async function generateStudentsTutorsReport(req, res) {
  try {
    const { format } = req.params;
    const { grade, year } = req.query;
    
    console.log('🎯 generateStudentsTutorsReport llamado con:', { format, grade, year });
    
    const filters = { grade, year, format };
    const reportData = await getStudentsTutorsReport(filters);
    
    if (format === 'excel') {
      await generateStudentsTutorsExcel(reportData, res);
    } else if (format === 'pdf') {
      await generateStudentsTutorsPDF(reportData, res);
    } else {
      res.json({
        success: true,
        data: reportData,
        message: 'Reporte de estudiantes y tutores generado exitosamente'
      });
    }

  } catch (error) {
    console.error('❌ Error en generateStudentsTutorsReport:', error);
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Error al generar el reporte de estudiantes y tutores: ' + error.message 
      });
    }
  }
}

// --- REPORTE DE MAESTROS Y CLASES ---
export async function generateTeachersClassesReport(req, res) {
  try {
    const { format } = req.params;
    
    console.log('🎯 generateTeachersClassesReport llamado con:', { format });
    
    const filters = { format };
    const reportData = await getTeachersClassesReport(filters);
    
    if (format === 'excel') {
      await generateTeachersClassesExcel(reportData, res);
    } else if (format === 'pdf') {
      await generateTeachersClassesPDF(reportData, res);
    } else {
      res.json({
        success: true,
        data: reportData,
        message: 'Reporte de maestros y clases generado exitosamente'
      });
    }

  } catch (error) {
    console.error('❌ Error en generateTeachersClassesReport:', error);
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Error al generar el reporte de maestros y clases: ' + error.message 
      });
    }
  }
}

// --- REPORTE DE NOTAS INDIVIDUALES ---
export async function generateIndividualGradesReport(req, res) {
  try {
    const { studentId, format } = req.params;
    
    console.log('🎯 generateIndividualGradesReport llamado con:', { studentId, format });
    
    if (!studentId) {
      return res.status(400).json({ 
        success: false, 
        error: 'studentId es requerido' 
      });
    }

    const filters = { format };
    const reportData = await getIndividualGradesReport(studentId, filters);
    
    if (format === 'excel') {
      await generateIndividualGradesExcel(reportData, res);
    } else if (format === 'pdf') {
      await generateIndividualGradesPDF(reportData, res);
    } else {
      res.json({
        success: true,
        data: reportData,
        message: 'Reporte de notas individuales generado exitosamente'
      });
    }

  } catch (error) {
    console.error('❌ Error en generateIndividualGradesReport:', error);
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Error al generar el reporte de notas individuales: ' + error.message 
      });
    }
  }
}

// --- REPORTE DE PAGOS ---
export async function generatePaymentsReport(req, res) {
  try {
    const { format } = req.params;
    const { year, month } = req.query;
    
    console.log('🎯 generatePaymentsReport llamado con:', { format, year, month });
    
    const filters = { year, month, format };
    const reportData = await getPaymentsReport(filters);
    
    if (format === 'excel') {
      await generatePaymentsExcel(reportData, res);
    } else if (format === 'pdf') {
      await generatePaymentsPDF(reportData, res);
    } else {
      res.json({
        success: true,
        data: reportData,
        message: 'Reporte de pagos generado exitosamente'
      });
    }

  } catch (error) {
    console.error('❌ Error en generatePaymentsReport:', error);
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Error al generar el reporte de pagos: ' + error.message 
      });
    }
  }
}

// --- REPORTE DE DEUDORES ---
export async function generateDebtorsReport(req, res) {
  try {
    const { format } = req.params;
    
    console.log('🎯 generateDebtorsReport llamado con:', { format });
    
    const filters = { format };
    const reportData = await getDebtorsReport(filters);
    
    if (format === 'excel') {
      await generateDebtorsExcel(reportData, res);
    } else if (format === 'pdf') {
      await generateDebtorsPDF(reportData, res);
    } else {
      res.json({
        success: true,
        data: reportData,
        message: 'Reporte de deudores generado exitosamente'
      });
    }

  } catch (error) {
    console.error('❌ Error en generateDebtorsReport:', error);
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        error: 'Error al generar el reporte de deudores: ' + error.message 
      });
    }
  }
}

// =================================================================
// FUNCIONES DE GENERACIÓN EXCEL Y PDF
// =================================================================

async function generateGradeReportsExcel(reportData, res) {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Boletines');

    // Información del reporte en encabezado
    worksheet.mergeCells('A1:G1');
    worksheet.getCell('A1').value = 'PRIMER TEMPLO BÍBLICO - REPORTE DE BOLETINES';
    worksheet.getCell('A1').font = { bold: true, size: 16 };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A2:G2');
    worksheet.getCell('A2').value = `Grado: ${reportData.grade} | Año: ${reportData.year} | Generado: ${reportData.generatedDate}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A3:G3');
    worksheet.getCell('A3').value = `Total de estudiantes: ${reportData.totalStudents}`;
    worksheet.getCell('A3').alignment = { horizontal: 'center' };

    // Espacio
    worksheet.getRow(5).height = 5;

    // VERIFICAR SI HAY DATOS
    if (reportData.totalStudents === 0 || reportData.reportData.length === 0) {
      worksheet.mergeCells('A6:G6');
      worksheet.getCell('A6').value = reportData.message || 'No hay datos disponibles para los filtros aplicados';
      worksheet.getCell('A6').font = { bold: true, color: { argb: 'FFFF0000' } };
      worksheet.getCell('A6').alignment = { horizontal: 'center' };
    } else {
      let currentRow = 6;

      // Headers para las columnas de notas
      const headers = ['Asignatura', ...reportData.partials, 'Promedio Anual'];
      
      reportData.reportData.forEach((student, studentIndex) => {
        // Nombre del estudiante
        worksheet.mergeCells(`A${currentRow}:G${currentRow}`);
        const nameCell = worksheet.getCell(`A${currentRow}`);
        nameCell.value = `${studentIndex + 1}. ${student.fullName}`;
        nameCell.font = { bold: true, size: 12 };
        nameCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE6F0FA' }};
        nameCell.alignment = { horizontal: 'left' };
        currentRow++;

        // Headers de columnas
        const headerRow = worksheet.getRow(currentRow);
        headers.forEach((header, colIndex) => {
          const cell = headerRow.getCell(colIndex + 1);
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
        currentRow++;

        // Materias del estudiante
        if (student.subjects.length === 0) {
          const noDataRow = worksheet.getRow(currentRow);
          worksheet.mergeCells(`A${currentRow}:G${currentRow}`);
          const noDataCell = noDataRow.getCell(1);
          noDataCell.value = 'No hay calificaciones registradas';
          noDataCell.font = { italic: true };
          noDataCell.alignment = { horizontal: 'center' };
          noDataCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF0F0' }};
          currentRow++;
        } else {
          student.subjects.forEach((subject, subjectIndex) => {
            const dataRow = worksheet.getRow(currentRow);
            
            // Nombre de la asignatura
            const subjectCell = dataRow.getCell(1);
            subjectCell.value = subject.subjectName;
            subjectCell.border = {
              top: { style: 'thin' },
              left: { style: 'thin' },
              bottom: { style: 'thin' },
              right: { style: 'thin' }
            };

            // Notas por parcial
            reportData.partials.forEach((partial, partialIndex) => {
              const gradeCell = dataRow.getCell(partialIndex + 2);
              gradeCell.value = subject.partials[partial];
              gradeCell.border = {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
              };
              gradeCell.alignment = { horizontal: 'center' };
            });

            // Promedio anual de la materia
            const avgCell = dataRow.getCell(reportData.partials.length + 2);
            avgCell.value = subject.annualAverage;
            avgCell.border = {
              top: { style: 'thin' },
              left: { style: 'thin' },
              bottom: { style: 'thin' },
              right: { style: 'thin' }
            };
            avgCell.alignment = { horizontal: 'center' };

            currentRow++;
          });

          // Fila de promedio general del estudiante
          const avgRow = worksheet.getRow(currentRow);
          worksheet.mergeCells(`A${currentRow}:B${currentRow}`);
          const avgLabelCell = avgRow.getCell(1);
          avgLabelCell.value = 'Promedio General del Estudiante:';
          avgLabelCell.font = { bold: true };
          avgLabelCell.alignment = { horizontal: 'right' };
          avgLabelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F8FF' }};
          avgLabelCell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
          };

          const avgValueCell = avgRow.getCell(3);
          avgValueCell.value = student.overallAverage;
          avgValueCell.font = { bold: true };
          avgValueCell.alignment = { horizontal: 'center' };
          avgValueCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F8FF' }};
          avgValueCell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
          };

          // Combinar celdas restantes
          for (let i = 4; i <= headers.length; i++) {
            const cell = avgRow.getCell(i);
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F8FF' }};
            cell.border = {
              top: { style: 'thin' },
              left: { style: 'thin' },
              bottom: { style: 'thin' },
              right: { style: 'thin' }
            };
          }
          worksheet.mergeCells(`C${currentRow}:G${currentRow}`);

          currentRow += 2; // Espacio entre estudiantes
        }
      });

      // Ajustar columnas
      worksheet.columns = [
        { width: 30 },  // Asignatura
        { width: 15 },  // I P
        { width: 15 },  // II P
        { width: 15 },  // III P
        { width: 15 },  // IV P
        { width: 20 }   // Promedio Anual
      ];
    }

    const buffer = await workbook.xlsx.writeBuffer();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte-boletines.xlsx"');
    res.send(Buffer.from(buffer));

  } catch (error) {
    console.error('❌ Error en generateGradeReportsExcel:', error);
    throw error;
  }
}

async function generateGradeReportsPDF(reportData, res) {
  try {
    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte-boletines.pdf"');

    doc.pipe(res);

    // Encabezado
    doc.fontSize(16).font('Helvetica-Bold').text('PRIMER TEMPLO BÍBLICO', { align: 'center' });
    doc.fontSize(14).text('REPORTE DE BOLETINES', { align: 'center' });
    doc.fontSize(10).text(`Grado: ${reportData.grade} | Año: ${reportData.year}`, { align: 'center' });
    doc.text(`Generado: ${reportData.generatedDate} | Estudiantes: ${reportData.totalStudents}`, { align: 'center' });
    doc.moveDown(0.5);

    // VERIFICAR SI HAY DATOS
    if (reportData.totalStudents === 0 || reportData.reportData.length === 0) {
      doc.fontSize(12).font('Helvetica-Bold').fillColor('red')
         .text(reportData.message || 'No hay datos disponibles para los filtros aplicados', { align: 'center' });
      doc.fillColor('black');
    } else {
      const startX = 50;
      const colWidths = [150, 40, 40, 40, 40, 60]; // Asignatura, I P, II P, III P, IV P, Promedio Anual
      const totalWidth = colWidths.reduce((sum, width) => sum + width, 0);

      reportData.reportData.forEach((student, studentIndex) => {
        // Verificar si necesita nueva página
        if (doc.y > 650) {
          doc.addPage();
        }

        // Nombre del estudiante
        doc.fontSize(12).font('Helvetica-Bold')
           .fillColor('black')
           .text(`${studentIndex + 1}. ${student.fullName}`, startX, doc.y);
        doc.moveDown(0.3);

        // Headers de la tabla
        const headers = ['Asignatura', 'I P', 'II P', 'III P', 'IV P', 'Promedio Anual'];
        let currentX = startX;
        let headerY = doc.y;

        doc.fontSize(8).font('Helvetica-Bold');
        headers.forEach((header, index) => {
          doc.text(header, currentX, headerY, { 
            width: colWidths[index], 
            align: 'center' 
          });
          currentX += colWidths[index];
        });

        // Línea debajo de los headers
        const lineY = headerY + 12;
        doc.moveTo(startX, lineY).lineTo(startX + totalWidth, lineY).stroke();
        doc.y = lineY + 5;

        // Materias del estudiante
        doc.fontSize(8).font('Helvetica');
        
        if (student.subjects.length === 0) {
          doc.text('No hay calificaciones registradas', startX, doc.y, {
            width: totalWidth,
            align: 'center'
          });
          doc.y += 15;
        } else {
          student.subjects.forEach((subject) => {
            if (doc.y > 700) {
              doc.addPage();
              doc.y = 50;
            }

            currentX = startX;
            
            // Nombre de la asignatura
            doc.text(subject.subjectName, currentX, doc.y, { 
              width: colWidths[0], 
              align: 'left' 
            });
            currentX += colWidths[0];

            // Notas por parcial
            reportData.partials.forEach((partial) => {
              doc.text(subject.partials[partial].toString(), currentX, doc.y, { 
                width: colWidths[1], 
                align: 'center' 
              });
              currentX += colWidths[1];
            });

            // Promedio anual de la materia
            doc.text(subject.annualAverage.toString(), currentX, doc.y, { 
              width: colWidths[5], 
              align: 'center' 
            });

            doc.y += 12;
          });

          // Promedio general del estudiante
          doc.y += 5;
          doc.fontSize(9).font('Helvetica-Bold');
          doc.text(`Promedio General del Estudiante: ${student.overallAverage}`, startX, doc.y, {
            width: totalWidth,
            align: 'right'
          });
        }

        doc.y += 20; // Espacio entre estudiantes
      });
    }

    doc.end();
  } catch (error) {
    console.error('❌ Error en generateGradeReportsPDF:', error);
    throw error;
  }
}

// REPORTE DE ESTUDIANTES Y TUTORES - EXCEL (NUEVO FORMATO)
async function generateStudentsTutorsExcel(reportData, res) {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Estudiantes y Tutores');

    // Información del reporte en encabezado
    worksheet.mergeCells('A1:F1');
    worksheet.getCell('A1').value = 'PRIMER TEMPLO BÍBLICO - REPORTE DE ESTUDIANTES Y TUTORES';
    worksheet.getCell('A1').font = { bold: true, size: 16 };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A2:F2');
    worksheet.getCell('A2').value = `Grado: ${reportData.grade} | Año: ${reportData.year} | Generado: ${reportData.generatedDate}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A3:F3');
    worksheet.getCell('A3').value = `Total de estudiantes: ${reportData.totalStudents}`;
    worksheet.getCell('A3').alignment = { horizontal: 'center' };

    // Espacio
    worksheet.getRow(5).height = 5;

    // VERIFICAR SI HAY DATOS
    if (reportData.totalStudents === 0 || reportData.reportData.length === 0) {
      worksheet.mergeCells('A6:F6');
      worksheet.getCell('A6').value = reportData.message || 'No hay datos disponibles para los filtros aplicados';
      worksheet.getCell('A6').font = { bold: true, color: { argb: 'FFFF0000' } };
      worksheet.getCell('A6').alignment = { horizontal: 'center' };
    } else {
      // Headers (sin Grado Actual y Años Matrícula como columnas separadas)
      const headers = ['No', 'Nombre Estudiante', 'Género', 'Fecha Nac.', 'Teléfono', 'Tutores'];
      const headerRow = worksheet.getRow(6);
      
      headers.forEach((header, index) => {
        const cell = headerRow.getCell(index + 1);
        cell.value = header;
        cell.font = { bold: true };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE6F0FA' }};
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
        cell.alignment = { horizontal: 'center' };
      });

      // Datos
      reportData.reportData.forEach((student, rowIndex) => {
        const row = worksheet.getRow(7 + rowIndex);
        const rowData = [
          rowIndex + 1,
          student.fullName,
          student.gender,
          formatDate(student.birthDate),
          student.phone,
          student.tutors.map(t => `${t.fullName} (${t.relationship})`).join('; ')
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
          
          if ([0, 2, 3].includes(colIndex)) {
            cell.alignment = { horizontal: 'center' };
          }
        });
      });

      // Ajustar columnas
      worksheet.columns = [
        { width: 8 },   // No
        { width: 30 },  // Nombre Estudiante
        { width: 10 },  // Género
        { width: 12 },  // Fecha Nac.
        { width: 15 },  // Teléfono
        { width: 40 }   // Tutores
      ];
    }

    const buffer = await workbook.xlsx.writeBuffer();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte-estudiantes-tutores.xlsx"');
    res.send(Buffer.from(buffer));

  } catch (error) {
    console.error('❌ Error en generateStudentsTutorsExcel:', error);
    throw error;
  }
}

// REPORTE DE ESTUDIANTES Y TUTORES - PDF (NUEVO FORMATO)
async function generateStudentsTutorsPDF(reportData, res) {
  try {
    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte-estudiantes-tutores.pdf"');

    doc.pipe(res);

    // Encabezado
    doc.fontSize(16).font('Helvetica-Bold').text('PRIMER TEMPLO BÍBLICO', { align: 'center' });
    doc.fontSize(14).text('REPORTE DE ESTUDIANTES Y TUTORES', { align: 'center' });
    doc.fontSize(10).text(`Grado: ${reportData.grade} | Año: ${reportData.year}`, { align: 'center' });
    doc.text(`Generado: ${reportData.generatedDate} | Total estudiantes: ${reportData.totalStudents}`, { align: 'center' });
    doc.moveDown(1);

    // VERIFICAR SI HAY DATOS
    if (reportData.totalStudents === 0 || reportData.reportData.length === 0) {
      doc.fontSize(12).font('Helvetica-Bold').fillColor('red')
         .text(reportData.message || 'No hay datos disponibles para los filtros aplicados', { align: 'center' });
      doc.fillColor('black');
    } else {
      // Tabla
      let yPosition = doc.y;
      const columnWidths = [30, 120, 50, 60, 70, 120]; // Ajustado para nueva estructura

      // Headers
      doc.font('Helvetica-Bold').fontSize(8);
      let xPosition = 50;
      const headers = ['No', 'Nombre Estudiante', 'Género', 'Fecha Nac.', 'Teléfono', 'Tutores'];
      
      headers.forEach((header, i) => {
        doc.text(header, xPosition, yPosition, { 
          width: columnWidths[i], 
          align: 'center' 
        });
        xPosition += columnWidths[i];
      });

      yPosition += 15;
      doc.moveTo(50, yPosition).lineTo(50 + 450, yPosition).stroke();
      yPosition += 5;

      // Datos
      doc.font('Helvetica').fontSize(7);
      
      reportData.reportData.forEach((student, index) => {
        if (yPosition > 700) {
          doc.addPage();
          yPosition = 50;
          
          // Redibujar headers
          doc.font('Helvetica-Bold').fontSize(8);
          xPosition = 50;
          headers.forEach((header, i) => {
            doc.text(header, xPosition, yPosition, { 
              width: columnWidths[i], 
              align: 'center' 
            });
            xPosition += columnWidths[i];
          });
          yPosition += 15;
          doc.moveTo(50, yPosition).lineTo(50 + 450, yPosition).stroke();
          yPosition += 5;
          doc.font('Helvetica').fontSize(7);
        }

        const rowData = [
          (index + 1).toString(),
          student.fullName.length > 20 ? student.fullName.substring(0, 17) + '...' : student.fullName,
          student.gender,
          formatDate(student.birthDate),
          student.phone,
          student.tutors.map(t => `${t.fullName} (${t.relationship})`).join(', ')
        ];

        yPosition += 12;
        xPosition = 50;
        
        rowData.forEach((cell, i) => {
          doc.text(cell, xPosition, yPosition, { 
            width: columnWidths[i], 
            align: i === 1 || i === 5 ? 'left' : 'center' // Nombres alineados a la izquierda
          });
          xPosition += columnWidths[i];
        });
      });
    }

    doc.end();
  } catch (error) {
    console.error('❌ Error en generateStudentsTutorsPDF:', error);
    throw error;
  }
}

// REPORTE DE MAESTROS Y CLASES - EXCEL
async function generateTeachersClassesExcel(reportData, res) {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Maestros y Clases');

    // Información del reporte
    worksheet.mergeCells('A1:G1');
    worksheet.getCell('A1').value = 'PRIMER TEMPLO BÍBLICO - REPORTE DE MAESTROS Y CLASES';
    worksheet.getCell('A1').font = { bold: true, size: 16 };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A2:G2');
    worksheet.getCell('A2').value = `Generado el: ${new Date().toLocaleDateString('es-ES')}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A3:G3');
    worksheet.getCell('A3').value = `Total de maestros: ${reportData.length}`;
    worksheet.getCell('A3').alignment = { horizontal: 'center' };

    // Espacio
    worksheet.getRow(5).height = 5;

    // Headers
    const headers = ['ID Maestro', 'Nombre Completo', 'Especialidad', 'Email', 'Teléfono', 'Clases que Imparte', 'Grados que Dirige'];
    const headerRow = worksheet.getRow(6);
    
    headers.forEach((header, index) => {
      const cell = headerRow.getCell(index + 1);
      cell.value = header;
      cell.font = { bold: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F8FF' }};
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    // Datos
    reportData.forEach((teacher, rowIndex) => {
      const row = worksheet.getRow(7 + rowIndex);
      const rowData = [
        teacher.teacherId,
        teacher.fullName,
        teacher.major || 'N/A',
        teacher.email,
        teacher.phone,
        teacher.classes.map(c => `${c.className} (${c.grade})`).join('; '),
        teacher.directedGrades.map(g => `${g.grade} - ${g.level}`).join('; ')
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
        
        if ([0].includes(colIndex)) {
          cell.alignment = { horizontal: 'center' };
        }
      });
    });

    // Ajustar columnas
    worksheet.columns = [
      { width: 12 }, { width: 25 }, { width: 20 }, { width: 25 },
      { width: 15 }, { width: 35 }, { width: 25 }
    ];

    const buffer = await workbook.xlsx.writeBuffer();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte-maestros-clases.xlsx"');
    res.send(Buffer.from(buffer));

  } catch (error) {
    console.error('❌ Error en generateTeachersClassesExcel:', error);
    throw error;
  }
}

// REPORTE DE MAESTROS Y CLASES - PDF
async function generateTeachersClassesPDF(reportData, res) {
  try {
    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte-maestros-clases.pdf"');

    doc.pipe(res);

    // Encabezado
    doc.fontSize(16).font('Helvetica-Bold').text('PRIMER TEMPLO BÍBLICO', { align: 'center' });
    doc.fontSize(14).text('REPORTE DE MAESTROS Y CLASES', { align: 'center' });
    doc.fontSize(10).text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, { align: 'center' });
    doc.text(`Total de maestros: ${reportData.length}`, { align: 'center' });
    doc.moveDown(1);

    doc.fontSize(10).font('Helvetica');
    
    reportData.forEach((teacher, index) => {
      if (index > 0 && doc.y > 650) {
        doc.addPage();
        doc.fontSize(10);
      }

      doc.font('Helvetica-Bold').text(`${teacher.fullName}`, { continued: true });
      doc.font('Helvetica').text(` - ID: ${teacher.teacherId}`);
      doc.text(`Especialidad: ${teacher.major || 'N/A'}`);
      doc.text(`Email: ${teacher.email} - Teléfono: ${teacher.phone}`);
      
      // Clases que imparte
      if (teacher.classes.length > 0) {
        doc.text('Clases que imparte:');
        teacher.classes.forEach(cls => {
          doc.text(`  • ${cls.className} - Grado: ${cls.grade} - Nivel: ${cls.level}`, { indent: 20 });
        });
      } else {
        doc.text('Clases que imparte: No asignadas');
      }
      
      // Grados que dirige
      if (teacher.directedGrades.length > 0) {
        doc.text('Grados que dirige:');
        teacher.directedGrades.forEach(grade => {
          doc.text(`  • ${grade.grade} - ${grade.level}`, { indent: 20 });
        });
      }
      
      doc.moveDown(0.8);
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);
    });

    doc.end();
  } catch (error) {
    console.error('❌ Error en generateTeachersClassesPDF:', error);
    throw error;
  }
}

// REPORTE DE NOTAS INDIVIDUALES - EXCEL
async function generateIndividualGradesExcel(reportData, res) {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Notas Individuales');

    // Información del reporte
    worksheet.mergeCells('A1:E1');
    worksheet.getCell('A1').value = 'PRIMER TEMPLO BÍBLICO - REPORTE DE NOTAS INDIVIDUALES';
    worksheet.getCell('A1').font = { bold: true, size: 16 };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A2:E2');
    worksheet.getCell('A2').value = `Estudiante: ${reportData.fullName}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A3:E3');
    worksheet.getCell('A3').value = `Grado: ${reportData.currentGrade} - Generado el: ${reportData.generatedDate}`;
    worksheet.getCell('A3').alignment = { horizontal: 'center' };

    // Espacio
    worksheet.getRow(5).height = 5;

    // Por cada corte evaluativo
    Object.keys(reportData.gradesByCut).forEach((cut, cutIndex) => {
      const startRow = 6 + (cutIndex * (reportData.gradesByCut[cut].length + 3));
      
      // Header del corte
      worksheet.mergeCells(`A${startRow}:E${startRow}`);
      worksheet.getCell(`A${startRow}`).value = `Corte Evaluativo: ${cut} - Promedio: ${reportData.cutAverages[cut]}`;
      worksheet.getCell(`A${startRow}`).font = { bold: true, color: { argb: 'FF0000FF' }};
      worksheet.getCell(`A${startRow}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFE4B5' }};

      // Headers de notas
      const headers = ['Tipo Evaluación', 'Clase', 'Calificación', 'Nota Máxima', 'Porcentaje'];
      const headerRow = worksheet.getRow(startRow + 1);
      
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

      // Datos del corte
      reportData.gradesByCut[cut].forEach((grade, gradeIndex) => {
        const row = worksheet.getRow(startRow + 2 + gradeIndex);
        const rowData = [
          grade.evaluationType,
          grade.className,
          grade.grade,
          grade.maxGrade,
          grade.percentage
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
    });

    // Ajustar columnas
    worksheet.columns = [
      { width: 20 }, { width: 25 }, { width: 15 }, { width: 15 }, { width: 15 }
    ];

    const buffer = await workbook.xlsx.writeBuffer();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="notas-individuales-${reportData.studentId}.xlsx"`);
    res.send(Buffer.from(buffer));

  } catch (error) {
    console.error('❌ Error en generateIndividualGradesExcel:', error);
    throw error;
  }
}

// REPORTE DE NOTAS INDIVIDUALES - PDF
async function generateIndividualGradesPDF(reportData, res) {
  try {
    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="notas-individuales-${reportData.studentId}.pdf"`);

    doc.pipe(res);

    // Encabezado
    doc.fontSize(16).font('Helvetica-Bold').text('PRIMER TEMPLO BÍBLICO', { align: 'center' });
    doc.fontSize(14).text('REPORTE DE NOTAS INDIVIDUALES', { align: 'center' });
    doc.fontSize(12).text(`Estudiante: ${reportData.fullName}`, { align: 'center' });
    doc.fontSize(10).text(`Grado: ${reportData.currentGrade} - ID: ${reportData.studentId}`, { align: 'center' });
    doc.text(`Generado el: ${reportData.generatedDate} - Total de notas: ${reportData.totalGrades}`, { align: 'center' });
    doc.moveDown(1);

    doc.fontSize(10).font('Helvetica');
    
    // Por cada corte evaluativo
    Object.keys(reportData.gradesByCut).forEach((cut, cutIndex) => {
      if (cutIndex > 0 && doc.y > 600) {
        doc.addPage();
      }

      doc.font('Helvetica-Bold').text(`Corte Evaluativo: ${cut}`, { underline: true });
      doc.text(`Promedio del corte: ${reportData.cutAverages[cut]}`);
      doc.moveDown(0.3);

      // Tabla de notas
      const startY = doc.y;
      let yPosition = startY;

      // Headers de la tabla
      doc.font('Helvetica-Bold').fontSize(9);
      doc.text('Tipo Evaluación', 50, yPosition, { width: 80 });
      doc.text('Clase', 130, yPosition, { width: 100 });
      doc.text('Calificación', 230, yPosition, { width: 60 });
      doc.text('Máxima', 290, yPosition, { width: 50 });
      doc.text('Porcentaje', 340, yPosition, { width: 60 });

      yPosition += 15;
      doc.moveTo(50, yPosition).lineTo(400, yPosition).stroke();
      yPosition += 5;

      // Datos de la tabla
      doc.font('Helvetica').fontSize(8);
      reportData.gradesByCut[cut].forEach((grade, index) => {
        if (yPosition > 700) {
          doc.addPage();
          yPosition = 50;
        }

        doc.text(grade.evaluationType, 50, yPosition, { width: 80 });
        doc.text(grade.className, 130, yPosition, { width: 100 });
        doc.text(grade.grade.toString(), 230, yPosition, { width: 60 });
        doc.text(grade.maxGrade.toString(), 290, yPosition, { width: 50 });
        doc.text(grade.percentage, 340, yPosition, { width: 60 });

        yPosition += 12;
      });

      doc.y = yPosition + 10;
      doc.moveDown(0.5);
    });

    doc.end();
  } catch (error) {
    console.error('❌ Error en generateIndividualGradesPDF:', error);
    throw error;
  }
}

// REPORTE DE PAGOS - EXCEL (SIN MONTOS TOTALES)
async function generatePaymentsExcel(reportData, res) {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Pagos');

    // Información del reporte
    worksheet.mergeCells('A1:H1');
    worksheet.getCell('A1').value = 'PRIMER TEMPLO BÍBLICO - REPORTE DE PAGOS';
    worksheet.getCell('A1').font = { bold: true, size: 16 };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A2:H2');
    worksheet.getCell('A2').value = `Generado el: ${new Date().toLocaleDateString('es-ES')}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    // Totales (SIN MONTOS)
    worksheet.mergeCells('A3:H3');
    worksheet.getCell('A3').value = `Total pagos: ${reportData.totals.totalPayments} | Pagados: ${reportData.totals.paidCount} | Pendientes: ${reportData.totals.pendingCount}`;
    worksheet.getCell('A3').font = { bold: true };
    worksheet.getCell('A3').alignment = { horizontal: 'center' };
    worksheet.getCell('A3').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE6FFE6' }};

    // Espacio
    worksheet.getRow(5).height = 5;

    // Headers (SIN MONTOS TOTALES)
    const headers = ['Estudiante', 'Grado', 'Fecha Pago', 'Monto Original', 'Tipo Descuento', '% Desc.', 'Monto Final', 'Estado'];
    const headerRow = worksheet.getRow(6);
    
    headers.forEach((header, index) => {
      const cell = headerRow.getCell(index + 1);
      cell.value = header;
      cell.font = { bold: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE6F0FA' }};
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    // Datos (SIN MONTOS TOTALES)
    reportData.payments.forEach((payment, rowIndex) => {
      const row = worksheet.getRow(7 + rowIndex);
      const rowData = [
        payment.studentName,
        payment.grade,
        formatDate(payment.paymentDate),
        `C$${payment.originalAmount.toFixed(2)}`,
        payment.discountType,
        `${payment.discountPercent}%`,
        `C$${payment.finalAmount.toFixed(2)}`,
        payment.status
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
        
        // Colorear según estado
        if (colIndex === 7) {
          cell.fill = { 
            type: 'pattern', 
            pattern: 'solid', 
            fgColor: { argb: payment.status === 'Pagado' ? 'FF90EE90' : 'FFFFB6C1' }
          };
        }
        
        if ([2, 4, 5, 6, 7].includes(colIndex)) {
          cell.alignment = { horizontal: 'center' };
        }
      });
    });

    // Ajustar columnas (SIN MONTOS TOTALES)
    worksheet.columns = [
      { width: 25 }, { width: 20 }, { width: 12 },
      { width: 15 }, { width: 15 }, { width: 10 }, 
      { width: 15 }, { width: 12 }
    ];

    const buffer = await workbook.xlsx.writeBuffer();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte-pagos.xlsx"');
    res.send(Buffer.from(buffer));

  } catch (error) {
    console.error('❌ Error en generatePaymentsExcel:', error);
    throw error;
  }
}

// REPORTE DE PAGOS - PDF
async function generatePaymentsPDF(reportData, res) {
  try {
    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte-pagos.pdf"');

    doc.pipe(res);

    // Encabezado
    doc.fontSize(16).font('Helvetica-Bold').text('PRIMER TEMPLO BÍBLICO', { align: 'center' });
    doc.fontSize(14).text('REPORTE DE PAGOS', { align: 'center' });
    doc.fontSize(10).text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, { align: 'center' });
    doc.text(`Total pagos: ${reportData.totals.totalPayments} | Monto total: C$${reportData.totals.totalAmount.toFixed(2)}`, { align: 'center' });
    doc.text(`Pagados: ${reportData.totals.paidCount} | Pendientes: ${reportData.totals.pendingCount}`, { align: 'center' });
    doc.moveDown(1);

    // Tabla
    let yPosition = doc.y;
    const headers = ['Estudiante', 'Fecha', 'Monto', 'Descuento', 'Final', 'Estado'];
    const columnWidths = [120, 60, 60, 60, 60, 60];

    doc.font('Helvetica-Bold').fontSize(8);
    let xPosition = 50;
    headers.forEach((header, i) => {
      doc.text(header, xPosition, yPosition, { width: columnWidths[i], align: 'center' });
      xPosition += columnWidths[i];
    });

    yPosition += 15;
    doc.moveTo(50, yPosition).lineTo(410, yPosition).stroke();

    doc.font('Helvetica').fontSize(7);
    
    reportData.payments.forEach((payment, index) => {
      if (yPosition > 700) {
        doc.addPage();
        yPosition = 50;
        // Redibujar headers
        doc.font('Helvetica-Bold').fontSize(8);
        xPosition = 50;
        headers.forEach((header, i) => {
          doc.text(header, xPosition, yPosition, { width: columnWidths[i], align: 'center' });
          xPosition += columnWidths[i];
        });
        yPosition += 15;
        doc.moveTo(50, yPosition).lineTo(410, yPosition).stroke();
        doc.font('Helvetica').fontSize(7);
      }

      const rowData = [
        payment.studentName.length > 20 ? payment.studentName.substring(0, 17) + '...' : payment.studentName,
        formatDate(payment.paymentDate),
        `C$${payment.finalAmount.toFixed(2)}`,
        `${payment.discountPercent}%`,
        `C$${payment.finalAmount.toFixed(2)}`,
        payment.status
      ];

      yPosition += 12;
      xPosition = 50;
      rowData.forEach((cell, i) => {
        // Color según estado
        if (i === 5) {
          doc.fillColor(payment.status === 'Pagado' ? 'green' : 'red');
        }
        
        doc.text(cell, xPosition, yPosition, { 
          width: columnWidths[i], 
          align: 'center' 
        });
        
        if (i === 5) {
          doc.fillColor('black');
        }
        xPosition += columnWidths[i];
      });
    });

    // Totales al final
    yPosition += 20;
    doc.font('Helvetica-Bold').fontSize(9);
    doc.text(`RESUMEN FINAL:`, 50, yPosition);
    yPosition += 15;
    doc.text(`Total de pagos: ${reportData.totals.totalPayments}`, 50, yPosition);
    doc.text(`Monto total: C$${reportData.totals.totalAmount.toFixed(2)}`, 200, yPosition);
    doc.text(`Total descuentos: C$${reportData.totals.totalDiscount.toFixed(2)}`, 350, yPosition);
    yPosition += 12;
    doc.text(`Pagados: ${reportData.totals.paidCount}`, 50, yPosition);
    doc.text(`Pendientes: ${reportData.totals.pendingCount}`, 200, yPosition);

    doc.end();
  } catch (error) {
    console.error('❌ Error en generatePaymentsPDF:', error);
    throw error;
  }
}

// REPORTE DE DEUDORES - EXCEL (SIN DEUDA TOTAL Y PROMEDIO)
async function generateDebtorsExcel(reportData, res) {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Deudores');

    // Información del reporte
    worksheet.mergeCells('A1:K1');
    worksheet.getCell('A1').value = 'PRIMER TEMPLO BÍBLICO - REPORTE DE DEUDORES';
    worksheet.getCell('A1').font = { bold: true, size: 16 };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A2:K2');
    worksheet.getCell('A2').value = `Generado el: ${new Date().toLocaleDateString('es-ES')}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    // Totales (SIN DEUDA TOTAL Y PROMEDIO)
    worksheet.mergeCells('A3:K3');
    worksheet.getCell('A3').value = `Total deudores: ${reportData.totals.totalDebtors}`;
    worksheet.getCell('A3').font = { bold: true };
    worksheet.getCell('A3').alignment = { horizontal: 'center' };
    worksheet.getCell('A3').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFE4E4' }};

    // Espacio
    worksheet.getRow(5).height = 5;

    // Headers
    const headers = ['Estudiante', 'Grado', 'Teléfono', 'Fecha Deuda', 'Días Vencido', 'Matrícula', 'Mobiliario', 'Tecnología', 'Biblioteca', 'Seguro', 'Total Deuda'];
    const headerRow = worksheet.getRow(6);
    
    headers.forEach((header, index) => {
      const cell = headerRow.getCell(index + 1);
      cell.value = header;
      cell.font = { bold: true };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFE4E4' }};
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
      cell.alignment = { horizontal: 'center' };
    });

    // Datos
    reportData.debtors.forEach((debtor, rowIndex) => {
      const row = worksheet.getRow(7 + rowIndex);
      const rowData = [
        debtor.studentName,
        debtor.grade,
        debtor.studentPhone,
        formatDate(debtor.debtDate),
        debtor.daysOverdue,
        `C$${debtor.debts.tuition.toFixed(2)}`,
        `C$${debtor.debts.forniture.toFixed(2)}`,
        `C$${debtor.debts.technology.toFixed(2)}`,
        `C$${debtor.debts.library.toFixed(2)}`,
        `C$${debtor.debts.schoolEnsurence.toFixed(2)}`,
        `C$${debtor.totalDebt.toFixed(2)}`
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
        
        // Resaltar deudas altas y días vencidos
        if (colIndex === 10 && debtor.totalDebt > 0) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFB6C1' }};
        }
        if (colIndex === 4 && debtor.daysOverdue > 30) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF0000' }};
          cell.font = { color: { argb: 'FFFFFFFF' }, bold: true };
        }
        
        if ([2, 3, 4].includes(colIndex)) {
          cell.alignment = { horizontal: 'center' };
        }
      });
    });

    // Ajustar columnas
    worksheet.columns = [
      { width: 25 }, { width: 20 }, { width: 15 },
      { width: 12 }, { width: 12 }, { width: 12 }, { width: 12 },
      { width: 12 }, { width: 12 }, { width: 12 }, { width: 15 }
    ];

    const buffer = await workbook.xlsx.writeBuffer();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte-deudores.xlsx"');
    res.send(Buffer.from(buffer));

  } catch (error) {
    console.error('❌ Error en generateDebtorsExcel:', error);
    throw error;
  }
}

// REPORTE DE DEUDORES - PDF
async function generateDebtorsPDF(reportData, res) {
  try {
    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte-deudores.pdf"');

    doc.pipe(res);

    // Encabezado
    doc.fontSize(16).font('Helvetica-Bold').text('PRIMER TEMPLO BÍBLICO', { align: 'center' });
    doc.fontSize(14).text('REPORTE DE DEUDORES', { align: 'center' });
    doc.fontSize(10).text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, { align: 'center' });
    doc.text(`Total deudores: ${reportData.totals.totalDebtors} | Deuda total: C$${reportData.totals.totalDebtAmount.toFixed(2)}`, { align: 'center' });
    doc.text(`Deuda promedio: C$${reportData.totals.averageDebt.toFixed(2)}`, { align: 'center' });
    doc.moveDown(1);

    doc.fontSize(9).font('Helvetica');
    
    reportData.debtors.forEach((debtor, index) => {
      if (index > 0 && doc.y > 650) {
        doc.addPage();
        doc.fontSize(9);
      }

      // Información del deudor
      doc.font('Helvetica-Bold').text(`${debtor.studentName}`, { continued: true });
      doc.font('Helvetica').text(` - ID Deuda: ${debtor.debtorId}`);
      doc.text(`Grado: ${debtor.grade} - Teléfono: ${debtor.studentPhone}`);
      doc.text(`Fecha deuda: ${formatDate(debtor.debtDate)} - Días vencido: ${debtor.daysOverdue}`);
      
      // Desglose de deudas
      doc.text('Desglose de deudas:');
      doc.text(`  • Matrícula: C$${debtor.debts.tuition.toFixed(2)}`, { indent: 20 });
      doc.text(`  • Mobiliario: C$${debtor.debts.forniture.toFixed(2)}`, { indent: 20 });
      doc.text(`  • Tecnología: C$${debtor.debts.technology.toFixed(2)}`, { indent: 20 });
      doc.text(`  • Biblioteca: C$${debtor.debts.library.toFixed(2)}`, { indent: 20 });
      doc.text(`  • Seguro escolar: C$${debtor.debts.schoolEnsurence.toFixed(2)}`, { indent: 20 });
      
      // Total
      doc.font('Helvetica-Bold').text(`TOTAL DEUDA: C$${debtor.totalDebt.toFixed(2)} - ${debtor.debtPercentage} del total esperado`);
      
      // Resaltar deudas críticas
      if (debtor.daysOverdue > 30) {
        doc.fillColor('red').text(`¡DEUDA VENCIDA! - ${debtor.daysOverdue} días de atraso`, { indent: 20 });
        doc.fillColor('black');
      }
      
      doc.moveDown(0.8);
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);
    });

    doc.end();
  } catch (error) {
    console.error('❌ Error en generateDebtorsPDF:', error);
    throw error;
  }
}

// FUNCIÓN AUXILIAR PARA FORMATEAR FECHAS
function formatDate(dateString) {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  } catch (error) {
    return 'Fecha inválida';
  }
}

// --- ENDPOINT DE DIAGNÓSTICO ---
export async function diagnoseGradeProblems(req, res) {
  try {
    const { grade } = req.query;
    
    if (!grade) {
      return res.status(400).json({
        success: false,
        error: 'El parámetro grade es requerido'
      });
    }

    const diagnosis = await diagnoseGradeIssues(grade);
    
    res.json({
      success: true,
      data: diagnosis
    });

  } catch (error) {
    console.error('❌ Error en diagnoseGradeProblems:', error);
    res.status(500).json({
      success: false,
      error: 'Error en diagnóstico: ' + error.message
    });
  }
}
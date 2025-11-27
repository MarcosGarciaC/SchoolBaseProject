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
    
    console.log('🎯 generateStudentsTutorsReport llamado con:', { format });
    
    const filters = { format };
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

    // Información del reporte
    worksheet.mergeCells('A1:F1');
    worksheet.getCell('A1').value = 'PRIMER TEMPLO BÍBLICO - REPORTE DE BOLETINES';
    worksheet.getCell('A1').font = { bold: true, size: 16 };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A2:F2');
    worksheet.getCell('A2').value = `Generado el: ${new Date().toLocaleDateString('es-ES')}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A3:F3');
    worksheet.getCell('A3').value = `Total de estudiantes: ${reportData.length}`;
    worksheet.getCell('A3').alignment = { horizontal: 'center' };

    // Espacio
    worksheet.getRow(5).height = 5;

    // Headers (SIN ID)
    const headers = ['Nombre Completo', 'Grado Actual', 'Año Matrícula', 'Promedio General', 'Total Notas', 'Cortes Evaluativos'];
    const headerRow = worksheet.getRow(6);
    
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

    // Datos (SIN ID)
    reportData.forEach((student, rowIndex) => {
      const row = worksheet.getRow(7 + rowIndex);
      const rowData = [
        student.fullName,
        student.currentGrade,
        student.enrollmentYear,
        student.averageGrade,
        student.totalGrades,
        student.evaluativeCuts.map(cut => `${cut.cut}: ${cut.grade}`).join(', ')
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
        
        // Centrar algunas columnas
        if ([2, 3, 4].includes(colIndex)) {
          cell.alignment = { horizontal: 'center' };
        }
      });
    });

    // Ajustar columnas (SIN ID)
    worksheet.columns = [
      { width: 30 }, { width: 20 }, { width: 15 }, 
      { width: 15 }, { width: 12 }, { width: 40 }
    ];

    const buffer = await workbook.xlsx.writeBuffer();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte-boletines.xlsx"');
    res.send(Buffer.from(buffer));

  } catch (error) {
    console.error('❌ Error en generateGradeReportsExcel:', error);
    throw error;
  }
}

// REPORTE DE BOLETINES - PDF (SIN ID)
async function generateGradeReportsPDF(reportData, res) {
  try {
    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte-boletines.pdf"');

    doc.pipe(res);

    // Encabezado
    doc.fontSize(16).font('Helvetica-Bold').text('PRIMER TEMPLO BÍBLICO', { align: 'center' });
    doc.fontSize(14).text('REPORTE DE BOLETINES', { align: 'center' });
    doc.fontSize(10).text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, { align: 'center' });
    doc.text(`Total de estudiantes: ${reportData.length}`, { align: 'center' });
    doc.moveDown(1);

    doc.fontSize(10).font('Helvetica');
    
    reportData.forEach((student, index) => {
      // Verificar si necesita nueva página
      if (index > 0 && doc.y > 700) {
        doc.addPage();
        doc.fontSize(10);
      }

      // Información del estudiante (SIN ID)
      doc.font('Helvetica-Bold').text(`${student.fullName}`);
      doc.font('Helvetica').text(`Grado: ${student.currentGrade} - Año matrícula: ${student.enrollmentYear}`);
      doc.text(`Promedio general: ${student.averageGrade} - Total de notas: ${student.totalGrades}`);
      
      // Cortes evaluativos
      if (student.evaluativeCuts.length > 0) {
        doc.text('Cortes evaluativos:');
        student.evaluativeCuts.forEach(cut => {
          doc.text(`  • ${cut.cut}: ${cut.grade} - ${cut.className}`, { indent: 20 });
        });
      }
      
      doc.moveDown(0.8);
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);
    });

    doc.end();
  } catch (error) {
    console.error('❌ Error en generateGradeReportsPDF:', error);
    throw error;
  }
}

// REPORTE DE ESTUDIANTES Y TUTORES - EXCEL (SIN ID)
async function generateStudentsTutorsExcel(reportData, res) {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Estudiantes y Tutores');

    // Información del reporte
    worksheet.mergeCells('A1:G1');
    worksheet.getCell('A1').value = 'PRIMER TEMPLO BÍBLICO - REPORTE DE ESTUDIANTES Y TUTORES';
    worksheet.getCell('A1').font = { bold: true, size: 16 };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A2:G2');
    worksheet.getCell('A2').value = `Generado el: ${new Date().toLocaleDateString('es-ES')}`;
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    worksheet.mergeCells('A3:G3');
    worksheet.getCell('A3').value = `Total de estudiantes: ${reportData.length}`;
    worksheet.getCell('A3').alignment = { horizontal: 'center' };

    // Espacio
    worksheet.getRow(5).height = 5;

    // Headers (SIN ID)
    const headers = ['Nombre Estudiante', 'Género', 'Fecha Nac.', 'Teléfono', 'Tutores', 'Años Matrícula', 'Grado Actual'];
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

    // Datos (SIN ID)
    reportData.forEach((student, rowIndex) => {
      const row = worksheet.getRow(7 + rowIndex);
      const rowData = [
        student.fullName,
        student.gender,
        formatDate(student.birthDate),
        student.phone,
        student.tutors.map(t => `${t.fullName} (${t.relationship})`).join('; '),
        student.enrollmentYears.join(', '),
        student.currentGrade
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
        
        if ([1].includes(colIndex)) {
          cell.alignment = { horizontal: 'center' };
        }
      });
    });

    // Ajustar columnas (SIN ID)
    worksheet.columns = [
      { width: 30 }, { width: 10 }, { width: 12 },
      { width: 15 }, { width: 35 }, { width: 20 }, { width: 20 }
    ];

    const buffer = await workbook.xlsx.writeBuffer();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte-estudiantes-tutores.xlsx"');
    res.send(Buffer.from(buffer));

  } catch (error) {
    console.error('❌ Error en generateStudentsTutorsExcel:', error);
    throw error;
  }
}

// REPORTE DE ESTUDIANTES Y TUTORES - PDF
async function generateStudentsTutorsPDF(reportData, res) {
  try {
    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte-estudiantes-tutores.pdf"');

    doc.pipe(res);

    // Encabezado
    doc.fontSize(16).font('Helvetica-Bold').text('PRIMER TEMPLO BÍBLICO', { align: 'center' });
    doc.fontSize(14).text('REPORTE DE ESTUDIANTES Y TUTORES', { align: 'center' });
    doc.fontSize(10).text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, { align: 'center' });
    doc.text(`Total de estudiantes: ${reportData.length}`, { align: 'center' });
    doc.moveDown(1);

    doc.fontSize(10).font('Helvetica');
    
    reportData.forEach((student, index) => {
      if (index > 0 && doc.y > 650) {
        doc.addPage();
        doc.fontSize(10);
      }

      doc.font('Helvetica-Bold').text(`${student.fullName}`, { continued: true });
      doc.font('Helvetica').text(` - ID: ${student.studentId}`);
      doc.text(`Género: ${student.gender} - Fecha nacimiento: ${formatDate(student.birthDate)}`);
      doc.text(`Teléfono: ${student.phone}`);
      doc.text(`Grado actual: ${student.currentGrade}`);
      doc.text(`Años de matrícula: ${student.enrollmentYears.join(', ')}`);
      
      // Tutores
      if (student.tutors.length > 0) {
        doc.text('Tutores:');
        student.tutors.forEach(tutor => {
          doc.text(`  • ${tutor.fullName} - ${tutor.relationship}`, { indent: 20 });
          doc.text(`    Tel: ${tutor.phone} - Email: ${tutor.email || 'N/A'}`, { indent: 20 });
        });
      } else {
        doc.text('Tutores: No registrados');
      }
      
      doc.moveDown(0.8);
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);
    });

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
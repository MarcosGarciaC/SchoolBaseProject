import {
  generateAttendanceReport,
  generateAssignmentGradesReport,
  generateAverageGradesReport,
  generateTopStudentsReport
} from '../controllers/reportController.js';

import {
  getAttendanceReport,
  getAssignmentGradesReport,
  getAverageGradesReport,
  getTopStudentsReport
} from '../services/reportsServices.js';

// Mock de servicios
jest.mock('../services/reportsServices.js');

// Mock de las funciones de exportación Excel/PDF
jest.mock('../controllers/reportController.js', () => {
  const originalModule = jest.requireActual('../controllers/reportController.js');
  return {
    ...originalModule,
    generateAttendanceExcel: jest.fn(),
    generateAttendancePDF: jest.fn(),
    generateAssignmentGradesExcel: jest.fn(),
    generateAssignmentGradesPDF: jest.fn(),
    generateAverageGradesExcel: jest.fn(),
    generateAverageGradesPDF: jest.fn(),
    generateTopStudentsExcel: jest.fn(),
    generateTopStudentsPDF: jest.fn(),
  };
});

import {
  generateAttendanceExcel,
  generateAttendancePDF,
  generateAssignmentGradesExcel,
  generateAssignmentGradesPDF,
  generateAverageGradesExcel,
  generateAverageGradesPDF,
  generateTopStudentsExcel,
  generateTopStudentsPDF,
} from '../controllers/reportController.js';


// Mock de req y res
const mockReq = (params = {}, query = {}) => ({
  params,
  query
});

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  res.headersSent = false;
  return res;
};

describe("generateAttendanceReport", () => {
  test("Debe retornar 400 si falta levelClassId", async () => {
    const req = mockReq({}, {});
    const res = mockRes();

    await generateAttendanceReport(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("Debe llamar a getAttendanceReport con parámetros correctos", async () => {
    getAttendanceReport.mockResolvedValue({ test: true });

    const req = mockReq({ levelClassId: "1", format: "excel" }, { startDate: "2024-01-01", endDate: "2024-01-31" });
    const res = mockRes();

    await generateAttendanceReport(req, res);

    expect(getAttendanceReport).toHaveBeenCalledWith("1", "2024-01-01", "2024-01-31");
  });
});

describe("generateAssignmentGradesReport", () => {
  test("Debe retornar 400 si falta levelClassId", async () => {
    const req = mockReq({}, {});
    const res = mockRes();

    await generateAssignmentGradesReport(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("Debe llamar a getAssignmentGradesReport", async () => {
    getAssignmentGradesReport.mockResolvedValue({ test: true });

    const req = mockReq({ levelClassId: "9", format: "excel" });
    const res = mockRes();

    await generateAssignmentGradesReport(req, res);

    expect(getAssignmentGradesReport).toHaveBeenCalledWith("9");
  });
});

describe("generateAverageGradesReport", () => {
  test("Debe retornar 400 si falta levelClassId", async () => {
    const req = mockReq({}, {});
    const res = mockRes();

    await generateAverageGradesReport(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("Debe llamar a getAverageGradesReport con partial=all por defecto", async () => {
    getAverageGradesReport.mockResolvedValue({ test: true });

    const req = mockReq({ levelClassId: "5", format: "excel" });
    const res = mockRes();

    await generateAverageGradesReport(req, res);

    expect(getAverageGradesReport).toHaveBeenCalledWith("5", "all");
  });
});

describe("generateTopStudentsReport", () => {
  test("Debe retornar 400 si falta levelClassId", async () => {
    const req = mockReq({}, {});
    const res = mockRes();

    await generateTopStudentsReport(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("Debe llamar a getTopStudentsReport con valores correctos", async () => {
    getTopStudentsReport.mockResolvedValue({ test: true });

    const req = mockReq(
      { levelClassId: "20", format: "excel" },
      { partial: "1", topCount: "5" }
    );

    const res = mockRes();

    await generateTopStudentsReport(req, res);

    expect(getTopStudentsReport).toHaveBeenCalledWith("20", 5, "1");
  });
});
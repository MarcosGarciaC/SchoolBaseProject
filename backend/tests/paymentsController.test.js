import {
  getPayments,
  getPayment,
  createPayment,
  editPayment,
  removePayment,
  getDebtorsByMonth,
  getPayersByMonth,
  getPaymentsReportController
} from '../controllers/paymentController.js';

import {
  getAllPayments,
  getPaymentById,
  addPayment,
  updatePayment,
  deletePayment,
  getStudentsWhoOweMonth,
  getPayersByMonthAndYear,
  getPaymentsReport,
} from '../services/paymentsService.js';

jest.mock('../services/paymentsService.js');

// Mock para req y res
const mockReq = (data = {}) => data;
const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  return res;
};

describe("Payments Controller", () => {
  test("getPayments debe devolver lista de pagos", async () => {
    const mockData = [{ id: 1 }];
    getAllPayments.mockResolvedValue(mockData);

    const req = mockReq();
    const res = mockRes();

    await getPayments(req, res);

    expect(res.json).toHaveBeenCalledWith(mockData);
  });

  test("getPayments debe manejar errores", async () => {
    getAllPayments.mockRejectedValue(new Error("DB error"));

    const req = mockReq();
    const res = mockRes();

    await getPayments(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });

  test("getPayment devuelve un pago por id", async () => {
    const mockData = { id: 10 };
    getPaymentById.mockResolvedValue(mockData);

    const req = mockReq({ params: { id: 10 } });
    const res = mockRes();

    await getPayment(req, res);

    expect(res.json).toHaveBeenCalledWith(mockData);
  });

  test("getPayment maneja errores", async () => {
    getPaymentById.mockRejectedValue(new Error("error"));

    const req = mockReq({ params: { id: 10 } });
    const res = mockRes();

    await getPayment(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });

  test("createPayment crea un pago", async () => {
    const mockData = { id: 5 };
    addPayment.mockResolvedValue(mockData);

    const req = mockReq({ body: { amount: 100 } });
    const res = mockRes();

    await createPayment(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(mockData);
  });

  test("createPayment maneja errores", async () => {
    addPayment.mockRejectedValue(new Error("error"));

    const req = mockReq({ body: {} });
    const res = mockRes();

    await createPayment(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });

  test("editPayment actualiza un pago", async () => {
    const mockData = { id: 20 };
    updatePayment.mockResolvedValue(mockData);

    const req = mockReq({ params: { id: 20 }, body: {} });
    const res = mockRes();

    await editPayment(req, res);

    expect(res.json).toHaveBeenCalledWith(mockData);
  });

  test("editPayment maneja errores", async () => {
    updatePayment.mockRejectedValue(new Error("error"));

    const req = mockReq({ params: { id: 20 }, body: {} });
    const res = mockRes();

    await editPayment(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });

  test("removePayment elimina un pago", async () => {
    deletePayment.mockResolvedValue();

    const req = mockReq({ params: { id: 2 } });
    const res = mockRes();

    await removePayment(req, res);

    expect(res.status).toHaveBeenCalledWith(204);
    expect(res.send).toHaveBeenCalled();
  });

  test("removePayment maneja errores", async () => {
    deletePayment.mockRejectedValue(new Error("error"));

    const req = mockReq({ params: { id: 2 } });
    const res = mockRes();

    await removePayment(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });

  test("getDebtorsByMonth retorna lista de deudores", async () => {
    const mockData = [{ student: "Ana" }];
    getStudentsWhoOweMonth.mockResolvedValue(mockData);

    const req = mockReq({ params: { month: "5", year: "2024" } });
    const res = mockRes();

    await getDebtorsByMonth(req, res);

    expect(res.json).toHaveBeenCalledWith(mockData);
  });

  test("getDebtorsByMonth maneja errores", async () => {
    getStudentsWhoOweMonth.mockRejectedValue(new Error("error"));

    const req = mockReq({ params: { month: "5", year: "2024" } });
    const res = mockRes();

    await getDebtorsByMonth(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });

  test("getPayersByMonth valida parámetros inválidos", async () => {
    const req = mockReq({ params: { month: "x", year: "" } });
    const res = mockRes();

    await getPayersByMonth(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("getPayersByMonth retorna 404 si no hay pagadores", async () => {
    getPayersByMonthAndYear.mockResolvedValue([]);

    const req = mockReq({ params: { month: "5", year: "2024" } });
    const res = mockRes();

    await getPayersByMonth(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  test("getPayersByMonth lista pagadores", async () => {
    const mockData = [{ student: "Carlos" }];
    getPayersByMonthAndYear.mockResolvedValue(mockData);

    const req = mockReq({ params: { month: "5", year: "2024" } });
    const res = mockRes();

    await getPayersByMonth(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(mockData);
  });

  test("getPayersByMonth maneja errores", async () => {
    getPayersByMonthAndYear.mockRejectedValue(new Error("error"));

    const req = mockReq({ params: { month: "5", year: "2024" } });
    const res = mockRes();

    await getPayersByMonth(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });

  test("getPaymentsReportController devuelve reporte", async () => {
    const mockData = [{ total: 1000 }];
    getPaymentsReport.mockResolvedValue(mockData);

    const req = mockReq();
    const res = mockRes();

    await getPaymentsReportController(req, res);

    expect(res.json).toHaveBeenCalledWith(mockData);
  });

  test("getPaymentsReportController maneja errores", async () => {
    getPaymentsReport.mockRejectedValue(new Error("error"));

    const req = mockReq();
    const res = mockRes();

    await getPaymentsReportController(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });
});
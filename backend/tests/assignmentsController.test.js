import {
  getAssignments,
  getAssignment,
  createAssignment,
  editAssignment,
  removeAssignment,
  getAssignmentsByClassIdController,
  getAssignmentTotalsController,
  validateAssignmentTotalController
} from "../controllers/assignmentController.js";

import * as assignmentService from "../services/assignmentService.js";

// Mock del servicio completo
jest.mock("../services/assignmentService.js");

// Helper para mockear req/res
function mockResponse() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  return res;
}

describe("🧪 assignmentController", () => {
  test("getAssignments → devuelve lista de asignaciones con res.json()", async () => {
    const req = {};
    const res = mockResponse();

    assignmentService.getAllAssignments.mockResolvedValue([{ id: 1, title: "Tarea 1" }]);

    await getAssignments(req, res);

    expect(res.json).toHaveBeenCalledWith([{ id: 1, title: "Tarea 1" }]);
  });

  test("getAssignments → maneja error con status 500", async () => {
    const req = {};
    const res = mockResponse();

    assignmentService.getAllAssignments.mockRejectedValue(new Error("DB error"));

    await getAssignments(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
  });

  test("getAssignment → devuelve 400 si el ID es inválido", async () => {
    const req = { params: { id: "abc" } };
    const res = mockResponse();

    await getAssignment(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("getAssignment → devuelve 404 si no existe", async () => {
    const req = { params: { id: 10 } };
    const res = mockResponse();

    assignmentService.getAssignmentById.mockResolvedValue(null);

    await getAssignment(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  test("getAssignment → devuelve asignación correcta", async () => {
    const req = { params: { id: 1 } };
    const res = mockResponse();

    assignmentService.getAssignmentById.mockResolvedValue({ id: 1, title: "Test" });

    await getAssignment(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: "Asignación obtenida correctamente.",
      data: { id: 1, title: "Test" }
    });
  });

  test("createAssignment → 400 si faltan campos obligatorios", async () => {
    const req = { body: { title: "Sin level_classesid" } };
    const res = mockResponse();

    await createAssignment(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("createAssignment → 400 si max_score es inválido", async () => {
    const req = { body: { level_classesid: 1, title: "Tarea", due_date: "2024-01-01", max_score: 200 } };
    const res = mockResponse();

    await createAssignment(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("createAssignment → crea correctamente una asignación", async () => {
    const req = { body: { level_classesid: 1, title: "Tarea", due_date: "2024-01-01", max_score: 50 } };
    const res = mockResponse();

    assignmentService.addAssignment.mockResolvedValue({ id: 1 });

    await createAssignment(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalled();
  });

  test("editAssignment → 400 si el ID es inválido", async () => {
    const req = { params: { id: "abc" }, body: {} };
    const res = mockResponse();

    await editAssignment(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("editAssignment → 404 si no existe", async () => {
    const req = { params: { id: 5 }, body: {} };
    const res = mockResponse();

    assignmentService.updateAssignment.mockResolvedValue(null);

    await editAssignment(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  test("editAssignment → actualiza correctamente", async () => {
    const req = { params: { id: 1 }, body: { title: "Nuevo" } };
    const res = mockResponse();

    assignmentService.updateAssignment.mockResolvedValue({ id: 1, title: "Nuevo" });

    await editAssignment(req, res);

    expect(res.json).toHaveBeenCalled();
  });

  test("removeAssignment → 400 si ID inválido", async () => {
    const req = { params: { id: "abc" } };
    const res = mockResponse();

    await removeAssignment(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("removeAssignment → elimina correctamente", async () => {
    const req = { params: { id: 1 } };
    const res = mockResponse();

    assignmentService.deleteAssignment.mockResolvedValue();

    await removeAssignment(req, res);

    expect(res.status).toHaveBeenCalledWith(204);
  });

  test("getAssignmentsByClassIdController → 400 si classid inválido", async () => {
    const req = { params: { classid: "xx" } };
    const res = mockResponse();

    await getAssignmentsByClassIdController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("getAssignmentsByClassIdController → 404 si no hay datos", async () => {
    const req = { params: { classid: 1 } };
    const res = mockResponse();

    assignmentService.getAssignmentsByClassId.mockResolvedValue([]);

    await getAssignmentsByClassIdController(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  test("getAssignmentsByClassIdController → devuelve asignaciones", async () => {
    const req = { params: { classid: 1 } };
    const res = mockResponse();

    assignmentService.getAssignmentsByClassId.mockResolvedValue([{ id: 1 }]);

    await getAssignmentsByClassIdController(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
  });

  test("getAssignmentTotalsController → 400 si ID inválido", async () => {
    const req = { params: { levelClassId: "abc" } };
    const res = mockResponse();

    await getAssignmentTotalsController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("getAssignmentTotalsController → devuelve totales", async () => {
    const req = { params: { levelClassId: 1 } };
    const res = mockResponse();

    assignmentService.getAssignmentTotalsByPartial.mockResolvedValue({ I: 50 });

    await getAssignmentTotalsController(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
  });

  test("validateAssignmentTotalController → 400 si faltan campos", async () => {
    const req = { body: { max_score: 10 } };
    const res = mockResponse();

    await validateAssignmentTotalController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("validateAssignmentTotalController → valida correctamente", async () => {
    const req = { body: { level_classesid: 1, semester_cut: "I P", max_score: 30 } };
    const res = mockResponse();

    assignmentService.validateAssignmentTotal.mockResolvedValue({
      isValid: true,
      message: "OK",
      total: 80,
      currentCount: 3
    });

    await validateAssignmentTotalController(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
  });
});
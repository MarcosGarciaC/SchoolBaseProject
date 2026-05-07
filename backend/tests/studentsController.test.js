import { getStudents } from "../controllers/studentController.js";
import { getAllStudents } from "../services/studentsService.js";

// ⛔ Evita llamar al servicio real
jest.mock("../services/studentsService.js");

describe("getStudents controller", () => {
  test("Debe devolver la lista de estudiantes con res.json()", async () => {
    // Simular datos que devolvería el servicio
    const fakeStudents = [{ id: 1, name: "Juan" }];

    getAllStudents.mockResolvedValue(fakeStudents);

    // Mock de req y res
    const req = {};
    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    // Ejecutar el controlador
    await getStudents(req, res);

    // Verificaciones
    expect(getAllStudents).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(fakeStudents);
  });

  test("Debe manejar errores y devolver res.status(500)", async () => {
    getAllStudents.mockRejectedValue(new Error("DB error"));

    const req = {};
    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    await getStudents(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "DB error" });
  });
});
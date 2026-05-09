import { removeStudent } from "../controllers/studentController.js";
import { deleteStudent } from "../services/studentsService.js";

// Mockear service
jest.mock("../services/studentsService.js");

describe("removeStudent controller", () => {

  test("Debe eliminar un student correctamente", async () => {

    // Simular eliminación exitosa
    deleteStudent.mockResolvedValue([]);

    // Mock req y res
    const req = {
      params: {
        id: 1
      }
    };

    const res = {
      send: jest.fn(),
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    // Ejecutar controller
    await removeStudent(req, res);

    // Verificaciones
    expect(deleteStudent).toHaveBeenCalledWith(1);

    expect(res.status).toHaveBeenCalledWith(204);

    expect(res.send).toHaveBeenCalled();
  });

  test("Debe manejar errores y devolver status 500", async () => {

    // Simular error
    deleteStudent.mockRejectedValue(
      new Error("Delete error")
    );

    // Mock req y res
    const req = {
      params: {
        id: 1
      }
    };

    const res = {
      send: jest.fn(),
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    // Ejecutar controller
    await removeStudent(req, res);

    // Verificaciones
    expect(res.status).toHaveBeenCalledWith(500);

    expect(res.json).toHaveBeenCalledWith({
      error: "Delete error"
    });
  });

});
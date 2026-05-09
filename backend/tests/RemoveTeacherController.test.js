import { removeTeacher } from "../controllers/teacherController.js";
import { deleteTeacher } from "../services/teachersServices.js";

// Mockear service
jest.mock("../services/teachersServices.js");

describe("removeTeacher controller", () => {

  test("Debe eliminar un teacher correctamente", async () => {

    // Simular eliminación exitosa
    deleteTeacher.mockResolvedValue([]);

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
    await removeTeacher(req, res);

    // Verificaciones
    expect(deleteTeacher).toHaveBeenCalledWith(1);

    expect(res.status).toHaveBeenCalledWith(204);

    expect(res.send).toHaveBeenCalled();
  });

  test("Debe manejar errores y devolver status 500", async () => {

    // Simular error
    deleteTeacher.mockRejectedValue(
      new Error("Delete error")
    );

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
    await removeTeacher(req, res);

    // Verificaciones
    expect(res.status).toHaveBeenCalledWith(500);

    expect(res.json).toHaveBeenCalledWith({
      error: "Delete error"
    });
  });

});
import { deleteActaController } from "../controllers/actaController.js";
import { deleteActa } from "../services/actaService.js";

jest.mock("../services/actaService.js");

describe("deleteActaController", () => {
  test("Debe eliminar una acta por id", async () => {
    deleteActa.mockResolvedValue({ message: "Acta eliminada correctamente" });

    const req = {
      params: {
        id: 1
      }
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await deleteActaController(req, res);

    expect(deleteActa).toHaveBeenCalledWith(1);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: "Acta eliminada correctamente" });
  });

  test("Debe manejar errores y devolver status 500", async () => {
    deleteActa.mockRejectedValue(new Error("Error al eliminar acta"));

    const req = {
      params: {
        id: 1
      }
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await deleteActaController(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Error al eliminar acta"
    });
  });
});

import { getActaByIdController } from "../controllers/actaController.js";
import { getActaById } from "../services/actaService.js";

jest.mock("../services/actaService.js");

describe("getActaByIdController", () => {
  test("Debe devolver una acta por id", async () => {
    const fakeActa = {
      actaid: 1,
      title: "Acta de reunión",
      description: "Acta de prueba",
      date: "2026-05-13"
    };

    getActaById.mockResolvedValue(fakeActa);

    const req = {
      params: {
        id: 1
      }
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await getActaByIdController(req, res);

    expect(getActaById).toHaveBeenCalledWith(1);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(fakeActa);
  });

  test("Debe manejar errores y devolver status 500", async () => {
    getActaById.mockRejectedValue(new Error("Acta no encontrada"));

    const req = {
      params: {
        id: 1
      }
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await getActaByIdController(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Acta no encontrada"
    });
  });
});

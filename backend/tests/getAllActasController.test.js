import { getAllActasController } from "../controllers/actaController.js";
import { getAllActas } from "../services/actaService.js";

jest.mock("../services/actaService.js");

describe("getAllActasController", () => {
  test("Debe devolver todas las actas", async () => {
    const fakeActas = [
      {
        actaid: 1,
        title: "Acta de reunión",
        description: "Descripción de prueba",
        date: "2026-05-13"
      },
      {
        actaid: 2,
        title: "Acta de seguimiento",
        description: "Otra descripción",
        date: "2026-05-14"
      }
    ];

    getAllActas.mockResolvedValue(fakeActas);

    const req = {};
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await getAllActasController(req, res);

    expect(getAllActas).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(fakeActas);
  });

  test("Debe manejar errores y devolver status 500", async () => {
    getAllActas.mockRejectedValue(new Error("Error interno"));

    const req = {};
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await getAllActasController(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Error interno"
    });
  });
});

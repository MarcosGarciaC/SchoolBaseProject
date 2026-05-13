import { createActaController } from "../controllers/actaController.js";
import { createActa } from "../services/actaService.js";

jest.mock("../services/actaService.js");

describe("createActaController", () => {
  test("Debe crear una nueva acta y devolverla", async () => {
    const newActa = {
      title: "Acta de prueba",
      description: "Descripción de creatActa",
      date: "2026-05-13"
    };

    const createdActa = {
      actaid: 1,
      ...newActa
    };

    createActa.mockResolvedValue(createdActa);

    const req = {
      body: newActa
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await createActaController(req, res);

    expect(createActa).toHaveBeenCalledWith(newActa);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(createdActa);
  });

  test("Debe manejar errores y devolver status 500", async () => {
    createActa.mockRejectedValue(new Error("Error al crear acta"));

    const req = {
      body: {
        title: "Acta de prueba",
        description: "Descripción de error",
        date: "2026-05-13"
      }
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await createActaController(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Error al crear acta"
    });
  });
});

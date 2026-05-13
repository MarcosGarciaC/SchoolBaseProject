import { updateActaController } from "../controllers/actaController.js";
import { updateActa } from "../services/actaService.js";

jest.mock("../services/actaService.js");

describe("updateActaController", () => {
  test("Debe actualizar una acta y devolverla", async () => {
    const actaId = 1;
    const updates = {
      title: "Acta actualizada",
      description: "Descripción actualizada"
    };

    const updatedActa = {
      actaid: actaId,
      ...updates,
      date: "2026-05-13"
    };

    updateActa.mockResolvedValue(updatedActa);

    const req = {
      params: {
        id: actaId
      },
      body: updates
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await updateActaController(req, res);

    expect(updateActa).toHaveBeenCalledWith(actaId, updates);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(updatedActa);
  });

  test("Debe manejar errores y devolver status 500", async () => {
    updateActa.mockRejectedValue(new Error("Error al actualizar acta"));

    const req = {
      params: {
        id: 1
      },
      body: {
        title: "Acta con error"
      }
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await updateActaController(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Error al actualizar acta"
    });
  });
});

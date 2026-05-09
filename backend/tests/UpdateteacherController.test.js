import { editTeacher } from "../controllers/teacherController.js";
import { updateTeacher } from "../services/teachersServices.js";

// Mockear service
jest.mock("../services/teachersServices.js");

describe("editTeacher controller", () => {

  beforeEach(() => {
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("Debe actualizar un teacher correctamente", async () => {

    // Datos simulados
    const fakeUpdates = {
      first_name: "Juan Actualizado",
      major: "Física"
    };

    // Archivo simulado
    const fakeFile = {
      originalname: "photo.jpg",
      mimetype: "image/jpeg",
      buffer: Buffer.from("fake-image")
    };

    // Respuesta simulada
    const fakeResponse = [
      {
        teacherid: 1,
        first_name: "Juan Actualizado",
        major: "Física",
        photo: "https://test.com/photo.jpg"
      }
    ];

    // Simular respuesta exitosa
    updateTeacher.mockResolvedValue(fakeResponse);

    // Mock req y res
    const req = {
      params: {
        id: 1
      },
      body: fakeUpdates,
      file: fakeFile
    };

    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    // Ejecutar controller
    await editTeacher(req, res);

    // Verificaciones
    expect(updateTeacher).toHaveBeenCalledWith(
      1,
      fakeUpdates,
      fakeFile
    );

    expect(res.status).toHaveBeenCalledWith(200);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: fakeResponse
    });
  });

  test("Debe manejar errores y devolver status 500", async () => {

    // Simular error
    updateTeacher.mockRejectedValue(
      new Error("Update error")
    );

    // Mock req y res
    const req = {
      params: {
        id: 1
      },
      body: {},
      file: null
    };

    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    // Ejecutar controller
    await editTeacher(req, res);

    // Verificaciones
    expect(res.status).toHaveBeenCalledWith(500);

    expect(res.json).toHaveBeenCalledWith({
      error: "Update error"
    });
  });

});
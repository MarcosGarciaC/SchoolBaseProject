import { createTeacher } from "../controllers/teacherController.js";
import { addTeacher } from "../services/teachersServices.js";

// Mockear service
jest.mock("../services/teachersServices.js");

beforeEach(() => {
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("createTeacher controller", () => {

  test("Debe crear un teacher correctamente", async () => {

    // Datos simulados
    const fakeTeacher = {
      first_name: "Juan",
      last_name: "Perez",
      email_address: "juan@test.com"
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
        ...fakeTeacher,
        photo: "https://test.com/photo.jpg"
      }
    ];

    // Mock del service
    addTeacher.mockResolvedValue(fakeResponse);

    // Mock req y res
    const req = {
      body: fakeTeacher,
      file: fakeFile
    };

    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    // Ejecutar controller
    await createTeacher(req, res);

    // Verificaciones
    expect(addTeacher).toHaveBeenCalledWith(
      fakeTeacher,
      fakeFile
    );

    expect(res.status).toHaveBeenCalledWith(201);

    expect(res.json).toHaveBeenCalledWith(fakeResponse);
  });

  test("Debe manejar errores y devolver status 500", async () => {

    // Simular error
    addTeacher.mockRejectedValue(
      new Error("Supabase insert error")
    );

    const req = {
      body: {},
      file: null
    };

    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    // Ejecutar controller
    await createTeacher(req, res);

    // Verificaciones
    expect(res.status).toHaveBeenCalledWith(500);

    expect(res.json).toHaveBeenCalledWith({
      error: "Supabase insert error"
    });
  });

});
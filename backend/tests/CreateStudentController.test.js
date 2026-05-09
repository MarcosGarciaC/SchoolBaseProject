import { createStudent } from "../controllers/studentController.js";
import { addStudent } from "../services/studentsService.js";

// Mockear service
jest.mock("../services/studentsService.js");

describe("createStudent controller", () => {

  beforeEach(() => {
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("Debe crear un student correctamente", async () => {

    // Datos simulados
    const fakeStudent = {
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
        studentid: 1,
        ...fakeStudent,
        photo: "https://test.com/photo.jpg"
      }
    ];

    // Simular respuesta exitosa
    addStudent.mockResolvedValue(fakeResponse);

    // Mock req y res
    const req = {
      body: fakeStudent,
      file: fakeFile
    };

    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    // Ejecutar controller
    await createStudent(req, res);

    // Verificaciones
    expect(addStudent).toHaveBeenCalledWith(
      fakeStudent,
      fakeFile
    );

    expect(res.status).toHaveBeenCalledWith(201);

    expect(res.json).toHaveBeenCalledWith(fakeResponse);
  });

  test("Debe manejar errores y devolver status 500", async () => {

    // Simular error
    addStudent.mockRejectedValue(
      new Error("Supabase insert error")
    );

    // Mock req y res
    const req = {
      body: {},
      file: null
    };

    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    // Ejecutar controller
    await createStudent(req, res);

    // Verificaciones
    expect(res.status).toHaveBeenCalledWith(500);

    expect(res.json).toHaveBeenCalledWith({
      error: "Supabase insert error"
    });
  });

});
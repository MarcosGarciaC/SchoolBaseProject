import { getTeachers } from "../controllers/teacherController.js";
import { getAllTeachers } from "../services/teachersServices.js";

// Mockear el service
jest.mock("../services/teachersServices.js");

describe("getTeachers controller", () => {

  test("Debe devolver todos los teachers", async () => {

    // Datos falsos simulados
    const fakeTeachers = [
      {
        teacherid: 1,
        first_name: "Juan",
        middle_name: "Carlos",
        last_name: "Perez",
        second_last_name: "Lopez",
        gender: "M",
        major: "Matemática",
        identification_card: "001-123456-0001A",
        email_address: "juan@test.com",
        phone_number: "88888888",
        status: true
      },
      {
        teacherid: 2,
        first_name: "Maria",
        middle_name: "Elena",
        last_name: "Gomez",
        second_last_name: "Ruiz",
        gender: "F",
        major: "Física",
        identification_card: "001-654321-0002B",
        email_address: "maria@test.com",
        phone_number: "77777777",
        status: true
      }
    ];

    // Simular respuesta exitosa
    getAllTeachers.mockResolvedValue(fakeTeachers);

    // Mock req y res
    const req = {};

    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    // Ejecutar controller
    await getTeachers(req, res);

    // Verificaciones
    expect(getAllTeachers).toHaveBeenCalled();

    expect(res.json).toHaveBeenCalledWith(fakeTeachers);
  });

  test("Debe manejar errores y devolver status 500", async () => {

    // Simular error
    getAllTeachers.mockRejectedValue(
      new Error("Supabase error")
    );

    const req = {};

    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    // Ejecutar controller
    await getTeachers(req, res);

    // Verificaciones
    expect(res.status).toHaveBeenCalledWith(500);

    expect(res.json).toHaveBeenCalledWith({
      error: "Supabase error"
    });
  });

});
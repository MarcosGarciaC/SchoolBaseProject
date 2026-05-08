import { getTutors } from "../controllers/tutorController.js";
import { getAllTutors } from "../services/tutorsService.js";

// Mockear el servicio
jest.mock("../services/tutorsService.js");

describe("getTutors controller", () => {

  test("Debe devolver todos los tutors con sus estudiantes", async () => {

    // Datos falsos simulados
    const fakeTutors = [
      {
        tutorid: 1,
        first_name: "Carlos",
        last_name: "Lopez",
        profession: "Doctor",
        phone_number: "88888888",

        students: [
          {
            studentid: 10,
            first_name: "Juan",
            last_name: "Perez",
            gender: "M"
          },
          {
            studentid: 11,
            first_name: "Maria",
            last_name: "Gomez",
            gender: "F"
          }
        ]
      }
    ];

    // Simular respuesta exitosa
    getAllTutors.mockResolvedValue(fakeTutors);

    // Mock req y res
    const req = {};

    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    // Ejecutar controller
    await getTutors(req, res);

    // Verificaciones
    expect(getAllTutors).toHaveBeenCalled();

    expect(res.json).toHaveBeenCalledWith(fakeTutors);
  });

  test("Debe manejar errores y devolver status 500", async () => {

    // Simular error
    getAllTutors.mockRejectedValue(
      new Error("Supabase error")
    );

    const req = {};

    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    // Ejecutar controller
    await getTutors(req, res);

    // Verificaciones
    expect(res.status).toHaveBeenCalledWith(500);

    expect(res.json).toHaveBeenCalledWith({
      error: "Supabase error"
    });
  });

});

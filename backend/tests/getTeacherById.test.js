import { getTeacher } from "../controllers/teacherController.js";
import { getTeacherById } from "../services/teachersServices.js";

// Mockear service
jest.mock("../services/teachersServices.js");

describe("getTeacher controller", () => {

  test("Debe devolver un teacher por id", async () => {

    // Datos simulados
    const fakeTeacher = {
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
      photo: "https://test.com/photo.jpg"
    };

    // Simular respuesta exitosa
    getTeacherById.mockResolvedValue(fakeTeacher);

    // Mock req y res
    const req = {
      params: {
        id: 1
      }
    };

    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    // Ejecutar controller
    await getTeacher(req, res);

    // Verificaciones
    expect(getTeacherById).toHaveBeenCalledWith(1);

    expect(res.json).toHaveBeenCalledWith(fakeTeacher);
  });

  test("Debe manejar errores y devolver status 500", async () => {

    // Simular error
    getTeacherById.mockRejectedValue(
      new Error("Teacher not found")
    );

    const req = {
      params: {
        id: 1
      }
    };

    const res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };

    // Ejecutar controller
    await getTeacher(req, res);

    // Verificaciones
    expect(res.status).toHaveBeenCalledWith(500);

    expect(res.json).toHaveBeenCalledWith({
      error: "Teacher not found"
    });
  });

});
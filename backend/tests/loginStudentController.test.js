import { loginStudentController } from "../controllers/usersController.js";
import * as usersService from "../services/usersService.js";
import bcrypt from "bcryptjs";

jest.mock("../services/usersService.js");
jest.mock("bcryptjs");

describe("loginStudentController", () => {
  let req, res;

  beforeEach(() => {
    req = { body: {} };
    res = {
      status: jest.fn(() => res),
      json: jest.fn(),
    };
  });

  test("Debe retornar 400 si faltan datos", async () => {
    req.body = {};
    await loginStudentController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("Debe retornar 401 si no existe el usuario", async () => {
    req.body = { user_name: "stud", password: "1234" };
    usersService.loginStudent.mockResolvedValue(null);

    await loginStudentController(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test("Debe retornar 403 si el estudiante está inactivo", async () => {
    req.body = { user_name: "stud", password: "1234" };
    usersService.loginStudent.mockResolvedValue({
      inactive: true,
      message: "Inactivo"
    });

    await loginStudentController(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
  });

  test("Debe retornar 401 si la contraseña no es válida", async () => {
    req.body = { user_name: "stud", password: "1234" };

    usersService.loginStudent.mockResolvedValue({
      password: "hashedpass",
      studentID: 1,
      students: {}
    });

    bcrypt.compare.mockResolvedValue(false);

    await loginStudentController(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test("Debe retornar 200 en login exitoso", async () => {
    req.body = { user_name: "stud", password: "1234" };

    usersService.loginStudent.mockResolvedValue({
      userid: 10,
      user_name: "stud",
      user_type: "student",
      password: "hashedpass",
      studentID: 1,
      students: {
        first_name: "Maria",
        last_name: "Lopez"
      }
    });

    bcrypt.compare.mockResolvedValue(true);

    await loginStudentController(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
  });
});
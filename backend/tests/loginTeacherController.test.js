import { loginTeacherController } from "../controllers/usersController.js";
import * as usersService from "../services/usersService.js";
import bcrypt from "bcryptjs";

jest.mock("../services/usersService.js");
jest.mock("bcryptjs");

describe("loginTeacherController", () => {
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
    await loginTeacherController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  test("Debe retornar 401 si no existe el usuario", async () => {
    req.body = { user_name: "prof", password: "1234" };
    usersService.loginTeacher.mockResolvedValue(null);

    await loginTeacherController(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test("Debe retornar 403 si el profesor está inactivo", async () => {
    req.body = { user_name: "prof", password: "1234" };
    usersService.loginTeacher.mockResolvedValue({
      inactive: true,
      message: "Inactivo"
    });

    await loginTeacherController(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
  });

  test("Debe retornar 401 si la contraseña no coincide", async () => {
    req.body = { user_name: "prof", password: "1234" };
    usersService.loginTeacher.mockResolvedValue({
      password: "hashedpass",
      teachers: {},
      teacherid: 2
    });

    bcrypt.compare.mockResolvedValue(false);

    await loginTeacherController(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test("Debe retornar 200 en login exitoso", async () => {
    req.body = { user_name: "prof", password: "1234" };

    usersService.loginTeacher.mockResolvedValue({
      userid: 5,
      user_name: "prof",
      user_type: "teacher",
      password: "hashedpass",
      teacherid: 2,
      teachers: {
        first_name: "Juan",
        last_name: "Perez"
      }
    });

    bcrypt.compare.mockResolvedValue(true);

    await loginTeacherController(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
  });
});
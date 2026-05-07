import { loginAdminController } from "../controllers/usersController.js";
import * as usersService from "../services/usersService.js";
import bcrypt from "bcryptjs";

jest.mock("../services/usersService.js");
jest.mock("bcryptjs");

describe("loginAdminController", () => {
  let req, res;

  beforeEach(() => {
    req = { body: {} };
    res = {
      status: jest.fn(() => res),
      json: jest.fn(),
    };
  });

  test("Debe devolver 400 si faltan campos requeridos", async () => {
    req.body = {};

    await loginAdminController(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Usuario y contraseña son requeridos"
    });
  });

  test("Debe devolver 401 si el usuario no existe", async () => {
    req.body = { user_name: "admin", password: "1234" };
    usersService.loginAdmin.mockResolvedValue(null);

    await loginAdminController(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test("Debe devolver 401 si la contraseña no coincide", async () => {
    req.body = { user_name: "admin", password: "1234" };
    usersService.loginAdmin.mockResolvedValue({ password: "hashedpass" });
    bcrypt.compare.mockResolvedValue(false);

    await loginAdminController(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test("Debe devolver 200 si el login es exitoso", async () => {
    req.body = { user_name: "admin", password: "1234" };

    usersService.loginAdmin.mockResolvedValue({
      userid: 1,
      user_name: "admin",
      user_type: "admin",
      password: "hashedpass",
    });

    bcrypt.compare.mockResolvedValue(true);

    await loginAdminController(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalled();
  });
});
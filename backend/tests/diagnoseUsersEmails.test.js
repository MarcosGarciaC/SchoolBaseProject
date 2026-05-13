import emailController from "../controllers/emailController.js";
import axios from "axios";

jest.mock("axios");

describe("diagnoseUsersEmails", () => {
  test("Debe devolver el diagnóstico de usuarios correctamente", async () => {
    axios.get.mockResolvedValue({
      data: [
        {
          userid: 1,
          user_name: "usuario@gmail.com",
          studentid: 100,
          first_name: "Juan",
          last_name: "Perez"
        },
        {
          userid: 2,
          user_name: "noemail",
          studentid: 0,
          first_name: "Maria",
          last_name: "Lopez"
        }
      ]
    });

    const req = {};
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await emailController.diagnoseUsersEmails(req, res);

    expect(axios.get).toHaveBeenCalledWith("http://localhost:4000/api/users-with-student");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      summary: {
        totalUsers: 2,
        validForEmail: 1
      },
      details: [
        {
          userid: 1,
          username: "usuario@gmail.com",
          studentid: 100,
          first_name: "Juan",
          last_name: "Perez",
          isStudentLinked: true,
          isEmail: true,
          isGmail: true,
          isValid: true
        },
        {
          userid: 2,
          username: "noemail",
          studentid: 0,
          first_name: "Maria",
          last_name: "Lopez",
          isStudentLinked: false,
          isEmail: false,
          isGmail: false,
          isValid: false
        }
      ]
    });
  });

  test("Debe manejar errores y devolver status 500", async () => {
    axios.get.mockRejectedValue(new Error("Fetch failure"));

    const req = {};
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await emailController.diagnoseUsersEmails(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Error diagnóstico de emails.",
      detail: "Fetch failure"
    });
  });
});

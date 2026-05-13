import emailController from "../controllers/emailController.js";
import emailService from "../services/emailService.js";
import axios from "axios";

jest.mock("../services/emailService.js", () => ({
  __esModule: true,
  default: {
    sendEmail: jest.fn(),
    sendBulkEmail: jest.fn(),
    isValidEmail: jest.fn()
  }
}));

jest.mock("axios");

describe("handleSendEmailUsers", () => {
  test("Debe enviar un correo a usuario individual correctamente", async () => {
    const fakeResult = {
      success: true,
      messageId: "msg-user-123",
      recipient: "usuario@gmail.com"
    };

    axios.get.mockResolvedValue({
      data: [
        {
          userid: 1,
          studentid: 10,
          first_name: "Juan",
          last_name: "Perez",
          user_name: "usuario@gmail.com"
        }
      ]
    });

    emailService.sendEmail.mockResolvedValue(fakeResult);

    const req = {
      body: {
        to: "usuario@gmail.com",
        subject: "Prueba Usuario",
        body: "Hola usuario, este es un mensaje de prueba.",
        sendToAll: false
      }
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await emailController.handleSendEmailUsers(req, res);

    expect(axios.get).toHaveBeenCalledWith("http://localhost:4000/api/users-with-student");
    expect(emailService.sendEmail).toHaveBeenCalledWith(
      "usuario@gmail.com",
      "Prueba Usuario",
      "Hola usuario, este es un mensaje de prueba.",
      expect.any(String)
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Correo enviado exitosamente.",
      details: fakeResult
    });
  });

  test("Debe manejar errores y devolver status 500", async () => {
    axios.get.mockResolvedValue({
      data: [
        {
          userid: 1,
          studentid: 10,
          first_name: "Juan",
          last_name: "Perez",
          user_name: "usuario@gmail.com"
        }
      ]
    });

    emailService.sendEmail.mockRejectedValue(new Error("SMTP failure usuario"));

    const req = {
      body: {
        to: "usuario@gmail.com",
        subject: "Prueba Error Usuario",
        body: "Mensaje con error.",
        sendToAll: false
      }
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await emailController.handleSendEmailUsers(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Error interno del servidor al intentar enviar el correo.",
      detail: "SMTP failure usuario"
    });
  });
});

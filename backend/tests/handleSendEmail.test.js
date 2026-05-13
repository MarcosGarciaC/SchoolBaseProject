import emailController from "../controllers/emailController.js";
import emailService from "../services/emailService.js";

jest.mock("../services/emailService.js", () => ({
  __esModule: true,
  default: {
    sendEmail: jest.fn(),
    sendBulkEmail: jest.fn(),
    isValidEmail: jest.fn()
  }
}));

jest.mock("axios");

describe("handleSendEmail", () => {
  test("Debe enviar un correo individual correctamente", async () => {
    const fakeResult = {
      success: true,
      messageId: "msg-123",
      recipient: "juan@test.com"
    };

    emailService.sendEmail.mockResolvedValue(fakeResult);

    const req = {
      body: {
        to: "juan@test.com",
        subject: "Prueba",
        body: "Este es un mensaje de prueba.",
        sendToAll: false
      }
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await emailController.handleSendEmail(req, res);

    expect(emailService.sendEmail).toHaveBeenCalledWith(
      "juan@test.com",
      "Prueba",
      "Este es un mensaje de prueba.",
      expect.any(String)
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Correo enviado exitosamente.",
      details: fakeResult
    });
  });

  test("Debe manejar errores y devolver status 500", async () => {
    emailService.sendEmail.mockRejectedValue(new Error("SMTP failure"));

    const req = {
      body: {
        to: "juan@test.com",
        subject: "Prueba Error",
        body: "Mensaje de error.",
        sendToAll: false
      }
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await emailController.handleSendEmail(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Error interno del servidor al intentar enviar el correo.",
      detail: "SMTP failure"
    });
  });
});

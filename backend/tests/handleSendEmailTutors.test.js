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

describe("handleSendEmailTutors", () => {
  test("Debe enviar un correo a tutor individual correctamente", async () => {
    const fakeResult = {
      success: true,
      messageId: "msg-456",
      recipient: "tutor@test.com"
    };

    emailService.sendEmail.mockResolvedValue(fakeResult);

    const req = {
      body: {
        to: "tutor@test.com",
        subject: "Prueba Tutor",
        body: "Hola tutor, este es un mensaje de prueba.",
        sendToAll: false
      }
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await emailController.handleSendEmailTutors(req, res);

    expect(emailService.sendEmail).toHaveBeenCalledWith(
      "tutor@test.com",
      "Prueba Tutor",
      "Hola tutor, este es un mensaje de prueba.",
      expect.any(String)
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Correo enviado exitosamente.",
      details: fakeResult
    });
  });

  test("Debe manejar errores y devolver status 500", async () => {
    emailService.sendEmail.mockRejectedValue(new Error("SMTP failure tutor"));

    const req = {
      body: {
        to: "tutor@test.com",
        subject: "Prueba Error Tutor",
        body: "Mensaje con error.",
        sendToAll: false
      }
    };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    await emailController.handleSendEmailTutors(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Error interno del servidor al intentar enviar el correo.",
      detail: "SMTP failure tutor"
    });
  });
});

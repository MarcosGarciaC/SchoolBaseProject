import { sendMessageToAssistant } from "../services/iaService.js";


export async function chatWithAssistant(req, res) {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "message es requerido" });
    }

    // Llamamos al nuevo service que usa LLaMA instruct
    const reply = await sendMessageToAssistant(message);

    return res.status(200).json({ reply });

  } catch (error) {
    console.error("Error en el asistente:", error);
    return res.status(500).json({ error: "Error al conectar con el asistente" });
  }
}
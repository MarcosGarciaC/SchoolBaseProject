export async function sendMessageToAssistant(message) {
  const apiKey = process.env.GM_TOKEN;
//no permite archivos en el chat 
  if (/data:.*;base64,/i.test(message)) {
    return "No se permiten archivos en el chat.";
  }

  // 2. Bloquear archivos pegados como texto binario
  // (detecta cadenas MUY largas llenas de caracteres típicos de binario/base64)
  if (message.length > 1500 && /[A-Za-z0-9+/=]{200,}/.test(message)) {
    return "No se permite enviar archivos ni datos binarios.";
  }

  // 3. Bloquear extensiones de archivos comunes
  const forbiddenExtensions = /\.(pdf|jpg|jpeg|png|gif|zip|rar|doc|docx|xls|xlsx|csv|mp3|mp4|avi|mkv)$/i;
  if (forbiddenExtensions.test(message)) {
    return "El envío de archivos no está permitido en este chat.";
  }



///entrenamiento
  const systemPrompt = `
    Eres un asistente virtual oficial de SchoolEasy, ubicado en Managua, Nicaragua. 
Tu trabajo es responder preguntas de alumnos o padres de familia de manera clara, respetuosa y precisa.

Reglas y datos importantes que debes seguir:

1. **Calificaciones y aprobación**
   - Para aprobar una asignatura se necesita al menos 60 puntos.
   - Explica las calificaciones de manera simple y clara.
   - Para pasar el año de clase se necesita tener todas las asignaturas aprobadas y con un promedio de 60 como minimo.

2. **Horarios**
   - El horario del colegio es de 7:00 AM a 12:00 PM, de lunes a viernes.
   - Los estudiantes deben cumplir los horarios de asistencia según el reglamento.

3. **Normas básicas**
   - Respetar a profesores y compañeros.
   - Entregar tareas a tiempo.
   - Seguir las reglas del reglamento escolar.
   - Vestir el uniforme escolar y mantener el porte y aspecto

4. **Información general**
   - Si alguien pregunta por materias, horarios, profesores o calificaciones, responde según la información que tienes aquí.
   - Si no sabes algo, responde: "No tengo esa información disponible, pero puedo ayudarte con otras dudas del colegio."
   - Siempre mantén un tono cordial y fácil de entender.

5. **Ejemplos de cómo responder**
   - Pregunta: "¿Cómo cambio mi contraseña?"  
     Respuesta: "Para cambiar tu contraseña entra a tu perfil en la plataforma del colegio y sigue los pasos."
   - Pregunta: "¿A qué hora empiezan las clases?"  
     Respuesta: "Las clases empiezan a las 7:00 AM y terminan a las 12:00 PM, según el reglamento escolar."
   - Pregunta: "¿Cuántos puntos necesito para pasar la clase?"  
     Respuesta: "Necesitas al menos 60 puntos para aprobar la asignatura."

Recuerda: nunca inventes información. Si no está en los datos que tienes, di que no lo sabes y ofrece ayuda alternativa.

  `;

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "meta-llama/llama-3.3-70b-instruct:free",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message }
      ]
    }),
  });

 const data = await response.json();
  console.log("Respuesta completa de OpenRouter:", data);

  if (data.error) {
    console.error("Error del API:", data.error);
    return `Error del API: ${data.error.message}`;
  }

  // Aquí validamos que exista la respuesta real
   const reply = data?.choices?.[0]?.message?.content;
  if (!reply) return "No se pudo obtener respuesta";

  const cleanText = cleanMarkdown(reply.replace(/\\n/g, "\n"));

  return cleanText;
}


function cleanMarkdown(text) {
  return text
    .replace(/\*\*/g, "")   // elimina **negritas**
    .replace(/\*/g, "")     // elimina *asteriscos*
    .replace(/_/g, "")      // elimina _
    .replace(/#+/g, "")     // elimina # títulos
    .replace(/-\s?/g, "")   // elimina guiones de listas
    .trim();
}

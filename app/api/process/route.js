import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: "API Key de Gemini no configurada en el servidor" }, { status: 500 });
    }

    if (!file) {
      return NextResponse.json({ error: "No se proporcionó ningún archivo de audio" }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Conversión a buffer para Gemini
    const buffer = await file.arrayBuffer();
    const base64Audio = Buffer.from(buffer).toString("base64");

    const prompt = `
      Actúa como un tutor médico experto. Analiza este audio de una consulta médico-paciente 
      y genera una historia clínica estructurada y retroalimentación educativa.
      
      IMPORTANTE: Tu respuesta DEBE ser estrictamente un objeto JSON con la siguiente estructura, sin texto previo ni posterior:
      {
        "historia_clinica": {
          "datos_paciente": "Nombre, edad, sexo si están disponibles",
          "motivo_consulta": "Breve descripción",
          "enfermedad_actual": "Relato cronológico detallado",
          "antecedentes": "Personales y familiares mencionados",
          "revision_sistemas": "Síntomas adicionales mencionados",
          "examen_fisico": "Hallazgos descritos en el audio",
          "impresion_diagnostica": "Posibles diagnósticos",
          "plan_manejo": "Siguientes pasos sugeridos"
        },
        "feedback_educativo": {
          "secciones_incompletas": ["Lista de campos omitidos por el estudiante"],
          "preguntas_sugeridas": ["3 preguntas clave que debió hacer"],
          "puntaje_completitud": 0-100,
          "comentario_tutor": "Consejo breve para mejorar"
        }
      }
    `;

    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: file.type,
          data: base64Audio,
        },
      },
      prompt,
    ]);

    const response = await result.response;
    const text = response.text();
    
    // Limpiar respuesta en caso de que Gemini añada markdown
    const jsonText = text.replace(/```json|```/g, "").trim();
    const parsedData = JSON.parse(jsonText);

    // Regla de Oro: Detectar si el estudiante preguntó "¿Hay algo más?"
    const trans = text.toLowerCase();
    const preguntoAgendaOculta = trans.includes("algo más") || trans.includes("alguna otra") || trans.includes("que no le haya preguntado");
    
    if (!preguntoAgendaOculta) {
      parsedData.feedback_educativo.preguntas_sugeridas.unshift("¿Hay algo más que considere importante mencionar? (Importante para evitar la Agenda Oculta)");
      parsedData.feedback_educativo.comentario_tutor += " Recuerda siempre la pregunta de cierre para no pasar por alto la preocupación principal del paciente.";
    }

    return NextResponse.json(parsedData);

  } catch (error) {
    console.error("Error en procesamiento de audio:", error);
    return NextResponse.json({ error: "Error procesando el audio: " + error.message }, { status: 500 });
  }
}

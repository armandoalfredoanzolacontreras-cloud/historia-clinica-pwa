"use client";

import { useState, useRef, useEffect } from "react";
import { Mic, Square, Loader2, ClipboardCheck, GraduationCap, AlertCircle, RefreshCw } from "lucide-react";

export default function Home() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [timer, setTimer] = useState(0);
  const [showTips, setShowTips] = useState(false);

  const mediaRecorderRef = useRef(null);

  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  // Cargar última sesión al iniciar
  useEffect(() => {
    const saved = localStorage.getItem("last_medical_result");
    if (saved) {
      try {
        setResult(JSON.parse(saved));
      } catch (e) {
        console.error("Error cargando sesión previa:", e);
      }
    }
  }, []);

  // Guardar resultado cuando cambie
  useEffect(() => {
    if (result) {
      localStorage.setItem("last_medical_result", JSON.stringify(result));
    }
  }, [result]);

  useEffect(() => {

    if (isRecording) {
      timerRef.current = setInterval(() => {
        setTimer((t) => t + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
      setTimer(0);
    }
    return () => clearInterval(timerRef.current);
  }, [isRecording]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: "audio/webm" });
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorderRef.current.onstop = sendAudioToProcess;
      mediaRecorderRef.current.start();
      setIsRecording(true);
      setError(null);
    } catch (err) {
      setError("No se pudo acceder al micrófono: " + err.message);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const sendAudioToProcess = async () => {
    const blob = new Blob(chunksRef.current, { type: "audio/webm" });
    setIsProcessing(true);
    setResult(null);

    const formData = new FormData();
    formData.append("file", blob, "recording.webm");

    try {
      const response = await fetch("/api/process", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const formatTime = (s) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="main-content">
      <header>
        <h1>Historia IA Clinic</h1>
        <p>Herramienta educativa para el aprendizaje de historias clínicas.</p>
      </header>

      {!result && !isProcessing && (
        <>
          <div className="recorder-card">
            <button
              className={`btn-circle ${isRecording ? "recording" : ""}`}
              onClick={isRecording ? stopRecording : startRecording}
            >
              {isRecording ? <Square fill="white" /> : <Mic size={32} />}
            </button>
            <div className="status-text">
              {isRecording ? (
                <p style={{ color: "#ef4444", fontWeight: "bold" }}>
                  Grabando... {formatTime(timer)}
                </p>
              ) : (
                <p>Presiona para iniciar la grabación de la consulta simulada.</p>
              )}
            </div>
          </div>

          <div style={{ marginTop: "2rem", textAlign: "center" }}>
            <button 
              onClick={() => setShowTips(!showTips)}
              style={{ background: "#eef4ff", color: "#0056b3", border: "1px solid #0056b3", padding: "0.8rem 1.5rem", borderRadius: "2rem", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem", margin: "0 auto" }}
            >
              <GraduationCap size={20} />
              {showTips ? "Ocultar Guía de Semiología" : "Ver Tips de Semiología para hoy"}
            </button>

            {showTips && (
              <div className="feedback-card" style={{ textAlign: "left", marginTop: "1rem", borderStyle: "dashed" }}>
                <h3 style={{ marginBottom: "0.5rem" }}>💡 Recordatorio de Semiología:</h3>
                <ul style={{ fontSize: "0.9rem", color: "#475569" }}>
                  <li><strong>ALICIA</strong> para el dolor: Antigüedad, Localización, Irradiación, Carácter, Intensidad, Atenuantes.</li>
                  <li><strong>Filiación</strong>: Edad, ocupación, lugar de origen.</li>
                  <li><strong>Pregunta de Cierre (Agenda Oculta)</strong>: Siempre pregunta "¿Hay algo más que considere importante?".</li>
                </ul>
              </div>
            )}
          </div>
        </>
      )}


      {isProcessing && (
        <div className="recorder-card">
          <Loader2 className="loader" size={48} color="#0056b3" />
          <p style={{ marginTop: "1rem" }}>Gemini está analizando la conversación...</p>
          <p style={{ fontSize: "0.8rem", color: "#64748b" }}>Esto puede tardar unos segundos.</p>
        </div>
      )}

      {error && (
        <div className="feedback-card" style={{ background: "#fef2f2", borderColor: "#f87171" }}>
          <div style={{ display: "flex", gap: "0.5rem", color: "#b91c1c" }}>
            <AlertCircle />
            <strong>Error:</strong> {error}
          </div>
          <button 
            style={{ marginTop: "1rem", backgroundColor: "white", padding: "0.4rem 1rem", border: "1px solid #ccc", borderRadius: "0.5rem" }}
            onClick={() => setError(null)}
          >
            Reintentar
          </button>
        </div>
      )}

      {result && (
        <div className="results">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <ClipboardCheck color="#0056b3" /> Historia Clínica Generada
            </h2>
            <button 
              className="btn-small" 
              onClick={() => {
                setResult(null);
                localStorage.removeItem("last_medical_result");
              }} 
              style={{ border: "none", background: "none", cursor: "pointer", color: "#0056b3" }}
            >
              <RefreshCw size={20} />
            </button>

          </div>

          <div className="history-grid">
            {Object.entries(result.historia_clinica).map(([key, value]) => (
              <section key={key} className="clinical-section">
                <h3>{key.replace(/_/g, " ")}</h3>
                <p>{value || "No mencionado en el audio."}</p>
              </section>
            ))}
          </div>

          <div className="feedback-card">
            <h2 style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#1e293b", marginBottom: "1rem" }}>
              <GraduationCap color="#0056b3" /> Retroalimentación del Tutor
            </h2>
            
            <div style={{ background: "white", padding: "1rem", borderRadius: "1rem", marginBottom: "1rem" }}>
              <strong>Nivel de Completitud: {result.feedback_educativo.puntaje_completitud}%</strong>
              <div style={{ background: "#e2e8f0", height: "8px", borderRadius: "4px", marginTop: "0.5rem" }}>
                <div style={{ background: "#0056b3", height: "100%", width: `${result.feedback_educativo.puntaje_completitud}%`, borderRadius: "4px" }}></div>
              </div>
            </div>

            <p style={{ marginBottom: "1rem" }}>{result.feedback_educativo.comentario_tutor}</p>
            
            <div style={{ color: "#475569" }}>
              <h4>Secciones incompletas:</h4>
              <ul>
                {result.feedback_educativo.secciones_incompletas.map(s => <li key={s}>{s}</li>)}
              </ul>
              <h4 style={{ marginTop: "1rem" }}>Preguntas sugeridas:</h4>
              <ul>
                {result.feedback_educativo.preguntas_sugeridas.map(q => <li key={q}>{q}</li>)}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

# Historia Clínica Pro PWA (MedEd)

Esta es una Aplicación Web Progresiva (PWA) diseñada para estudiantes de medicina. Permite grabar conversaciones médico-paciente simuladas y generar automáticamente historias clínicas estructuradas con retroalimentación educativa utilizando **Google Gemini 1.5 Flash**.

## Características

- **Grabación Directa**: Captura audio desde el navegador (PC o Móvil).
- **IA Multimodal**: Transcripción y análisis clínico en un solo paso con Gemini.
- **Feedback Educativo**: Evalúa qué preguntas se omitieron y asigna un puntaje de completitud.
- **Instalable (PWA)**: Soporte para manifest.json para instalación en dispositivos.

## Requisitos Previos

1.  **Node.js**: Asegúrate de tener instalado Node.js (v18+).
2.  **API Key de Gemini**:
    - Ve a [Google AI Studio](https://aistudio.google.com/).
    - Crea una API Key gratuita.

## Instalación y Configuración

1.  Navega a la carpeta del proyecto:
    ```bash
    cd historia-clinica-pwa
    ```

2.  Instala las dependencias:
    ```bash
    npm install
    ```

3.  Configura las variables de entorno:
    - Crea un archivo llamado `.env.local` en la raíz del proyecto.
    - Añade tu API Key:
      ```env
      GEMINI_API_KEY=tu_clave_aqui_sin_comillas
      ```

4.  Inicia el servidor de desarrollo:
    ```bash
    npm run dev
    ```

5.  Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Uso

1.  Presiona el botón de micrófono para empezar a grabar la simulación clínica.
2.  Al terminar, presiona el botón de detener.
3.  Espera unos segundos a que Gemini analice el audio.
4.  Revisa la historia clínica generada y la sección de retroalimentación para mejorar tus habilidades de entrevista médica.

---
**Nota sobre Privacidad**: Esta herramienta utiliza el nivel gratuito de Gemini. Para fines educativos con datos simulados es ideal, pero no utilices datos reales de pacientes identificables de acuerdo con los términos de uso del nivel gratuito de la API de Google.

import './globals.css'

export const metadata = {
  title: 'Historia Clínica IA Pro',
  description: 'Aprendizaje clínico para estudiantes de medicina',
  manifest: '/manifest.json',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
  themeColor: '#0056b3',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="icon" href="https://img.icons8.com/color/48/medical-doctor.png" />
      </head>
      <body>
        <main className="main-container">
          {children}
        </main>
      </body>
    </html>
  )
}

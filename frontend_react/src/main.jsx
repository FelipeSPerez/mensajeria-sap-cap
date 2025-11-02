// src/main.jsx

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './global.css'
import App from './App.jsx'

// --- Importaciones de UI5 ---
import { ThemeProvider } from '@ui5/webcomponents-react'
import { setTheme } from '@ui5/webcomponents-base/dist/config/Theme.js'
import '@ui5/webcomponents-icons/dist/AllIcons.js'
// ---

// --- ESTA LÍNEA ES LA CLAVE ---
setTheme('sap_fiori_3_dark') 
// ---

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
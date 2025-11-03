import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './global.css'
import App from './App.jsx'
import { ChatProvider } from './context/ChatContext.jsx'

import { ThemeProvider } from '@ui5/webcomponents-react'
// ¡Esta línea es clave!
import { setTheme } from '@ui5/webcomponents-base/dist/config/Theme.js'
import '@ui5/webcomponents-icons/dist/AllIcons.js'
// 1. Importa los assets base (botones, inputs, Y DATOS DE IDIOMA)
import "@ui5/webcomponents/dist/Assets.js";
// 2. Importa los assets de Fiori (componentes más complejos)
import "@ui5/webcomponents-fiori/dist/Assets.js";
// 3. Importa TODOS los assets de íconos
import "@ui5/webcomponents-icons/dist/Assets.js";

// Calis de fondo negro
//setTheme('sap_fiori_3_dark') 

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ChatProvider>
    <ThemeProvider>
      <App />
    </ThemeProvider>
    </ChatProvider>
  </StrictMode>,
)
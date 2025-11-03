import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './global.css'
import App from './App.jsx'

import { ThemeProvider } from '@ui5/webcomponents-react'
// ¡Esta línea es clave!
import { setTheme } from '@ui5/webcomponents-base/dist/config/Theme.js'
import '@ui5/webcomponents-icons/dist/AllIcons.js'

// Calis de fondo negro
//setTheme('sap_fiori_3_dark') 

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
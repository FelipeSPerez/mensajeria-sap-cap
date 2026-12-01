import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./global.css";
import App from "./App.jsx";
import Login from "./components/auth/Login.jsx";
import { ChatProvider } from "./context/ChatContext.jsx";
import { isAuthenticated } from "./services/chatService.js";
import { DatabaseProvider } from "./context/DatabaseContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";

import { ThemeProvider } from "@ui5/webcomponents-react";
import { setTheme } from "@ui5/webcomponents-base/dist/config/Theme.js";
// Cargar todos los assets una sola vez
import "@ui5/webcomponents/dist/Assets.js";
import "@ui5/webcomponents-fiori/dist/Assets.js";
import "@ui5/webcomponents-icons/dist/AllIcons.js";
import { SocketProvider } from "./context/SocketContext.jsx";

// Establecer tema oscuro globalmente
setTheme("sap_horizon_dark");

// También establecer en el documento para asegurar que todos los componentes lo usen
if (typeof document !== "undefined") {
  document.documentElement.setAttribute("data-ui5-theme", "sap_horizon_dark");
}

function Root() {
  const [loggedIn, setLoggedIn] = useState(isAuthenticated);

  if (!loggedIn) {
    return (
      <ThemeProvider>
        <Login onLoginSuccess={() => setLoggedIn(true)} />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <ToastProvider>
        <DatabaseProvider>
          <ChatProvider>
            <SocketProvider>
              <App />
            </SocketProvider>
          </ChatProvider>
        </DatabaseProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Root />
  </StrictMode>
);

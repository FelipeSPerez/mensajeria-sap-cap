import { StrictMode, useState, useEffect } from "react";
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
  const [loggedIn, setLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Limpiar datos viejos del sistema anterior
    const user = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (token) {
      // Sistema viejo con JWT, limpiar
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setLoggedIn(false);
    } else if (user) {
      try {
        const userData = JSON.parse(user);
        // Verificar que tenga los campos del nuevo sistema
        if (userData.userid && userData.email) {
          setLoggedIn(true);
        } else {
          localStorage.removeItem("user");
          setLoggedIn(false);
        }
      } catch (e) {
        localStorage.removeItem("user");
        setLoggedIn(false);
      }
    } else {
      setLoggedIn(false);
    }

    setLoading(false);
  }, []);

  const handleLoginSuccess = (user) => {
    setLoggedIn(true);
  };

  if (loading) {
    return (
      <ThemeProvider>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100vh",
            background: "#1a1a1a",
            color: "#fff",
          }}
        >
          Cargando...
        </div>
      </ThemeProvider>
    );
  }

  if (!loggedIn) {
    return (
      <ThemeProvider>
        <Login onLoginSuccess={handleLoginSuccess} />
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

import { createContext, useContext, useState } from "react";

// Base de datos activa (mongo | cosmos). Se guarda en localStorage porque el
// interceptor de chatService.js la lee de ahí para el header X-DB-Type.
const DatabaseContext = createContext();

export function DatabaseProvider({ children }) {
  const [activeDB, setActiveDBState] = useState(() => localStorage.getItem("activeDB") || "mongo");

  const setActiveDB = (db) => {
    localStorage.setItem("activeDB", db);
    setActiveDBState(db);
  };

  return <DatabaseContext.Provider value={{ activeDB, setActiveDB }}>{children}</DatabaseContext.Provider>;
}

export function useDatabase() {
  return useContext(DatabaseContext);
}

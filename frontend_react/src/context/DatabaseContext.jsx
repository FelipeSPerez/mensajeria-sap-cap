import { createContext, useContext, useState } from "react";

const DatabaseContext = createContext();

export function DatabaseProvider({ children }) {
  const [activeDB, setActiveDB] = useState("mongo");

  return (
    <DatabaseContext.Provider value={{ activeDB, setActiveDB }}>
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase() {
  return useContext(DatabaseContext);
}

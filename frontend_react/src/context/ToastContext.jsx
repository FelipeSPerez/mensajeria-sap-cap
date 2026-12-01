import { createContext, useCallback, useContext, useState } from "react";
import { Toast } from "@ui5/webcomponents-react";

// Avisos breves de éxito o error con el Toast de UI5 (reemplaza a alert())
const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);

  const showToast = useCallback((message) => {
    setText(message);
    setOpen(true);
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <Toast open={open} duration={3000} onClose={() => setOpen(false)}>
        {text}
      </Toast>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

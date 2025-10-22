import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { Routes, Route, BrowserRouter } from "react-router";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route index element={<App />} />
        <Route path="/login" element={<h1>a</h1>} />
        <Route path="/register" element={<h1>a</h1>} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);

import "./App.css";
import { Routes, Route, BrowserRouter } from "react-router";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import ConfirmarCorreo from "./Pages/ConfirmarCorreo";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route index element={<Login />} />
        <Route path="/home" element={<h1>Sesión iniciada</h1>} />
        <Route path="/register" element={<Register />} />
        <Route path="/confirmar-correo/:token" element={<ConfirmarCorreo />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

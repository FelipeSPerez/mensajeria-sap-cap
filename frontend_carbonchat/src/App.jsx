import "./App.css";
import { Routes, Route, BrowserRouter } from "react-router";
import Login from "./Pages/Login";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route index element={<Login />} />
        <Route path="/home" element={<h1>Sesión iniciada</h1>} />
        <Route path="/register" element={<h1>a</h1>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

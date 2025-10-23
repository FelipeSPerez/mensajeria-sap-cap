import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const iniciarSesion = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        //credentials: 'include'
        body: JSON.stringify({ login: email, password: password }),
      });

      const datos = await response.json();

      if (!response.ok || !datos.success) {
        throw new Error(datos.message || `HTTP error! status: ${response.status}`);
      }

      navigate("/home");
    } catch (error) {
      console.log(error || "Error al iniciar sesión");
      toast.error(error.toString() || "Error al iniciar sesión");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100">
      <div className="bg-white rounded-2xl shadow-lg p-12 w-96 text-center">
        <h1 className="text-xl font-bold text-green-700 mb-2 mr-4">CarbonChat</h1>

        <p className="text-green-600 text-sm mb-6">Conciencia Digital 🌿</p>

        <form className="space-y-4" onSubmit={iniciarSesion}>
          <input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 bg-green-50 placeholder-green-400"
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 bg-green-50 placeholder-green-400"
          />
          <button
            type="submit"
            className="w-full py-3 bg-green-500 text-green-700 font-semibold rounded-lg hover:bg-green-600 transition-all"
          >
            Iniciar sesión
          </button>
        </form>

        <p className="text-sm text-green-700 mt-6">
          ¿No tienes cuenta?{" "}
          <a href="/register" className="font-semibold text-green-600 hover:underline">
            Regístrate
          </a>
        </p>
      </div>
    </div>
  );
}

export default Login;

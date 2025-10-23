import { useState } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router";

function Register() {
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setIsLoading(true);
    try {
      const response = await fetch("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        //credentials: 'include'
        body: JSON.stringify({ email, username, password }),
      });

      const datos = await response.json();

      if (!response.ok || !datos.success) {
        throw new Error(datos.message || `HTTP error! status: ${response.status}`);
      }

      toast.success("Te has registrado correctamente, confirma tu correo e inicia sesión");

      navigate("/");
    } catch (error) {
      console.log(error || "Error al iniciar sesión");
      toast.error(error.toString() || "Error al iniciar sesión");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100">
      <div className="bg-white rounded-2xl shadow-lg p-12 w-96 text-center">
        <h1 className="text-xl font-bold text-green-700 mb-2">Registro</h1>
        <p className="text-green-600 text-sm mb-6">Crea tu cuenta 🌿</p>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Correo */}
          <input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 bg-green-50 placeholder-green-400"
            required
          />

          {/* Usuario */}
          <input
            type="text"
            placeholder="Usuario"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-4 py-3 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 bg-green-50 placeholder-green-400"
            required
          />

          {/* Contraseña */}
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 bg-green-50 placeholder-green-400"
            required
          />

          {/* Confirmar Contraseña */}
          <input
            type="password"
            placeholder="Confirmar contraseña"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 bg-green-50 placeholder-green-400 ${
              confirmPassword && password !== confirmPassword
                ? "border-red-300 focus:ring-red-400"
                : "border-green-200 focus:ring-green-400"
            }`}
            required
          />

          {/* Show error message if passwords don't match */}
          {confirmPassword && password !== confirmPassword && (
            <p className="text-red-500 text-sm text-left">Las contraseñas no coinciden</p>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-green-500 text-green-700 font-semibold rounded-lg hover:bg-green-600 transition-all"
            disabled={password !== confirmPassword || isLoading}
          >
            Registrarse
          </button>
        </form>

        <p className="text-sm text-green-700 mt-6">
          ¿Ya tienes cuenta?{" "}
          <a href="/" className="font-semibold text-green-600 hover:underline">
            Inicia sesión
          </a>
        </p>
      </div>
    </div>
  );
}

export default Register;

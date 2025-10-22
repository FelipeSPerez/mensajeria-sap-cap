import React from "react";

function Register() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100">
      <div className="bg-white rounded-2xl shadow-lg p-12 w-96 text-center">
        <h1 className="text-xl font-bold text-green-700 mb-2">Registro</h1>
        <p className="text-green-600 text-sm mb-6">Crea tu cuenta 🌿</p>

        <form className="space-y-4">
          {/* Correo */}
          <input
            type="email"
            placeholder="Correo electrónico"
            className="w-full px-4 py-3 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 bg-green-50 placeholder-green-400"
          />

          {/* Usuario */}
          <input
            type="text"
            placeholder="Usuario"
            className="w-full px-4 py-3 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 bg-green-50 placeholder-green-400"
          />

          {/* Contraseña */}
          <input
            type="password"
            placeholder="Contraseña"
            className="w-full px-4 py-3 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 bg-green-50 placeholder-green-400"
          />

          <button
            type="submit"
            className="w-full py-3 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 transition-all"
          >
            Registrarse
          </button>
        </form>

        <p className="text-sm text-green-700 mt-6">
          ¿Ya tienes cuenta?{" "}
          <a href="#" className="font-semibold text-green-600 hover:underline">
            Inicia sesión
          </a>
        </p>
      </div>
    </div>
  );
}

export default Register;

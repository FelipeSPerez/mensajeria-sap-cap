import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { toast } from "sonner";

function ConfirmarCorreo() {
  const { token } = useParams();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  const sendConfirmation = async () => {
    try {
      const response = await fetch(`http://localhost:3000/api/auth/confirmar-correo/${token}`, {
        method: "POST",
        // headers: {
        //   "Content-Type": "application/json",
        // },
        // credentials: 'include'
        // body: JSON.stringify({  }),
      });

      const datos = await response.json();

      if (!response.ok || !datos.success) {
        throw new Error(datos.message || `HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.log(error || "Error al confirmar correo");
      toast.error(error.toString() || "Error al confirmar correo");
      setError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    sendConfirmation();
  }, []);

  return (
    <>
      {isLoading ? (
        <h1>Cargando...</h1>
      ) : error ? (
        <h1>Hubo un error al confirmar el correo</h1>
      ) : (
        <h1>Correo confirmado con éxito</h1>
      )}
    </>
  );
}

export default ConfirmarCorreo;

/*
 * Props que recibirá:
 * - text: "La reunión será a las 3pm"
 * - senderName: "Random" (solo si no es mío)
 * - regtime: "14:09"
 * - isMine: (true/false) para alinear y colorear
 * - replyTo: (opcional) un objeto { sender, text } con el mensaje respondido
 */
export function Message({ longcontent, senderName, regtime, isMine, replyTo }) {

  // --- Lógica de Estilos (Modo Oscuro Manual) ---

  // 1. Alineación del contenedor principal
  const containerAlignment = isMine ? 'justify-end' : 'justify-start';

  // 2. Color de la burbuja
  const bubbleColor = isMine 
    ? 'bg-blue-600' // Mi burbuja (azul)
    : 'bg-gray-700'; // Burbuja de otro (gris oscuro)
  
  // 3. Alineación del regtime
  const timeAlignment = isMine ? 'text-right' : 'text-left';

  // 4. Bordes: si hay una respuesta, la burbuja principal no es redondeada arriba
  const bubbleRadius = replyTo ? 'rounded-b-xl' : 'rounded-xl';


  return (
    <div className={`flex w-full my-2 px-4 ${containerAlignment}`}>
      <div className="flex flex-col max-w-xs md:max-w-md">
        
        {/* Nombre del remitente (solo si NO es mío) */}
        {!isMine && (
          <span className="text-xs text-gray-400 mb-1 ml-2">{senderName}</span>
        )}

        {/* --- Bloque de Respuesta (Opcional) --- */}
        {replyTo && (
          <div className="bg-black bg-opacity-20 p-2 rounded-t-xl border-l-4 border-blue-400">
            <p className="font-semibold text-xs text-blue-300">{replyTo.sender}</p>
            <p className="text-sm text-gray-200 opacity-80 truncate">{replyTo.longcontent}</p>
          </div>
        )}

        {/* --- Burbuja de Mensaje Principal --- */}
        <div className={`p-3 text-white ${bubbleColor} ${bubbleRadius}`}>
          <p className="text-sm">{longcontent}</p>
        </div>

        {/* --- regtime --- */}
        <span className={`text-xs text-gray-500 mt-1 px-1 ${timeAlignment}`}>
          {regtime}
        </span>
      </div>
    </div>
  );
}
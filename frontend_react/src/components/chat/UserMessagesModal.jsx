// src/components/admin/UserMessagesModal.jsx

import React from "react";
import {
  Dialog,
  Button,
} from "@ui5/webcomponents-react";

// Ícono de cerrar
import "@ui5/webcomponents-icons/dist/sys-cancel.js";

function UserMessagesModal({ open, onClose, messages = [] }) {
  return (
    <Dialog
      open={open}
      headerText="Mensajes de Usuarios"
      className="bg-zinc-900 text-white"
      style={{ width: "70vw", height: "70vh" }}
      onAfterClose={onClose}
    >
      {/* Contenido interno */}
      <div
        style={{
          padding: "1rem",
          height: "100%",
          overflowY: "auto",
          backgroundColor: "#18181b",
          borderRadius: "8px",
        }}
      >
        {/* TABLA */}
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            color: "white",
            fontSize: "0.9rem",
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#27272a" }}>
              <th style={thStyle}>MSGID</th>
              <th style={thStyle}>Usuario</th>
              <th style={thStyle}>Mensaje</th>
              <th style={thStyle}>Fecha</th>
              <th style={thStyle}>Hora</th>
            </tr>
          </thead>

          <tbody>
            {messages.length > 0 ? (
              messages.map((m) => (
                <tr key={m.MSGID} style={{ borderTop: "1px solid #3f3f46" }}>
                  <td style={tdStyle}>{m.MSGID}</td>
                  <td style={tdStyle}>{m.REGUSER}</td>
                  <td style={tdStyle}>{m.LONGCONTENT}</td>
                  <td style={tdStyle}>{m.REGDATE}</td>
                  <td style={tdStyle}>{m.REGTIME}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" style={{ padding: "1rem", textAlign: "center", opacity: 0.6 }}>
                  No hay mensajes para mostrar.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* FOOTER */}
      <div
        slot="footer"
        style={{
          display: "flex",
          justifyContent: "flex-end",
          padding: "0.5rem",
        }}
      >
        <Button icon="sys-cancel" design="Transparent" onClick={onClose}>
          Cerrar
        </Button>
      </div>
    </Dialog>
  );
}

// estilos de celdas
const thStyle = {
  padding: "0.5rem",
  textAlign: "left",
  borderBottom: "2px solid #3f3f46",
};

const tdStyle = {
  padding: "0.5rem",
};

export default UserMessagesModal;

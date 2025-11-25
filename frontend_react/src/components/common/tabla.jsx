import React, { useState, useEffect } from "react";
import "./UserTable.css"; // puedes extraer los estilos si prefieres separarlos

const UserTable = () => {
  const [searchMode, setSearchMode] = useState("user");
  const [filter, setFilter] = useState("");
  const [dateMode, setDateMode] = useState("start");

  const handleModeChange = (mode) => setSearchMode(mode);
  const handleDateChange = (mode) => setDateMode(mode);

  useEffect(() => {
    filterTable();
  }, [filter, searchMode]);

  const filterTable = () => {
    const rows = document.querySelectorAll("tbody tr");
    const columnIndex = searchMode === "user" ? 1 : 2;

    rows.forEach((row) => {
      const cell = row.cells[columnIndex];
      if (cell && cell.textContent.toLowerCase().includes(filter.toLowerCase())) {
        row.style.display = "";
      } else {
        row.style.display = "none";
      }
    });
  };

  return (
    <div style={{ backgroundColor: "#2a3443", color: "#fff", fontFamily: "Segoe UI, sans-serif", minHeight: "100vh", padding: "30px" }}>
      <h2>Tabla de Usuarios</h2>
      <div style={{ display: "flex", gap: "20px" }}>
        {/* === PANEL DE FILTROS === */}
        <div
          style={{
            backgroundColor: "#3b4658",
            padding: "20px",
            borderRadius: "10px",
            width: "250px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div style={{ position: "relative" }}>
            <input
              type="text"
              placeholder="Buscar..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              style={{
                width: "100%",
                backgroundColor: "#2f3b4d",
                border: "none",
                borderRadius: "6px",
                padding: "10px 30px 10px 35px",
                color: "#fff",
              }}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", gap: "10px" }}>
            <button
              className={searchMode === "user" ? "active" : ""}
              onClick={() => handleModeChange("user")}
              style={{
                flex: 1,
                backgroundColor: searchMode === "user" ? "#1e293b" : "#2f3b4d",
                color: "#fff",
                borderRadius: "6px",
                padding: "8px",
                border: searchMode === "user" ? "1px solid #4a90e2" : "none",
              }}
            >
              User
            </button>
            <button
              className={searchMode === "channel" ? "active" : ""}
              onClick={() => handleModeChange("channel")}
              style={{
                flex: 1,
                backgroundColor: searchMode === "channel" ? "#1e293b" : "#2f3b4d",
                color: "#fff",
                borderRadius: "6px",
                padding: "8px",
                border: searchMode === "channel" ? "1px solid #4a90e2" : "none",
              }}
            >
              Channel
            </button>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", gap: "10px" }}>
            <button
              className={dateMode === "start" ? "active" : ""}
              onClick={() => handleDateChange("start")}
              style={{
                flex: 1,
                backgroundColor: dateMode === "start" ? "#1e293b" : "#2f3b4d",
                color: "#fff",
                borderRadius: "6px",
                padding: "8px",
                border: dateMode === "start" ? "1px solid #4a90e2" : "none",
              }}
            >
              Start Date
            </button>
            <button
              className={dateMode === "end" ? "active" : ""}
              onClick={() => handleDateChange("end")}
              style={{
                flex: 1,
                backgroundColor: dateMode === "end" ? "#1e293b" : "#2f3b4d",
                color: "#fff",
                borderRadius: "6px",
                padding: "8px",
                border: dateMode === "end" ? "1px solid #4a90e2" : "none",
              }}
            >
              End Date
            </button>
          </div>

          {dateMode === "start" ? (
            <input type="date" style={{ backgroundColor: "#2f3b4d", color: "#fff", border: "none", borderRadius: "6px", padding: "10px" }} />
          ) : (
            <input type="date" style={{ backgroundColor: "#2f3b4d", color: "#fff", border: "none", borderRadius: "6px", padding: "10px" }} />
          )}
        </div>

        {/* === TABLA === */}
        <div style={{ flex: 1 }}>
          <table
            id="userTable"
            style={{
              width: "100%",
              borderCollapse: "collapse",
              backgroundColor: "#3b4658",
              borderRadius: "10px",
              overflow: "hidden",
            }}
          >
            <thead style={{ backgroundColor: "#4a5568" }}>
              <tr>
                <th>User ID</th>
                <th>Usuario</th>
                <th>Canal</th>
                <th>Long Content</th>
                <th>Reg Time</th>
                <th>Reg Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["001", "Juan Pérez", "Equipo Desarrollo Backend", "Lorem ipsum dolor sit amet...", "10:30:45", "2024-01-15", "Activo"],
                ["002", "María García", "Diseño UX/UI", "Ut enim ad minim veniam...", "14:22:10", "2024-01-16", "Activo"],
                ["003", "Carlos López", "Product Management", "Duis aute irure dolor in...", "09:15:33", "2024-01-17", "Pendiente"],
                ["004", "Ana Martínez", "Marketing Digital", "Excepteur sint occaecat...", "16:45:20", "2024-01-18", "Activo"],
                ["005", "Roberto Silva", "DevOps e Infraestructura", "Sed ut perspiciatis unde...", "11:30:55", "2024-01-19", "Inactivo"],
                ["006", "Laura Fernández", "Quality Assurance", "Nemo enim ipsam...", "13:20:40", "2024-01-20", "Activo"],
                ["007", "Pedro Ramírez", "Equipo Desarrollo Frontend", "At vero eos et accusamus...", "08:45:15", "2024-01-21", "Activo"],
                ["008", "Sofía Torres", "Customer Success", "Et harum quidem rerum...", "15:10:30", "2024-01-22", "Activo"],
                ["009", "Diego Vargas", "Ventas Corporativas", "Temporibus autem quibusdam...", "12:05:50", "2024-01-23", "Pendiente"],
                ["010", "Carmen Ruiz", "Recursos Humanos", "Itaque earum rerum hic...", "17:30:25", "2024-01-24", "Activo"],
              ].map(([id, user, canal, content, time, date, status]) => (
                <tr key={id}>
                  <td>{id}</td>
                  <td>{user}</td>
                  <td>{canal}</td>
                  <td>{content}</td>
                  <td>{time}</td>
                  <td>{date}</td>
                  <td>
                    <span
                      style={{
                        borderRadius: "20px",
                        padding: "4px 10px",
                        fontWeight: "bold",
                        fontSize: "13px",
                        backgroundColor:
                          status === "Activo"
                            ? "#1e293b"
                            : status === "Pendiente"
                            ? "#475569"
                            : "#94a3b8",
                        color: status === "Inactivo" ? "#000" : "#fff",
                      }}
                    >
                      {status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* === Paginación === */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "10px",
              marginTop: "10px",
              backgroundColor: "#3b4658",
              padding: "10px",
              borderRadius: "10px",
            }}
          >
            <button style={{ backgroundColor: "#2f3b4d", color: "#fff", borderRadius: "6px", padding: "8px 12px" }}>
              &lt;
            </button>
            <button style={{ backgroundColor: "#4a90e2", color: "#fff", borderRadius: "6px", padding: "8px 12px" }}>1</button>
            <button style={{ backgroundColor: "#2f3b4d", color: "#fff", borderRadius: "6px", padding: "8px 12px" }}>2</button>
            <button style={{ backgroundColor: "#2f3b4d", color: "#fff", borderRadius: "6px", padding: "8px 12px" }}>3</button>
            <button style={{ backgroundColor: "#2f3b4d", color: "#fff", borderRadius: "6px", padding: "8px 12px" }}>
              &gt;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserTable;

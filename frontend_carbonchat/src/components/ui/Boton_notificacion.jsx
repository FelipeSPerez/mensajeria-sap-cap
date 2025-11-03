import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import { Dropdown, Nav } from "react-bootstrap";

const NotificationPanel = () => {
  const [activeTab, setActiveTab] = useState("all");

  // Datos simulados de notificaciones
  const notifications = {
    all: [
      {
        name: "Ana García",
        channel: "Desarrollo General",
        time: "1m",
        message: "Perfecto, gracias por la actualización",
      },
      {
        name: "María Rodríguez",
        channel: "Desarrollo General",
        time: "2m",
        message: "La reunión será a las 3pm",
      },
      {
        name: "Diego Silva",
        channel: "Random",
        time: "3m",
        message: "La reunión será a las 3pm",
      },
    ],
    mentions: [
      {
        name: "Laura Pérez",
        channel: "#general",
        time: "5m",
        message: "@Tú ¿puedes revisar esto?",
      },
    ],
    chats: [
      {
        name: "Grupo Diseño UX",
        channel: "Chat",
        time: "10m",
        message: "Chicos, ya está el nuevo prototipo",
      },
    ],
  };

  return (
    <Dropdown align="end" autoClose="outside">
      <Dropdown.Toggle variant="light" className="position-relative">
        <i className="bi bi-bell fs-4"></i>
        <span
          className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
          style={{ fontSize: "12px" }}
        >
          29
        </span>
      </Dropdown.Toggle>

      <Dropdown.Menu className="shadow p-0" style={{ width: "360px" }}>
        <div className="d-flex justify-content-between align-items-center px-3 pt-2">
          <h6 className="mb-0 fw-bold">Notificaciones</h6>
          <button className="btn btn-sm btn-link text-decoration-none">
            Marcar todas como leídas
          </button>
        </div>

        {/* Tabs */}
        <Nav
          variant="tabs"
          defaultActiveKey="all"
          className="mt-2 px-2"
          onSelect={(selectedKey) => setActiveTab(selectedKey)}
        >
          <Nav.Item>
            <Nav.Link eventKey="all">
              Todas <span className="badge bg-light text-dark ms-1">29</span>
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="mentions">
              @ <span className="badge bg-light text-dark ms-1">4</span>
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="chats">
              <i className="bi bi-chat-left"></i>{" "}
              <span className="badge bg-light text-dark ms-1">22</span>
            </Nav.Link>
          </Nav.Item>
        </Nav>

        {/* Contenido dinámico */}
        <div style={{ maxHeight: "400px", overflowY: "auto" }}>
          {notifications[activeTab].map((n, index) => (
            <div
              key={index}
              className="p-3 border-bottom notification-item"
              style={{ cursor: "pointer" }}
            >
              <strong>{n.name}</strong>
              <div className="small text-muted">
                en {n.channel} • hace {n.time}
              </div>
              <div>{n.message}</div>
            </div>
          ))}
        </div>
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default NotificationPanel;

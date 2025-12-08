// src/components/chat/UserMessagesModal.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Dialog, Button, Input } from "@ui5/webcomponents-react";
import "@ui5/webcomponents-icons/dist/sys-cancel.js";
import * as chatService from "../../services/chatService";

/**
 * Modal que muestra: Usuario | Nombre del Canal | Mensaje | Fecha | Hora
 * - No usa ui5-table (renderizamos HTML table estilada)
 * - Trae todos los canales, usuarios y mensajes (por canal) desde chatService
 */
const UserMessagesModal = ({ open, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]); // filas enriquecidas
  const [search, setSearch] = useState("");

  // paginación
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    if (!open) return;

    let mounted = true;
    const loadAll = async () => {
      try {
        setLoading(true);
        // 1) usuarios y canales
        const [users = [], channels = []] = await Promise.all([
          chatService.getAllExternalUsers(),
          chatService.getChannelsSummary(), // trae CHANNELNAME y CHANNELID
        ]);

        // crear maps para búsquedas O(1)
        const userMap = new Map(users.map((u) => [u.USERID, u]));
        const channelMap = new Map(channels.map((c) => [c.CHANNELID, c]));

        // 2) traer mensajes de todos los canales en paralelo
        const channelIds = channels.map((c) => c.CHANNELID);
        const messagesByChannel = await Promise.all(
          channelIds.map((chId) =>
            chatService.getMessagesByChannel(chId).catch((e) => {
              console.warn("Error cargando mensajes de canal", chId, e);
              return [];
            })
          )
        );
        const allMessages = messagesByChannel.flat();

        // 3) enriquecer filas
        const enriched = allMessages.map((msg) => {
          const user = userMap.get(msg.REGUSER);
          const channel = channelMap.get(msg.CHANNELID);
          return {
            msgId:
              msg.MSGID ||
              msg._id ||
              `${msg.CHANNELID}-${msg.REGDATE}-${msg.REGTIME}`,
            reguser: msg.REGUSER,
            userDisplay: user
              ? user.USERNAME || user.ALIAS || msg.REGUSER
              : msg.REGUSER,
            channelName: channel
              ? channel.CHANNELNAME || channel.channelname || msg.CHANNELID
              : msg.CHANNELID,
            message: msg.LONGCONTENT || msg.MESSAGE || "",
            date: msg.REGDATE || "",
            time: msg.REGTIME || "",
          };
        });

        // 🔽 ORDENAR DEL MÁS RECIENTE AL MÁS ANTIGUO
        enriched.sort((a, b) => {
          const dateA = new Date(`${a.date}T${a.time || "00:00"}`);
          const dateB = new Date(`${b.date}T${b.time || "00:00"}`);
          return dateB - dateA; // más reciente primero
        });

        if (mounted) {
          setRows(enriched);
          setPage(1);
        }
      } catch (err) {
        console.error("Error cargando datos del modal:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadAll();

    return () => {
      mounted = false;
    };
  }, [open]);

  // FILTRADO por cualquier campo (excluye msgId)
  const filtered = useMemo(() => {
    const q = (search || "").trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      return (
        (r.userDisplay || "").toString().toLowerCase().includes(q) ||
        (r.reguser || "").toString().toLowerCase().includes(q) ||
        (r.channelName || "").toString().toLowerCase().includes(q) ||
        (r.message || "").toString().toLowerCase().includes(q) ||
        (r.date || "").toString().toLowerCase().includes(q) ||
        (r.time || "").toString().toLowerCase().includes(q)
      );
    });
  }, [rows, search]);

  // paginado
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [totalPages]);

  const pageStart = (page - 1) * pageSize;
  const pageEnd = pageStart + pageSize;
  const pageRows = filtered.slice(pageStart, pageEnd);

  // estilos simples pero agradables
  const styles = {
    container: { padding: "1rem", background: "#0b0b0c", color: "white", borderRadius: 8 },
    searchRow: { display: "flex", gap: 8, marginBottom: 12, alignItems: "center" },
    tableWrap: { overflowX: "auto", borderRadius: 8 },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      fontSize: 14,
      background: "#0b0b0c"
    },
    th: {
      textAlign: "left",
      padding: "10px 12px",
      borderBottom: "2px solid #2b2b2f",
      position: "sticky",
      top: 0,
      background: "#111115",
      zIndex: 1
    },
    td: { padding: "10px 12px", borderBottom: "1px solid #1f1f23", verticalAlign: "top" },
    rowHover: { transition: "background .12s" },
    smallMuted: { fontSize: 12, color: "#9ca3af" },
    footerBar: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 },
    pageControls: { display: "flex", gap: 8, alignItems: "center" },
    pageSizeSelect: { padding: "6px 8px", borderRadius: 6, background: "#111115", color: "white", border: "1px solid #2b2b2f" }
  };

  return (
    <Dialog
      open={open}
      headerText="Mensajes (Todos los canales)"
      className="bg-zinc-900 text-white"
      style={{ width: "80vw", height: "70vh" }}
      onAfterClose={onClose}
    >
      <div style={styles.container}>
        {/* Barra de búsqueda y acciones */}
        <div style={styles.searchRow}>
          <div style={{ flex: 1 }}>
            <Input
              placeholder="Buscar por Usuario, Canal, Mensaje, Fecha o Hora..."
              value={search}
              onInput={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              style={{ width: "100%" }}
            />
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <div style={styles.smallMuted}>
              {loading ? "Cargando..." : `${total} resultados`}
            </div>

            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              style={styles.pageSizeSelect}
            >
              {[5, 10, 20, 50].map((n) => (
                <option key={n} value={n}>
                  {n} / pág
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tabla */}
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Usuario</th>
                <th style={styles.th}>Nombre del Canal</th>
                <th style={styles.th}>Mensaje</th>
                <th style={styles.th}>Fecha</th>
                <th style={styles.th}>Hora</th>
              </tr>
            </thead>

            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ ...styles.td, textAlign: "center", padding: 24, color: "#9ca3af" }}>
                    {loading ? "Cargando mensajes..." : "No hay mensajes para mostrar."}
                  </td>
                </tr>
              ) : (
                pageRows.map((r) => (
                  <tr
                    key={r.msgId}
                    style={{ cursor: "default", ...styles.rowHover }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#0f1720")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <td style={styles.td}>
                      <div style={{ fontWeight: 600 }}>{r.userDisplay}</div>
                      <div style={styles.smallMuted}>{r.reguser}</div>
                    </td>

                    <td style={styles.td}>
                      <div style={{ fontWeight: 600 }}>{r.channelName}</div>
                    </td>

                    <td style={styles.td}>
                      <div>{r.message}</div>
                    </td>

                    <td style={styles.td}>
                      <div>{r.date}</div>
                    </td>

                    <td style={styles.td}>
                      <div>{r.time}</div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* footer: paginación + cerrar */}
        <div style={styles.footerBar}>
          <div style={styles.pageControls}>
            <Button
              design="Transparent"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
            >
              Anterior
            </Button>

            <div style={styles.smallMuted}>
              Página <strong style={{ color: "white" }}>{page}</strong> de{" "}
              <strong style={{ color: "white" }}>{totalPages}</strong>
            </div>

            <Button
              design="Transparent"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
            >
              Siguiente
            </Button>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <Button icon="sys-cancel" design="Transparent" onClick={onClose}>
              Cerrar
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  );
};

export default UserMessagesModal;

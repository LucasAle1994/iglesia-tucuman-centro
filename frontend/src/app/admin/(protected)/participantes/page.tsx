"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import { deleteParticipant, getParticipants } from "@/lib/api/participants";
import { ApiError } from "@/lib/api/client";
import type { Participant } from "@/types/participant";
import styles from "./page.module.css";

type LoadState = "loading" | "loaded" | "error";

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export default function AdminParticipantsPage() {
  const router = useRouter();
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadParticipants = async () => {
    setState("loading");

    try {
      const data = await getParticipants();
      setParticipants(data);
      setState("loaded");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/admin/login");
        return;
      }

      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : "No se pudo conectar con el servidor.",
      );
      setState("error");
    }
  };

  useEffect(() => {
    loadParticipants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredParticipants = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return participants;

    return participants.filter((participant) =>
      [participant.firstName, participant.lastName, participant.email]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }, [participants, search]);

  const handleDelete = async (participant: Participant) => {
    const confirmation = await Swal.fire({
      icon: "warning",
      title: "Eliminar participante",
      text: `¿Eliminar a ${participant.firstName} ${participant.lastName}? Esta acción no se puede deshacer.`,
      showCancelButton: true,
      confirmButtonText: "Eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#b3261e",
    });

    if (!confirmation.isConfirmed) return;

    setDeletingId(participant.id);

    try {
      await deleteParticipant(participant.id);
      setParticipants((current) =>
        current.filter((item) => item.id !== participant.id),
      );

      await Swal.fire({
        icon: "success",
        title: "Participante eliminado",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/admin/login");
        return;
      }

      await Swal.fire({
        icon: "error",
        title: "No se pudo eliminar",
        text:
          error instanceof ApiError
            ? error.message
            : "No se pudo conectar con el servidor.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.headerRow}>
        <h1 className={styles.title}>Participantes</h1>
        <input
          type="search"
          className={styles.searchInput}
          placeholder="Buscar por nombre, apellido o email"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          disabled={state !== "loaded"}
        />
      </div>

      {state === "loading" && (
        <p className={styles.status}>Cargando participantes...</p>
      )}

      {state === "error" && (
        <div className={styles.statusError}>
          <p>{errorMessage}</p>
          <button
            type="button"
            onClick={loadParticipants}
            className={styles.retryButton}
          >
            Reintentar
          </button>
        </div>
      )}

      {state === "loaded" && participants.length === 0 && (
        <p className={styles.status}>
          Todavía no hay participantes inscriptos.
        </p>
      )}

      {state === "loaded" &&
        participants.length > 0 &&
        filteredParticipants.length === 0 && (
          <p className={styles.status}>
            No se encontraron participantes con esa búsqueda.
          </p>
        )}

      {state === "loaded" && filteredParticipants.length > 0 && (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Apellido</th>
                <th>Email</th>
                <th>Iglesia</th>
                <th>Edad</th>
                <th>Teléfono</th>
                <th>Fecha de inscripción</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {filteredParticipants.map((participant) => (
                <tr key={participant.id}>
                  <td>{participant.firstName}</td>
                  <td>{participant.lastName}</td>
                  <td>{participant.email}</td>
                  <td>{participant.church}</td>
                  <td>{participant.age}</td>
                  <td>{participant.phone}</td>
                  <td>{dateFormatter.format(new Date(participant.createdAt))}</td>
                  <td>
                    <button
                      type="button"
                      className={styles.deleteButton}
                      onClick={() => handleDelete(participant)}
                      disabled={deletingId === participant.id}
                    >
                      {deletingId === participant.id
                        ? "Eliminando..."
                        : "Eliminar"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

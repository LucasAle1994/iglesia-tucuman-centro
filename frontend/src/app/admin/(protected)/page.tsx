"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { getParticipants } from "@/lib/api/participants";
import { ApiError } from "@/lib/api/client";
import type { Participant } from "@/types/participant";
import styles from "./page.module.css";

type LoadState = "loading" | "loaded" | "error";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const data = await getParticipants();
        if (!active) return;
        setParticipants(data);
        setState("loaded");
      } catch (error) {
        if (!active) return;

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

    load();

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Panel</h1>

      {state === "loading" && (
        <p className={styles.status}>Cargando datos...</p>
      )}

      {state === "error" && (
        <p className={styles.statusError}>{errorMessage}</p>
      )}

      {state === "loaded" && (
        <div className={styles.summary}>
          <div className={styles.metricCard}>
            <span className={styles.metricValue}>{participants.length}</span>
            <span className={styles.metricLabel}>
              Participantes inscriptos
            </span>
          </div>

          <Link href="/admin/participantes" className={styles.actionLink}>
            Ver participantes
          </Link>
        </div>
      )}
    </div>
  );
}

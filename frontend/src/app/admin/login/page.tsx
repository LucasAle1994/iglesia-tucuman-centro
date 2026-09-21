"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import { loginAdmin } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import styles from "./page.module.css";

type Status = "idle" | "loading" | "error";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    try {
      await loginAdmin(email.trim(), password);
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof ApiError && error.status === 401
          ? "El correo o la contraseña son incorrectos."
          : error instanceof ApiError
            ? error.message
            : "No se pudo conectar con el servidor. Intentá nuevamente.",
      );
      return;
    }

    router.replace("/admin");
    router.refresh();
  };

  return (
    <main className={styles.page}>
      <form className={styles.card} onSubmit={handleSubmit}>
        <h1 className={styles.title}>Ingreso administrativo</h1>
        <p className={styles.subtitle}>
          Iglesia Tucumán Centro — Cuenta Regresiva
        </p>

        <label className={styles.field}>
          <span>Correo electrónico</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="email"
          />
        </label>

        <label className={styles.field}>
          <span>Contraseña</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            autoComplete="current-password"
          />
        </label>

        {status === "error" && (
          <p className={styles.errorMessage}>{errorMessage}</p>
        )}

        <button
          type="submit"
          className={styles.submitButton}
          disabled={status === "loading"}
        >
          {status === "loading" ? "Ingresando..." : "Ingresar"}
        </button>
      </form>
    </main>
  );
}

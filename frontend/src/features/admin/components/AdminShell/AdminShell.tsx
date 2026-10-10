"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Swal from "sweetalert2";

import { logoutAdmin } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import styles from "./AdminShell.module.css";

const NAV_ITEMS = [
  { href: "/admin", label: "Panel" },
  { href: "/admin/participantes", label: "Participantes" },
  { href: "/admin/concurso", label: "Concurso" },
  { href: "/admin/concurso/historial", label: "Historial de concursos" },
];

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      await logoutAdmin();
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "No se pudo cerrar sesión. Verificá tu conexión.";

      await Swal.fire({
        icon: "error",
        title: "Error al cerrar sesión",
        text: message,
      });

      setLoggingOut(false);
      return;
    }

    router.replace("/admin/login");
    router.refresh();
  };

  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <button
          type="button"
          className={styles.menuToggle}
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Abrir menú"
          aria-expanded={menuOpen}
        >
          ☰
        </button>
        <span className={styles.brand}>Panel administrativo</span>
        <button
          type="button"
          className={styles.logoutButton}
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? "Cerrando..." : "Cerrar sesión"}
        </button>
      </header>

      <div className={styles.body}>
        <nav
          className={`${styles.sidebar} ${menuOpen ? styles.sidebarOpen : ""}`}
        >
          <ul className={styles.navList}>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`${styles.navLink} ${
                    pathname === item.href ? styles.navLinkActive : ""
                  }`}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}

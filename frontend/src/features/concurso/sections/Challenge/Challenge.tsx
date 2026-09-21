import Image from "next/image";

import styles from "./Challenge.module.css";

import RegistrationButton from "../../componnents/RegistrationButton/RegistrationButton";
import RegistrationCountdown from "../../componnents/RegistrationCountdown/RegistrationCountdown";

export default function Challenge() {
  return (
    <section className={styles.section} id="desafio">
      <div className={styles.background} />

      <div className={styles.container}>
        <div className={styles.main}>
          <div className={styles.content}>
            <p className={styles.eyebrow}>El concurso</p>

            <h2 className={styles.title}>
              ¡¡Importantes
              <br />
              premios en juego!!
            </h2>

            <p className={styles.description}>
              Demuestra cuánto recordás de <strong>Cuenta Regresiva</strong> y
              sé parte de este desafío.
            </p>

            <div className={styles.highlight}>
              <span className={styles.highlightLabel}>
                ¡Inscribite ya!
              </span>

              <strong className={styles.highlightText}>
                Cupos limitados
              </strong>
            </div>

            <RegistrationCountdown />

            <div className={styles.event}>
              <div className={styles.eventItem}>
                <span>Fecha</span>
                <strong>03/10/2026</strong>
              </div>

              <div className={styles.eventItem}>
                <span>Hora</span>
                <strong>18:00 hs</strong>
              </div>

              <div className={styles.eventItem}>
                <span>Lugar</span>
                <strong>Iglesia Tucumán Centro · Zoom</strong>
              </div>
            </div>

            <div className={styles.bookLink}>
              <span>¿Todavía no tenés el libro?</span>

              <a
                href="https://libro.esperanzaweb.com/cuenta-regresiva/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Podés descargarlo aquí
                <span aria-hidden="true"> ↗</span>
              </a>
            </div>
          </div>

          <div className={styles.visual}>
            <Image
              src="/images/cuenta-regresiva/book-cover-3d.png"
              alt="Libro Cuenta Regresiva"
              width={520}
              height={620}
              className={styles.book}
            />
          </div>

          <RegistrationButton className={styles.registerButton}>
            Quiero participar
          
          </RegistrationButton>
        </div>
      </div>
    </section>
  );
}
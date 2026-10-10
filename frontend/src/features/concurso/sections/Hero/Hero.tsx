"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import styles from "./Hero.module.css";
import RegistrationButton from "../../componnents/RegistrationButton/RegistrationButton";
import { getPlayButtonStatus } from "@/lib/api/game";

export default function Hero() {
  const [playButtonEnabled, setPlayButtonEnabled] = useState(false);

  useEffect(() => {
    let mounted = true;

    const checkPlayButton = async () => {
      try {
        const result = await getPlayButtonStatus();

        if (mounted) {
          setPlayButtonEnabled(result.enabled);
        }
      } catch {
        // Si no se puede consultar la configuración, JUGAR permanece oculto.
      }
    };

    void checkPlayButton();

    const interval = window.setInterval(() => {
      void checkPlayButton();
    }, 2000);

    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, []);

  return (
    <section className={styles.hero}>
      <div className={styles.imageLayer}>
        <Image
          src="/images/cuenta-regresiva/hero-banner.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.image}
        />
      </div>

      <div className={styles.overlay} />

      <div className={styles.content}>
        <p className={styles.eyebrow}>Iglesia Tucumán Centro presenta</p>

        <h1 className={styles.title}>
          <span className={styles.question}>
            ¿Cuánto <br /> recordás de
          </span>
          <span className={styles.bookTitle}>Cuenta Regresiva?</span>
        </h1>

        <p className={styles.description}>
          El desafío está por comenzar. Leé, preparate y poné a prueba todo lo
          que aprendiste.
        </p>

        <div className={styles.actions}>
          <RegistrationButton className={styles.button}>
            Quiero participar
          </RegistrationButton>

          {playButtonEnabled && (
            <Link
              href="/concurso-cuenta-regresiva/jugar"
              className={styles.playButton}
            >
              JUGAR →
            </Link>
          )}

          <p className={styles.notice}>
            *Inscripción obligatoria para participar.
          </p>
        </div>
      </div>
    </section>
  );
}

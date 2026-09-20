import Image from "next/image";
import styles from "./Hero.module.css";
import RegistrationButton from "../../componnents/RegistrationButton/RegistrationButton";

export default function Hero() {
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

          <p className={styles.notice}>
            *Inscripción obligatoria para participar.
          </p>
        </div>
      </div>
    </section>
  );
}

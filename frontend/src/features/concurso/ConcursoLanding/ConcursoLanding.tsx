import Challenge from "../sections/Challenge/Challenge";
import Hero from "../sections/Hero/Hero";
import Footer from "../sections/Footer/Footer";
import RegistrationModal from "../componnents/RegistrationModal/RegistrationModal";

import styles from "./ConcursoLanding.module.css";

export default function ConcursoLanding() {
  return (
    <main className={styles.page}>
      <div className={styles.fixedBackground} aria-hidden="true" />

      <Hero />
      <Challenge />
      <RegistrationModal />
      <Footer />
    </main>
  );
}
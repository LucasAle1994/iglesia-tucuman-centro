import Challenge from "@/features/concurso/sections/Challenge/Challenge";
import Hero from "@/features/concurso/sections/Hero/Hero";
import styles from "./page.module.css";
import Footer from "@/features/concurso/sections/Footer/Footer";
import RegistrationModal from "@/features/concurso/componnents/RegistrationModal/RegistrationModal";

export default function Home() {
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
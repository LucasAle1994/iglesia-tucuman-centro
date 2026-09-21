import {
  FaFacebookF,
  FaYoutube,
  FaTiktok,
  FaBloggerB,
  FaInstagram,
} from "react-icons/fa";

import { FaXTwitter } from "react-icons/fa6";

import styles from "./Footer.module.css";

const socialLinks = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/IglesiaAdventistaTucumanCentro",
    icon: FaFacebookF,
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@iglesiaadventistacentrotuc4311",
    icon: FaYoutube,
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/@adventistacentro336",
    icon: FaTiktok,
  },
  {
    name: "X",
    href: "https://x.com/IASDTuc_Centro",
    icon: FaXTwitter,
  },
  {
    name: "Blogger",
    href: "https://noticiascntr.blogspot.com/",
    icon: FaBloggerB,
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/adventistas.tucumancentro",
    icon: FaInstagram,
  },
];

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.main}>
          <div className={styles.socialBlock}>
            <p className={styles.brand}>
              Iglesia Adventista del Séptimo Día
            </p>

            <div className={styles.socials}>
              {socialLinks.map(({ name, href, icon: Icon }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visitar ${name}`}
                  className={styles.socialLink}
                >
                  <Icon aria-hidden="true" />
                </a>
              ))}
            </div>

            <p className={styles.followText}>
              Síguenos en nuestras redes sociales
            </p>
          </div>

          <div className={styles.institution}>
            <p>San Miguel de Tucumán</p>
            <p>Misión Argentina del Noroeste</p>
            <p>Iglesia Tucumán Centro</p>
            <p>Virgen de la Merced 336</p>
            <p>Año 2026</p>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>Iglesia Tucumán Centro</span>

          <span>Cuenta Regresiva · 2026</span>

          <a
            href="/admin/login"
            className={styles.adminAccess}
          >
            Acceso administrativo
          </a>
        </div>
      </div>
    </footer>
  );
}
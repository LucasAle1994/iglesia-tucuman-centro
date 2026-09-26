import type { Metadata } from "next";

import ConcursoLanding from "@/features/concurso/ConcursoLanding/ConcursoLanding";

export const metadata: Metadata = {
  title: "Concurso Cuenta Regresiva",
  description:
    "Participá del concurso Cuenta Regresiva — El amanecer de un nuevo tiempo.",

  openGraph: {
    title: "Concurso Cuenta Regresiva",
    description:
      "Participá del concurso Cuenta Regresiva — El amanecer de un nuevo tiempo.",
    url: "https://iglesiatucumancentro.vercel.app/concurso-cuenta-regresiva",
    siteName: "Iglesia Tucumán Centro",
    images: [
      {
        url: "https://iglesiatucumancentro.vercel.app/images/cuenta-regresiva/whatsapp-preview.png",
        width: 1536,
        height: 1024,
        alt: "Concurso Cuenta Regresiva — El amanecer de un nuevo tiempo",
      },
    ],
    locale: "es_AR",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Concurso Cuenta Regresiva",
    description:
      "Participá del concurso Cuenta Regresiva — El amanecer de un nuevo tiempo.",
    images: [
      "https://iglesiatucumancentro.vercel.app/images/cuenta-regresiva/whatsapp-preview.png",
    ],
  },
};

export default function ConcursoCuentaRegresivaPage() {
  return <ConcursoLanding />;
}
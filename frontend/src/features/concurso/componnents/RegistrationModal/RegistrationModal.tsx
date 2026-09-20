"use client";

import { useEffect } from "react";
import Swal from "sweetalert2";
import "./RegistrationModal.css";

interface RegistrationFormData {
  fullName: string;
  church: string;
  age: number;
  phone: string;
  email: string;
}

export default function RegistrationModal() {
  useEffect(() => {
    const handleOpenModal = () => {
      openRegistrationModal();
    };

    window.addEventListener("open-registration-modal", handleOpenModal);

    return () => {
      window.removeEventListener(
        "open-registration-modal",
        handleOpenModal,
      );
    };
  }, []);

  const openRegistrationModal = async () => {
    const result = await Swal.fire({
      title: "Quiero participar",
      html: `
        <div class="registration-form">
          <div class="registration-field">
            <label for="registration-full-name">
              Nombre y Apellido
            </label>
            <input
              id="registration-full-name"
              class="swal2-input"
              type="text"
              placeholder="Tu nombre y apellido"
              autocomplete="name"
            />
          </div>

          <div class="registration-field">
            <label for="registration-church">
              Iglesia
            </label>
            <input
              id="registration-church"
              class="swal2-input"
              type="text"
              placeholder="Nombre de tu iglesia"
              autocomplete="organization"
            />
          </div>

          <div class="registration-field">
            <label for="registration-age">
              Edad
            </label>
            <input
              id="registration-age"
              class="swal2-input"
              type="number"
              placeholder="Tu edad"
              min="1"
              max="120"
              inputmode="numeric"
            />
          </div>

          <div class="registration-field">
            <label for="registration-phone">
              Teléfono
            </label>
            <input
              id="registration-phone"
              class="swal2-input"
              type="tel"
              placeholder="Tu número de teléfono"
              autocomplete="tel"
              inputmode="tel"
            />
          </div>

          <div class="registration-field">
            <label for="registration-email">
              Email
            </label>
            <input
              id="registration-email"
              class="swal2-input"
              type="email"
              placeholder="tu@email.com"
              autocomplete="email"
              inputmode="email"
            />
          </div>
        </div>
      `,

      confirmButtonText: "Registrarme",
      cancelButtonText: "Cancelar",
      showCancelButton: true,

      focusConfirm: false,

      customClass: {
        popup: "registration-popup",
        title: "registration-title",
        htmlContainer: "registration-content",
        confirmButton: "registration-confirm",
        cancelButton: "registration-cancel",
      },

      buttonsStyling: false,

      preConfirm: () => {
        const fullName = (
          document.getElementById(
            "registration-full-name",
          ) as HTMLInputElement
        )?.value.trim();

        const church = (
          document.getElementById(
            "registration-church",
          ) as HTMLInputElement
        )?.value.trim();

        const ageValue = (
          document.getElementById(
            "registration-age",
          ) as HTMLInputElement
        )?.value;

        const phone = (
          document.getElementById(
            "registration-phone",
          ) as HTMLInputElement
        )?.value.trim();

        const email = (
          document.getElementById(
            "registration-email",
          ) as HTMLInputElement
        )?.value.trim();

        const age = Number(ageValue);

        if (!fullName) {
          Swal.showValidationMessage(
            "Ingresá tu nombre y apellido.",
          );
          return false;
        }

        if (!church) {
          Swal.showValidationMessage(
            "Ingresá el nombre de tu iglesia.",
          );
          return false;
        }

        if (!ageValue || !Number.isInteger(age) || age < 1 || age > 120) {
          Swal.showValidationMessage(
            "Ingresá una edad válida.",
          );
          return false;
        }

        if (!phone) {
          Swal.showValidationMessage(
            "Ingresá tu número de teléfono.",
          );
          return false;
        }

        if (!email) {
          Swal.showValidationMessage(
            "Ingresá tu correo electrónico.",
          );
          return false;
        }

        const emailIsValid =
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        if (!emailIsValid) {
          Swal.showValidationMessage(
            "Ingresá un correo electrónico válido.",
          );
          return false;
        }

        const data: RegistrationFormData = {
          fullName,
          church,
          age,
          phone,
          email,
        };

        return data;
      },
    });

    if (!result.isConfirmed || !result.value) {
      return;
    }

    console.log("Datos de inscripción:", result.value);

    await Swal.fire({
      icon: "success",
      title: "¡Registro completado!",
      text: "Tu inscripción fue registrada correctamente.",
      confirmButtonText: "Continuar",
      customClass: {
        confirmButton: "registration-confirm",
      },
      buttonsStyling: false,
    });
  };

  return null;
}
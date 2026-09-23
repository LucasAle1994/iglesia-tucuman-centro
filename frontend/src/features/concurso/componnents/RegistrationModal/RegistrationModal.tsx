"use client";

import { useEffect } from "react";
import Swal from "sweetalert2";
import "./RegistrationModal.css";

interface RegistrationFormData {
  firstName: string;
  lastName: string;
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

    window.addEventListener(
      "open-registration-modal",
      handleOpenModal,
    );

    return () => {
      window.removeEventListener(
        "open-registration-modal",
        handleOpenModal,
      );
    };
  }, []);

  const openRegistrationModal = async () => {
    const result = await Swal.fire<RegistrationFormData>({
      title: "Quiero participar",
      html: `
        <div class="registration-form">

          <div class="registration-field">
            <label for="registration-first-name">
              Nombre
            </label>
            <input
              id="registration-first-name"
              class="swal2-input"
              type="text"
              placeholder="Tu nombre"
              autocomplete="given-name"
            />
          </div>

          <div class="registration-field">
            <label for="registration-last-name">
              Apellido
            </label>
            <input
              id="registration-last-name"
              class="swal2-input"
              type="text"
              placeholder="Tu apellido"
              autocomplete="family-name"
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
      showLoaderOnConfirm: true,
      allowOutsideClick: () => !Swal.isLoading(),

      customClass: {
        popup: "registration-popup",
        title: "registration-title",
        htmlContainer: "registration-content",
        confirmButton: "registration-confirm",
        cancelButton: "registration-cancel",
      },

      buttonsStyling: false,

      preConfirm: async () => {
        const firstName = (
          document.getElementById(
            "registration-first-name",
          ) as HTMLInputElement
        )?.value.trim();

        const lastName = (
          document.getElementById(
            "registration-last-name",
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

        // =========================
        // VALIDACIONES
        // =========================

        if (!firstName) {
          Swal.showValidationMessage(
            "Ingresá tu nombre.",
          );
          return false;
        }

        if (!lastName) {
          Swal.showValidationMessage(
            "Ingresá tu apellido.",
          );
          return false;
        }

        if (!church) {
          Swal.showValidationMessage(
            "Ingresá el nombre de tu iglesia.",
          );
          return false;
        }

        if (
          !ageValue ||
          !Number.isInteger(age) ||
          age < 1 ||
          age > 120
        ) {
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
          firstName,
          lastName,
          church,
          age,
          phone,
          email,
        };

        // =========================
        // ENVÍO AL BACKEND
        // =========================

        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/participants`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(data),
            },
          );

          // =========================
          // EMAIL YA REGISTRADO
          // =========================

          if (response.status === 409) {
            Swal.showValidationMessage(
              "Este correo electrónico ya está registrado.",
            );

            return false;
          }

          // =========================
          // DATOS INVÁLIDOS
          // =========================

          if (response.status === 400) {
            Swal.showValidationMessage(
              "Revisá los datos ingresados e intentá nuevamente.",
            );

            return false;
          }

          // =========================
          // OTRO ERROR DEL SERVIDOR
          // =========================

          if (!response.ok) {
            Swal.showValidationMessage(
              "No pudimos completar la inscripción. Intentá nuevamente.",
            );

            return false;
          }

          return data;
        } catch (error) {
          console.error(
            "Error al registrar participante:",
            error,
          );

          Swal.showValidationMessage(
            "No se pudo conectar con el servidor. Intentá nuevamente.",
          );

          return false;
        }
      },
    });

    if (!result.isConfirmed || !result.value) {
      return;
    }

    // =========================
    // REGISTRO EXITOSO
    // =========================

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
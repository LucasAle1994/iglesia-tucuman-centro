"use client";

import { useEffect, useState } from "react";

import { isRegistrationClosed } from "../../constants/registration-deadline";

import styles from "./RegistrationButton.module.css";

interface RegistrationButtonProps {
  className?: string;
  children?: React.ReactNode;
}

export default function RegistrationButton({
  className,
  children = "Quiero participar",
}: RegistrationButtonProps) {
  const [disabled, setDisabled] = useState(false);

  useEffect(() => {
    const checkDeadline = () => {
      setDisabled(isRegistrationClosed());
    };

    checkDeadline();

    const interval = window.setInterval(checkDeadline, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  const handleClick = () => {
    if (disabled) {
      return;
    }

    window.dispatchEvent(new CustomEvent("open-registration-modal"));
  };

  return (
  <button
    type="button"
    className={`${styles.button} ${className ?? ""}`}
    onClick={handleClick}
    disabled={disabled}
  >
    {disabled ? (
      "Inscripciones cerradas"
    ) : (
      <>
        {children}
        <span className={styles.arrow} aria-hidden="true">
          →
        </span>
      </>
    )}
  </button>
);
}
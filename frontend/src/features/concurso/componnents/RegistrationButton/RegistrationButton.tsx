"use client";

import styles from "./RegistrationButton.module.css";

interface RegistrationButtonProps {
  className?: string;
  children?: React.ReactNode;
}

export default function RegistrationButton({
  className,
  children = "Quiero participar",
}: RegistrationButtonProps) {
  const handleClick = () => {
    window.dispatchEvent(new CustomEvent("open-registration-modal"));
  };

  return (
    <button
      type="button"
      className={`${styles.button} ${className ?? ""}`}
      onClick={handleClick}
    >
      {children}
    </button>
  );
}
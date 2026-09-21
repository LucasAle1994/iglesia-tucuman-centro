"use client";

import { useEffect, useState } from "react";

import { REGISTRATION_DEADLINE } from "../../constants/registration-deadline";

import styles from "./RegistrationCountdown.module.css";

interface RegistrationCountdownProps {
  onExpired?: () => void;
}

interface CountdownValues {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const INITIAL_COUNTDOWN: CountdownValues = {
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
};

function getTimeRemaining(): CountdownValues {
  const difference = REGISTRATION_DEADLINE.getTime() - Date.now();

  if (difference <= 0) {
    return INITIAL_COUNTDOWN;
  }

  const totalSeconds = Math.floor(difference / 1000);

  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export default function RegistrationCountdown({
  onExpired,
}: RegistrationCountdownProps) {
  const [timeRemaining, setTimeRemaining] =
    useState<CountdownValues | null>(null);

  useEffect(() => {
    const updateCountdown = () => {
      const nextTime = getTimeRemaining();

      setTimeRemaining(nextTime);

      if (
        nextTime.days === 0 &&
        nextTime.hours === 0 &&
        nextTime.minutes === 0 &&
        nextTime.seconds === 0
      ) {
        onExpired?.();
      }
    };

    updateCountdown();

    const interval = window.setInterval(updateCountdown, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [onExpired]);

  if (!timeRemaining) {
    return null;
  }

  const isExpired =
    timeRemaining.days === 0 &&
    timeRemaining.hours === 0 &&
    timeRemaining.minutes === 0 &&
    timeRemaining.seconds === 0;

  if (isExpired) {
    return null;
  }

  return (
    <div className={styles.countdown}>
      <p className={styles.message}>
        Tenés tiempo para inscribirte hasta el 30 de septiembre
      </p>

      <div className={styles.timer}>
        <div className={styles.unit}>
          <span className={styles.value}>{timeRemaining.days}</span>
          <span className={styles.label}>DÍAS</span>
        </div>

        <span className={styles.separator} aria-hidden="true">
          :
        </span>

        <div className={styles.unit}>
          <span className={styles.value}>
            {String(timeRemaining.hours).padStart(2, "0")}
          </span>
          <span className={styles.label}>HORAS</span>
        </div>

        <span className={styles.separator} aria-hidden="true">
          :
        </span>

        <div className={styles.unit}>
          <span className={styles.value}>
            {String(timeRemaining.minutes).padStart(2, "0")}
          </span>
          <span className={styles.label}>MIN</span>
        </div>

        <span className={styles.separator} aria-hidden="true">
          :
        </span>

        <div className={styles.unit}>
          <span className={styles.value}>
            {String(timeRemaining.seconds).padStart(2, "0")}
          </span>
          <span className={styles.label}>SEG</span>
        </div>
      </div>
    </div>
  );
}
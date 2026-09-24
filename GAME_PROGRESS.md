# Game Progress

## Sprint actual

Sprint 7.3 — Start Participation

## Completado

- 7.1 — Entry
- 7.2 — Waiting Room
- 7.3 — Start Participation

## Estado actual

El participante:

1. Ingresa nombre y email.
2. El backend valida el email.
3. Si es válido, queda en Waiting Room.
4. Espera mientras el concurso está en READY.
5. Detecta cuando el concurso pasa a RUNNING.
6. Ejecuta `startParticipation`.
7. Pasa a la pantalla previa al inicio del juego.

## Próximo sprint

7.4 — Questions

## Todavía NO implementado

- Mostrar preguntas
- Seleccionar respuestas
- Registrar respuestas desde frontend
- Avance automático
- Timer visual
- Manejo de timeout visual
- Detección de abandono
- Descalificación
- Resultados
- Ranking
- Revelación de ganadores

## Reglas actuales del juego

- 24 preguntas.
- 4 opciones por pregunta.
- Una única respuesta correcta.
- 30 segundos por pregunta.
- La respuesta se envía inmediatamente.
- No se puede volver a una pregunta anterior.
- Si vence el tiempo, se registra como no respondida.
- El tiempo no se acumula entre preguntas.
- El backend es autoritativo para el tiempo.
- El frontend solo muestra el timer.
- No hay leaderboard en vivo.

## Próxima tarea

Implementar únicamente Sprint 7.4 — Questions.

No implementar todavía:

- timer
- anti-cheating
- resultados
- ranking
- winner reveal
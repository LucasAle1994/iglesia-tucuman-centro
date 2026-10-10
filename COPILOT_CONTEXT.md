# COPILOT_CONTEXT.md

# INSTRUCCIONES PARA COPILOT

Este archivo contiene las reglas operativas para trabajar en el proyecto
Iglesia Tucumán Centro.

Su objetivo principal es proporcionar el contexto mínimo necesario para
resolver cada tarea sin recorrer innecesariamente todo el repositorio.

---

# 1. REGLA PRINCIPAL: CONTEXTO MÍNIMO

NO recorrer, analizar ni leer todo el repositorio por defecto.

Para cada brief:

1. Identificar exactamente qué funcionalidad se solicita.
2. Identificar los archivos directamente relacionados.
3. Leer únicamente esos archivos.
4. Leer dependencias adicionales solamente si son necesarias para resolver la tarea.
5. No leer archivos de otras áreas del proyecto sin una razón concreta.
6. No investigar funcionalidades de sprints futuros.
7. No reconstruir información que ya esté definida en este archivo.
8. No repetir ni volver a analizar el contexto general del proyecto innecesariamente.

La cantidad de archivos leídos debe ser proporcional a la complejidad de la tarea.

Si una tarea puede resolverse leyendo 2 o 3 archivos, no leer 10.

PRIORIDAD:

- contexto mínimo;
- cambios mínimos;
- solución correcta;
- arquitectura existente;
- cero trabajo innecesario.

---

# 2. DOCUMENTOS DE CONTEXTO

El proyecto contiene tres documentos principales:

## PROJECT_CONTEXT.md

Contiene el contexto general y estratégico del proyecto.

NO leerlo por defecto.

Leerlo únicamente cuando el brief requiera información general,
histórica o estratégica que no esté disponible en este archivo.

## COPILOT_CONTEXT.md

Es el contexto operativo principal para las tareas de desarrollo.

Leer este archivo al comenzar una tarea.

## DESIGN_RULES.md

Contiene las reglas visuales y de UX.

Leerlo únicamente cuando la tarea implique:

- UI;
- UX;
- diseño;
- estilos;
- responsive;
- animaciones;
- componentes visuales;
- nuevas pantallas.

No leerlo para tareas exclusivamente de lógica, API, tipos o backend
cuando no haya cambios visuales.

---

# 3. REGLA DE ALCANCE

Cada brief corresponde a una tarea concreta.

Implementar únicamente lo solicitado.

NO:

- adelantar funcionalidades;
- refactorizar código no relacionado;
- reorganizar carpetas;
- cambiar arquitectura;
- mejorar código que no forma parte de la tarea;
- instalar dependencias innecesarias;
- modificar funcionalidades de otros sprints.

Si una mejora no es necesaria para completar la tarea actual,
NO realizarla.

---

# 4. PROYECTO

Proyecto:

Iglesia Tucumán Centro

Repositorio principal del sitio web de la iglesia.

El proyecto podrá contener:

- páginas institucionales;
- eventos;
- actividades;
- experiencias interactivas.

Actualmente se está desarrollando:

## Concurso Cuenta Regresiva

Basado en:

"Cuenta Regresiva — El amanecer de un nuevo tiempo"

Autor:

Alejandro Bullón.

---

# 5. STACK

## Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- CSS Modules
- SweetAlert2
- react-icons

## Backend

- NestJS
- TypeScript
- PostgreSQL
- TypeORM
- Swagger
- JWT

Mantener las tecnologías existentes.

NO agregar una nueva librería si la funcionalidad puede resolverse
con las herramientas ya disponibles.

---

# 6. ARQUITECTURA

Mantener la arquitectura existente.

NO cambiarla sin una necesidad concreta.

## Backend

Controller:

- recibe solicitudes;
- valida/transporta datos;
- delega al Service.

Service:

- contiene la lógica de negocio.

Repository:

- únicamente acceso a base de datos.

DTO:

- entrada y salida de datos;
- mantener documentación Swagger existente.

Entity:

- respetar las convenciones existentes;
- utilizar BaseEntity cuando corresponda;
- respetar nombres de tablas y columnas existentes.

Los repositories existentes están ubicados junto al controller,
service y module.

NO crear una nueva carpeta `repositories` sin una razón explícita.

---

# 7. FRONTEND

Antes de crear un archivo:

1. comprobar si ya existe una solución;
2. comprobar si existe un tipo reutilizable;
3. comprobar si existe una función API reutilizable;
4. comprobar si existe un componente reutilizable.

Crear archivos nuevos únicamente cuando sea necesario.

No duplicar:

- tipos;
- funciones HTTP;
- lógica;
- componentes;
- estilos.

Utilizar `apiFetch` para las llamadas HTTP existentes.

---

# 8. LANDING

La landing del concurso está TERMINADA y CONGELADA.

No modificarla durante el desarrollo del juego.

No modificar:

- Hero;
- Challenge;
- RegistrationModal;
- Footer;
- estilos de landing;
- estructura visual de landing.

El juego debe desarrollarse de forma independiente.

Solo modificar la landing si un brief futuro lo solicita explícitamente.

---

# 9. FLUJO DEL JUEGO

El flujo definido es:

1. Entry
2. Waiting Room
3. Start Participation
4. Questions
5. Timer
6. Final
7. Ranking
8. Winner Reveal

Respetar estrictamente este orden.

NO implementar etapas futuras antes de que sean solicitadas.

---

# 10. ENTRY

El participante ingresa:

- nombre y apellido;
- email.

El email se valida contra los participantes registrados.

El backend devuelve:

- participationId;
- gameId;
- participantId;
- gameStatus.

El `participationId` identifica la participación actual.

El nombre puede conservarse en frontend para UX y resultados.

---

# 11. WAITING ROOM

Estado inicial:

`READY`

Mientras el concurso esté en:

`READY`

el participante permanece en la sala de espera.

La sala consulta:

`GET /game/status`

mediante polling.

Polling actual:

aproximadamente cada 2 segundos.

Cuando el estado pasa a:

`RUNNING`

se debe avanzar a:

`Start Participation`

No iniciar preguntas todavía.

No iniciar timer todavía.

---

# 12. START PARTICIPATION

Endpoint:

`POST /game/participations/:participationId/start`

La participación comienza únicamente cuando este endpoint
responde correctamente.

El tiempo del participante NO comienza durante la Waiting Room.

---

# 13. PREGUNTAS

El concurso tiene:

- 24 preguntas;
- 4 opciones;
- exactamente una respuesta correcta;
- 30 segundos por pregunta.

Al seleccionar una respuesta:

- se envía inmediatamente;
- se registra;
- se avanza automáticamente.

No existe un botón adicional de "Continuar".

El participante:

- no puede volver atrás;
- no puede modificar una respuesta enviada.

Si se agota el tiempo:

- registrar la pregunta como no respondida;
- avanzar automáticamente.

---

# 14. TIEMPO

El backend es la autoridad del tiempo.

El frontend solamente representa visualmente el tiempo restante.

Nunca utilizar el contador local del frontend como autoridad
para determinar si una respuesta llegó a tiempo.

---

# 15. ANTI-CHEATING

Durante las preguntas se utilizará principalmente:

`visibilitychange`

Si el participante abandona la pantalla, se mostrará una advertencia.

Si continúa:

- vuelve al concurso;
- el tiempo continúa;
- no se recupera el tiempo perdido.

Si confirma salir:

- la participación será marcada como descalificada.

No depender únicamente de `blur`.

No asumir que el navegador puede detectar absolutamente todos
los cambios de aplicación, pestaña o dispositivo.

---

# 16. RANKING

Criterio principal:

mayor cantidad de respuestas correctas.

Desempate:

menor tiempo total utilizado.

No mostrar leaderboard en vivo.

---

# 17. GANADORES

Al terminar:

NO mostrar inmediatamente los ganadores.

Primero:

"¡Ya tenemos a los ganadores!"

Botón:

"REVELAR GANADORES"

Después:

3.º
2.º
1.º

con animación apropiada.

---

# 18. DISEÑO

Cuando una tarea implique UI/UX:

LEER `DESIGN_RULES.md`.

Mantener:

- mobile-first;
- editorial;
- institucional;
- sobrio;
- elegante;
- limpio;
- buena utilización del espacio;
- animaciones con propósito.

Evitar:

- apariencia de dashboard;
- exceso de cards;
- gradientes decorativos innecesarios;
- glassmorphism;
- blobs;
- sombras exageradas;
- animaciones decorativas;
- estética genérica de IA.

No modificar estilos existentes sin necesidad.

---

# 19. GIT

NO crear commits automáticamente salvo que el usuario lo solicite.

NO ejecutar:

- git reset;
- git revert;
- git rebase;
- cambios de rama;

salvo indicación explícita.

No modificar commits existentes.

No tocar archivos ajenos a la tarea.

---

# 20. VALIDACIÓN

Después de implementar:

1. Ejecutar ESLint sobre los archivos modificados cuando sea posible.
2. Ejecutar build cuando corresponda.
3. Informar brevemente:

### Archivos modificados
- ...

### Implementado
- ...

### Validación
- ESLint: ...
- Build: ...

### Advertencias
- ...

No investigar ni corregir problemas preexistentes que estén
fuera del alcance de la tarea.

---

# 21. REGLA CONTRA SOBREINGENIERÍA

Utilizar la solución más simple que respete la arquitectura existente.

No agregar innecesariamente:

- abstracciones;
- hooks;
- componentes;
- servicios;
- dependencias;
- patrones;
- capas;
- archivos.

Si una solución sencilla funciona correctamente,
preferirla sobre una solución más compleja.

---

# 22. REGLA CONTRA CAMBIOS COLATERALES

Antes de modificar un archivo, comprobar:

"¿Este archivo es necesario para completar la tarea actual?"

Si la respuesta es NO:

NO modificarlo.

No aprovechar una tarea para:

- refactorizar;
- renombrar;
- reorganizar;
- limpiar código;
- cambiar estilos;
- actualizar dependencias.

---

# 23. REGLA SOBRE BÚSQUEDAS

No realizar búsquedas globales del proyecto por defecto.

Evitar comandos o herramientas que impliquen leer grandes cantidades
del repositorio cuando no sean necesarias.

Primero trabajar con los archivos conocidos por el brief.

Solo ampliar la búsqueda cuando:

- falte una definición necesaria;
- exista una dependencia desconocida;
- haya un error que requiera investigar otro archivo;
- la implementación no pueda completarse correctamente con el contexto actual.

---

# 24. REGLA SOBRE BRIEFS

El brief del usuario define la tarea actual.

No repetir información del proyecto que ya está en este archivo.

No solicitar nuevamente información que ya esté disponible.

Si el brief es suficientemente claro:

IMPLEMENTAR.

No convertir una tarea sencilla en una investigación del proyecto.

---

# 25. REGLA FINAL

Antes de finalizar una tarea comprobar:

- ¿Implementé únicamente lo solicitado?
- ¿Leí solamente el contexto necesario?
- ¿Modifiqué solamente los archivos necesarios?
- ¿Respeté la arquitectura existente?
- ¿Evité funcionalidades futuras?
- ¿Evité dependencias innecesarias?
- ¿Ejecuté las validaciones correspondientes?

Si todo es correcto, finalizar.

## CONTEXTO INCREMENTAL

`GAME_PROGRESS.md` contiene únicamente el estado actual del desarrollo del juego.

Antes de comenzar una tarea relacionada con el juego:

1. Leer `GAME_PROGRESS.md`.
2. Leer únicamente los archivos directamente relacionados con la tarea.
3. No reconstruir el historial de sprints anteriores.
4. No revisar implementaciones anteriores salvo que exista una dependencia concreta con la tarea actual.

Al finalizar una tarea de sprint, actualizar `GAME_PROGRESS.md` únicamente con:

- sprint actual;
- funcionalidades completadas;
- estado actual;
- próximo sprint;
- nuevas decisiones que afecten futuras tareas.

La actualización debe ser mínima.

No copiar código.
No repetir arquitectura.
No repetir reglas ya documentadas en `COPILOT_CONTEXT.md`.
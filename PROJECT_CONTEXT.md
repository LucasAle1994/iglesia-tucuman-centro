PROJECT_CONTEXT.md

Proyecto

Iglesia Tucumán Centro

Este repositorio será el proyecto web principal de la Iglesia Tucumán Centro.

No está limitado al concurso actual. En el futuro podrá contener otras páginas, eventos y experiencias de la iglesia.

Arquitectura general

Se utilizará un único repositorio para el sitio institucional y sus futuras experiencias.

Ejemplo de rutas:

/

/concurso-cuenta-regresiva

futuras actividades/eventos

La ruta del concurso debe ser una página dentro del proyecto, no un repositorio independiente.

Proyecto actual: Concurso Cuenta Regresiva

El primer proyecto que se desarrollará es una landing para promocionar un concurso basado en el libro:

Cuenta Regresiva — El amanecer de un nuevo tiempo

Autor: Alejandro Bullón

La landing NO debe centrarse principalmente en explicar el libro.

Su objetivo principal es conseguir participantes para el concurso.

Objetivo de la landing

La landing debe comunicar rápidamente:

que existe un concurso;

que está basado en el libro Cuenta Regresiva;

que habrá preguntas y competencia;

que existen cupos limitados;

que habrá premios;

que es necesario inscribirse;

que una persona no inscripta no podrá ser considerada participante oficial ni acceder a premios.

La landing debe ser corta y directa.

No convertirla en una landing larga de múltiples secciones.

Inscripción

La inscripción se almacenará en el backend.

La base de participantes será la fuente oficial para determinar quién está habilitado.

Datos previstos inicialmente:

nombre;

apellido;

email;

edad;

otros datos que se definan posteriormente.

La edad será necesaria para el futuro motor de puntuación.

Regla crítica de participación

La inscripción es obligatoria.

Si posteriormente se utiliza un juego propio:

el backend validará que el participante esté inscripto;

una persona no registrada no podrá entrar oficialmente al juego.

Si por falta de tiempo se utiliza Kahoot:

Kahoot puede ser utilizado como herramienta externa para ejecutar el concurso;

la base de inscriptos de nuestro sistema seguirá siendo la fuente oficial;

una persona no inscripta no estará habilitada para recibir premios.

Esta condición debe comunicarse claramente en la landing.

Panel administrativo

Se desarrollará un panel administrativo para gestionar el concurso.

Como mínimo deberá permitir:

consultar cantidad de inscriptos;

visualizar participantes;

buscar participantes;

conocer cupos disponibles;

controlar el estado de las inscripciones;

posteriormente gestionar preguntas del concurso.

El panel no debe confundirse con la landing pública.

Futuro motor de juego

El proyecto podrá incorporar un motor propio de concurso en tiempo real.

Tecnologías previstas:

NestJS;

WebSockets/Socket.IO;

PostgreSQL;

TypeORM.

El motor deberá permitir posteriormente:

salas;

ingreso mediante QR/PIN;

validación de participantes;

preguntas;

respuestas;

cronómetro;

tiempo individual de respuesta;

puntuación;

ranking en tiempo real;

pantalla para proyector;

sonidos;

animaciones;

panel de control.

El desarrollo del motor es una segunda fase.

La landing y el sistema de inscripción deben poder funcionar aunque el motor propio todavía no esté terminado.

Puntuación futura

El motor propio podrá considerar:

respuesta correcta;

tiempo de respuesta;

edad del participante.

Conceptualmente se estudió utilizar dos grupos:

menores de 40 años;

40 años o más.

El ajuste de edad afectaría principalmente el componente de velocidad, no la corrección de la respuesta.

Los valores exactos de la fórmula todavía NO están definidos.

No implementar valores arbitrarios sin una decisión posterior.

Tiempo por pregunta

Cada pregunta tendrá su propio tiempo configurable desde el panel administrativo.

Ejemplo:

pregunta 1 → 15 segundos;

pregunta 2 → 25 segundos;

pregunta 3 → 35 segundos.

El tiempo debe poder adaptarse a la longitud y dificultad de lectura de la pregunta.

Estrategia de desarrollo

El proyecto debe desarrollarse por fases.

Fase 1 — Imprescindible

estructura del proyecto;

landing;

inscripción;

backend;

base de datos;

control de cupos;

panel administrativo básico.

Fase 2 — Motor propio

juego en tiempo real;

WebSockets;

ranking;

puntuación;

preguntas;

cronómetro;

pantalla de evento;

experiencia móvil;

animaciones y sonidos.

Si la Fase 2 no llega a tiempo, el concurso podrá realizarse mediante Kahoot.

Recursos visuales

Existen recursos oficiales proporcionados para Cuenta Regresiva.

No inventar una identidad visual diferente.

Los recursos incluyen:

portada del libro;

imagen de familia;

fondos oficiales;

composiciones oficiales;

recursos gráficos relacionados con el evento.

La identidad visual debe construirse a partir de estos recursos.

Consultar DESIGN_RULES.md antes de diseñar.

Principio de diseño

El sitio debe sentirse como una experiencia real de evento/lectura de una institución, no como una landing genérica de SaaS.

Evitar patrones visuales asociados a interfaces generadas automáticamente.

Consultar siempre:

DESIGN_RULES.md
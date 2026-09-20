COPILOT_CONTEXT.md

INSTRUCCIÓN PRINCIPAL PARA COPILOT

Este archivo es el contexto resumido del proyecto.

Antes de trabajar en cualquier brief:

Leer este archivo.

Leer DESIGN_RULES.md si la tarea involucra UI/UX.

Leer únicamente los archivos directamente relacionados con la tarea.

NO recorrer ni analizar todo el repositorio salvo que el brief lo requiera explícitamente.

NO modificar arquitectura, dependencias o archivos no relacionados sin justificación.

Mantener los cambios pequeños y enfocados.

El objetivo es evitar consumir contexto/tokens leyendo archivos innecesarios.

PROYECTO

Iglesia Tucumán Centro

Este es el repositorio principal del sitio web de la iglesia.

El sitio crecerá con futuras páginas y actividades.

Primera experiencia:

Concurso Cuenta Regresiva

Libro:

Cuenta Regresiva — El amanecer de un nuevo tiempo
Autor: Alejandro Bullón.

OBJETIVO ACTUAL

Crear una landing corta enfocada principalmente en promocionar el concurso.

La landing debe conseguir inscripciones.

Debe comunicar:

concurso;

libro como contexto;

premios;

cupos limitados;

cómo participar;

inscripción obligatoria.

No crear una landing extensa.

REGLA CRÍTICA

Solo las personas previamente inscriptas estarán habilitadas oficialmente para participar y recibir premios.

Si usamos nuestro propio juego:

participante → backend → validar inscripción → permitir acceso

Si usamos Kahoot:

Kahoot será externo, pero nuestro backend seguirá siendo la fuente oficial de inscriptos y habilitación para premios.

DISEÑO

Leer DESIGN_RULES.md.

Principios:

no estética genérica de IA;

no exceso de cards;

no gradientes decorativos;

no glassmorphism;

no blobs;

no sombras exageradas;

no iconos decorativos dentro de círculos;

no animaciones sin propósito;

no llenar espacios innecesariamente;

usar los recursos oficiales;

priorizar composición, tipografía, fotografía y espacio.

RECURSOS OFICIALES

Existen imágenes oficiales de:

portada;

familia;

fondos;

composiciones del evento.

No reemplazarlas innecesariamente por imágenes genéricas.

TECNOLOGÍAS PREVISTAS

Frontend:

Next.js

TypeScript

Tailwind CSS

Backend:

NestJS

TypeScript

PostgreSQL

TypeORM

Tiempo real futuro:

WebSockets / Socket.IO

Hosting previsto:

Vercel para frontend por restricción de presupuesto.

Backend se definirá posteriormente.

No instalar librerías nuevas sin necesidad.

FUTURO PANEL ADMINISTRATIVO

Debe permitir posteriormente:

cantidad de inscriptos;

lista de participantes;

búsqueda;

cupos;

gestión de preguntas;

tiempo individual por pregunta;

configuración del concurso.

FUTURO MOTOR

Cada pregunta tendrá su propio límite de tiempo.

El sistema almacenará:

respuesta;

corrección;

tiempo de respuesta;

puntuación;

edad.

La fórmula exacta de puntuación todavía no está definida.

No inventar una fórmula definitiva.

REGLAS DE TRABAJO

Antes de implementar:

Identificar archivos afectados.

Explicar brevemente qué se va a modificar si el cambio es significativo.

Mantener arquitectura existente.

Reutilizar componentes existentes cuando corresponda.

No crear abstracciones innecesarias.

No agregar dependencias sin necesidad.

No cambiar estilos globales para solucionar un problema local.

No modificar archivos no relacionados.

No generar código para funcionalidades que todavía no fueron solicitadas.

Después de implementar, indicar los archivos modificados y qué se hizo.

CONTEXTO MÍNIMO

Para una tarea de UI:

leer este archivo;

leer DESIGN_RULES.md;

revisar solo los componentes/páginas afectados.

Para una tarea de backend:

leer este archivo;

revisar solamente el módulo/entidad/servicio relacionado;

no recorrer el frontend.

Para una tarea del motor:

leer este archivo;

revisar únicamente los módulos relacionados con el juego y WebSockets.

Para una tarea del panel:

leer este archivo;

revisar solamente los módulos administrativos y componentes afectados.

NO leer todo el proyecto por defecto.
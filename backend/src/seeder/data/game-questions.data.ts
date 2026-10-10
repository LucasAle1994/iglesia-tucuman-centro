
import { QuestionOption } from '../../game/entities/enums/question-option.enum';

export interface GameQuestionSeedData {
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: QuestionOption;
  order: number;
}

export const gameQuestionsSeed: GameQuestionSeedData[] = [
  // CAPÍTULO 1 — UNA MANCHA EN EL UNIVERSO
  {
    question:
      '¿Qué hecho ocurrido en 1995 utiliza el autor al comienzo del libro para introducir el problema del mal?',
    optionA: 'Un atentado ocurrido en Nueva York',
    optionB: 'El asesinato de una familia durante una celebración',
    optionC:
      'El ataque de Sarah Edmondson contra una cajera en una gasolinera de Luisiana',
    optionD: 'La desaparición de un grupo de jóvenes',
    correctOption: QuestionOption.C,
    order: 1,
  },
  {
    question:
      '¿Qué pregunta plantea el autor a partir del caso de Sarah Edmondson?',
    optionA: '¿Por qué algunas personas tienen más oportunidades que otras?',
    optionB: '¿Por qué las películas pueden influir en los jóvenes?',
    optionC: '¿Por qué existen las enfermedades mentales?',
    optionD:
      '¿Quién fue realmente culpable: las drogas, la película, los jóvenes o el diablo?',
    correctOption: QuestionOption.D,
    order: 2,
  },

  // CAPÍTULO 2 — LA HORA DEL JUICIO
  {
    question:
      '¿Qué caso judicial utiliza el autor para introducir el tema del juicio universal?',
    optionA: 'El juicio de un líder religioso acusado de corrupción',
    optionB: 'Un juicio ocurrido en Jerusalén durante la época de Jesús',
    optionC:
      'El juicio de O. J. Simpson por el asesinato de su esposa y un amigo de ella',
    optionD: 'El juicio de un presidente de Estados Unidos',
    correctOption: QuestionOption.C,
    order: 3,
  },
  {
    question:
      'Según la explicación del libro, ¿qué diferencia existe entre el juicio y las plagas finales?',
    optionA: 'El juicio ocurre en la Tierra y las plagas en el cielo.',
    optionB:
      'El juicio solamente afecta a los muertos y las plagas a los vivos.',
    optionC:
      'El juicio es el proceso en el que se analiza el caso; las plagas forman parte de la sentencia o consecuencia del juicio.',
    optionD:
      'Las plagas ocurren antes del juicio para determinar quién será juzgado.',
    correctOption: QuestionOption.C,
    order: 4,
  },

  // CAPÍTULO 3 — LOS CUATRO JINETES
  {
    question:
      'Antes de explicar a los cuatro jinetes, ¿qué escena de Apocalipsis presenta Juan?',
    optionA: 'La destrucción de Jerusalén',
    optionB: 'La caída de Babilonia',
    optionC:
      'Un libro sellado con siete sellos que nadie parecía digno de abrir',
    optionD: 'La aparición de las siete plagas',
    correctOption: QuestionOption.C,
    order: 5,
  },
  {
    question:
      '¿Qué significa, según el autor, que el caballo negro no pudiera dañar el vino ni el aceite?',
    optionA: 'Que durante ese período hubo abundancia de alimentos.',
    optionB: 'Que la iglesia mantuvo intacto su poder político.',
    optionC:
      'Que, aunque el pueblo sufría hambre espiritual, todavía existía la acción del Espíritu Santo y un remanente fiel.',
    optionD:
      'Que el cristianismo se convirtió en la religión oficial del Imperio Romano.',
    correctOption: QuestionOption.C,
    order: 6,
  },

  // CAPÍTULO 4 — ¿POR QUÉ SUFRIMOS?
  {
    question:
      '¿Qué tragedia ocurre al comienzo del capítulo 4 durante una reunión familiar de Nochebuena?',
    optionA: 'Un incendio destruye la casa familiar.',
    optionB: 'Un niño desaparece durante la celebración.',
    optionC:
      'Felipe recibe accidentalmente un disparo mientras jugaba con su primo Luis.',
    optionD: 'El padre de la familia muere de una enfermedad repentina.',
    correctOption: QuestionOption.C,
    order: 7,
  },
  {
    question:
      '¿Con qué compara el autor a las personas que atraviesan el sufrimiento confiando en Dios?',
    optionA: 'Con semillas que esperan la primavera.',
    optionB: 'Con árboles que sobreviven a una tormenta.',
    optionC: 'Con oro que pasa por el fuego y sale purificado.',
    optionD: 'Con piedras que son transformadas por el agua.',
    correctOption: QuestionOption.C,
    order: 8,
  },

  // CAPÍTULO 5 — LA MUJER PERSEGUIDA
  {
    question:
      '¿Qué situación impactante relata el autor al comienzo del capítulo 5?',
    optionA: 'Un incendio provocado durante una reunión religiosa.',
    optionB:
      'Una mujer poseída que intenta atacar al autor durante una campaña evangelística.',
    optionC: 'Un grupo de cristianos perseguidos por un ejército.',
    optionD:
      'Un joven que abandona su religión después de una persecución.',
    correctOption: QuestionOption.B,
    order: 9,
  },
  {
    question:
      'Según el capítulo 5, ¿qué dos características identifican al remanente fiel de Dios?',
    optionA: 'Riqueza y conocimiento bíblico.',
    optionB: 'Poder político y autoridad religiosa.',
    optionC:
      'Guardar los mandamientos de Dios y tener el testimonio o la fe de Jesús.',
    optionD:
      'Pertenecer a una determinada nación y guardar las tradiciones.',
    correctOption: QuestionOption.C,
    order: 10,
  },

  // CAPÍTULO 6 — BESTIAS INSACIABLES
  {
    question:
      '¿Qué característica utiliza el autor para destacar la contradicción representada por la segunda bestia?',
    optionA: 'Parece débil, pero posee una gran fuerza física.',
    optionB: 'Parece antigua, pero representa el futuro.',
    optionC: 'Tiene apariencia de cordero, pero habla como dragón.',
    optionD: 'Tiene apariencia de dragón, pero actúa como cordero.',
    correctOption: QuestionOption.C,
    order: 11,
  },
  {
    question:
      '¿Qué pide el autor al lector antes de identificar a la segunda bestia?',
    optionA:
      'Que acepte la interpretación tradicional sin cuestionarla.',
    optionB: 'Que consulte únicamente a líderes religiosos.',
    optionC:
      'Que deje de lado los prejuicios, analice las Escrituras y utilice también el razonamiento.',
    optionD:
      'Que memorice las profecías antes de continuar leyendo.',
    correctOption: QuestionOption.C,
    order: 12,
  },

  // CAPÍTULO 7 — EL SELLO Y LA MARCA
  {
    question:
      '¿Qué comparación utiliza el autor para explicar la diferencia entre el sello de Dios y la marca de la bestia?',
    optionA: 'La diferencia entre el día y la noche.',
    optionB: 'La diferencia entre el oro y la plata.',
    optionC:
      'El sello de Dios es presentado como el original y la marca de la bestia como una falsificación.',
    optionD: 'El sello representa el pasado y la marca representa el futuro.',
    correctOption: QuestionOption.C,
    order: 13,
  },
  {
    question:
      '¿Qué pregunta fundamental plantea el autor al hablar del sello y la marca?',
    optionA: '¿Cuándo comenzaron las persecuciones religiosas?',
    optionB: '¿Quién escribió el libro de Apocalipsis?',
    optionC: '¿Cuándo aparecerán las siete plagas?',
    optionD: '¿Quién tiene la última palabra y a quién se debe obedecer?',
    correctOption: QuestionOption.D,
    order: 14,
  },

  // CAPÍTULO 8 — LAS SIETE PLAGAS
  {
    question:
      '¿Qué comparación con la historia de Israel utiliza el autor para explicar la protección durante las plagas?',
    optionA: 'La protección de Daniel en el foso de los leones.',
    optionB: 'La protección de Noé durante el diluvio.',
    optionC:
      'La sangre del cordero colocada en las puertas durante la Pascua.',
    optionD: 'La serpiente de bronce levantada por Moisés.',
    correctOption: QuestionOption.C,
    order: 15,
  },
  {
    question:
      'Según el razonamiento desarrollado en el capítulo 8, ¿qué afirma el autor sobre las personas que solamente conocen la doctrina pero no tienen una experiencia personal con Cristo?',
    optionA: 'Que el conocimiento doctrinal garantiza su salvación.',
    optionB:
      'Que solamente necesitan participar regularmente de los rituales.',
    optionC:
      'Que conocer la doctrina y creer no es suficiente; es necesaria una experiencia personal de arrepentimiento, contrición y perdón.',
    optionD:
      'Que deben abandonar toda forma de religión organizada.',
    correctOption: QuestionOption.C,
    order: 16,
  },

  // CAPÍTULO 9 — LA BATALLA DE ARMAGEDÓN
  {
    question:
      '¿Qué historia utiliza el autor para mostrar que la batalla espiritual también puede manifestarse en la vida personal?',
    optionA: 'La historia de un soldado que vuelve de una guerra.',
    optionB: 'La historia de una familia que pierde su casa.',
    optionC: 'La historia de un joven atrapado en una lucha contra la adicción.',
    optionD: 'La historia de un pastor perseguido por sus creencias.',
    correctOption: QuestionOption.C,
    order: 17,
  },
  {
    question:
      '¿Por qué el autor sostiene que Armagedón no debe entenderse simplemente como una guerra literal entre países?',
    optionA: 'Porque Armagedón nunca aparece mencionado en Apocalipsis.',
    optionB: 'Porque solamente ocurrirá después del milenio.',
    optionC:
      'Porque lo relaciona con el gran conflicto que comenzó en el cielo y lo interpreta como una guerra espiritual con consecuencias eternas.',
    optionD:
      'Porque la Biblia afirma que todas las guerras serán eliminadas antes del Armagedón.',
    correctOption: QuestionOption.C,
    order: 18,
  },

  // CAPÍTULO 10 — SUBLIME ESPERANZA
  {
    question:
      '¿Cómo comienza el escenario imaginario que presenta el autor al inicio del capítulo 10?',
    optionA: 'Con una celebración en el cielo.',
    optionB: 'Con un mundo completamente pacífico.',
    optionC:
      'Con la hora más oscura de la humanidad, marcada por violencia, criminalidad y persecución religiosa.',
    optionD: 'Con una gran celebración mundial por la paz.',
    correctOption: QuestionOption.C,
    order: 19,
  },
  {
    question:
      '¿Qué contraste plantea el autor entre la primera y la segunda venida de Jesús?',
    optionA:
      'En la primera vino como rey y en la segunda como hombre común.',
    optionB:
      'En la primera caminó por Jerusalén como una persona común; en la segunda regresará como Rey de reyes y Señor de señores.',
    optionC: 'En ambas venidas Jesús aparecerá de la misma manera.',
    optionD:
      'En la primera venida Jesús fue visible para todo el mundo y en la segunda será invisible.',
    correctOption: QuestionOption.B,
    order: 20,
  },

  // CAPÍTULO 11 — EL MILENIO Y LA VIDA ETERNA
  {
    question:
      '¿Cómo explica el autor que Satanás estará "encadenado" durante el milenio?',
    optionA: 'Será encerrado físicamente en una prisión celestial.',
    optionB: 'Será llevado a otro planeta.',
    optionC:
      'Estará limitado por las circunstancias porque no habrá nadie en la Tierra a quien pueda tentar.',
    optionD: 'Perderá completamente su existencia durante mil años.',
    correctOption: QuestionOption.C,
    order: 21,
  },
  {
    question:
      '¿Qué acontecimiento marca el final del milenio según el relato presentado?',
    optionA: 'La destrucción del cielo.',
    optionB: 'El regreso de Jesús a Belén.',
    optionC:
      'La resurrección de los impíos, el intento de atacar la Nueva Jerusalén y la destrucción definitiva del mal.',
    optionD: 'La desaparición de todos los seres humanos.',
    correctOption: QuestionOption.C,
    order: 22,
  },

  // CAPÍTULO 12 — EL LLAMADO FINAL
  {
    question:
      '¿Qué tres grupos de personas identifica el autor antes de explicar la decisión final?',
    optionA: 'Los ricos, los pobres y los gobernantes.',
    optionB: 'Los creyentes, los ateos y los agnósticos.',
    optionC:
      'Los seguidores del Cordero, los seguidores del enemigo del Cordero y los indecisos.',
    optionD: 'Los vivos, los muertos y los resucitados.',
    correctOption: QuestionOption.C,
    order: 23,
  },
  {
    question:
      '¿Qué sucede con el grupo de los indecisos al llegar el final de los tiempos, según el libro?',
    optionA:
      'Se convierten automáticamente en seguidores del Cordero.',
    optionB: 'Permanecen indefinidamente entre ambos grupos.',
    optionC: 'Son llevados al cielo para decidir después.',
    optionD:
      'Desaparece ese tercer grupo y finalmente solo quedan dos grupos.',
    correctOption: QuestionOption.D,
    order: 24,
  },
  
  // CAPÍTULO 1 — UNA MANCHA EN EL UNIVERSO
  {
    question:
      'Según el ejemplo de Adán y Eva, ¿cuál era el verdadero problema detrás de comer el fruto prohibido?',
    optionA: 'El fruto tenía propiedades peligrosas.',
    optionB: 'Adán y Eva no conocían las consecuencias de sus actos.',
    optionC:
      'Estaba en juego la confianza en Dios, la adoración y la obediencia a su palabra.',
    optionD: 'El jardín ya no tenía alimentos suficientes.',
    correctOption: QuestionOption.C,
    order: 25,
  },

  // CAPÍTULO 2 — LA HORA DEL JUICIO
  {
    question:
      '¿Con qué celebración del antiguo pueblo de Israel relaciona el autor la escena del juicio celestial?',
    optionA: 'La fiesta de los Tabernáculos.',
    optionB: 'La celebración de la Pascua.',
    optionC: 'La fiesta de Pentecostés.',
    optionD: 'El Día de la Expiación.',
    correctOption: QuestionOption.D,
    order: 26,
  },

  // CAPÍTULO 3 — LOS CUATRO JINETES
  {
    question:
      'En la interpretación del autor, ¿qué representa el caballo blanco del primer sello?',
    optionA: 'La expansión del Imperio Romano.',
    optionB:
      'La pureza y el triunfo del evangelio en la primera etapa de la historia cristiana.',
    optionC: 'La destrucción final de los enemigos de Dios.',
    optionD: 'El comienzo de las siete plagas.',
    correctOption: QuestionOption.B,
    order: 27,
  },

  // CAPÍTULO 4 — ¿POR QUÉ SUFRIMOS?
  {
    question:
      '¿Qué representan los mártires que aparecen al abrirse el quinto sello?',
    optionA: 'Personas que buscaban obtener poder político.',
    optionB: 'Personas que rechazaban toda forma de justicia.',
    optionC:
      'Personas que habían muerto por la Palabra de Dios y su testimonio, y que anhelaban el fin del pecado.',
    optionD: 'Personas que nunca habían conocido el mensaje de Jesús.',
    correctOption: QuestionOption.C,
    order: 28,
  },

  // CAPÍTULO 5 — LA MUJER PERSEGUIDA
  {
    question:
      'Según el capítulo, ¿qué período histórico de persecución religiosa se extendió desde 538 hasta 1798?',
    optionA:
      'Un período de persecución contra los primeros cristianos en Jerusalén.',
    optionB:
      'El período de 1.260 años de persecución religiosa descrito por el autor.',
    optionC:
      'El período de cautiverio del pueblo de Israel en Egipto.',
    optionD: 'Los mil años en que Satanás estará encadenado.',
    correctOption: QuestionOption.B,
    order: 29,
  },

  // CAPÍTULO 6 — BESTIAS INSACIABLES
  {
    question:
      '¿Qué consecuencia económica atribuye el libro a la imposición de la marca de la bestia?',
    optionA: 'Todos deberán entregar sus propiedades a la iglesia.',
    optionB: 'Se prohibirá utilizar monedas y billetes.',
    optionC: 'Los comerciantes tendrán que abandonar sus países.',
    optionD:
      'No se podrá comprar ni vender sin tener la marca, el nombre o el número de la bestia.',
    correctOption: QuestionOption.D,
    order: 30,
  },
];


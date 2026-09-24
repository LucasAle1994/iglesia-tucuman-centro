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
  {
    question: 'Según el capítulo 1, ¿qué deseaba Lucifer?',
    optionA: 'Ser el ángel encargado de proteger a la humanidad',
    optionB: 'Ser adorado y ser semejante al Altísimo',
    optionC: 'Destruir solamente el planeta Tierra',
    optionD: 'Convertirse en el mensajero principal de Dios',
    correctOption: QuestionOption.B,
    order: 1,
  },
  {
    question:
      '¿Por qué, según el libro, Dios no destruyó inmediatamente a Lucifer cuando se rebeló?',
    optionA: 'Porque Lucifer todavía tenía poder sobre el Cielo',
    optionB: 'Porque Dios quería darle un nuevo planeta',
    optionC: 'Porque esperaba que Lucifer se arrepintiera',
    optionD:
      'Para que el universo pudiera comprender plenamente que Lucifer estaba equivocado y que el gobierno de Dios era justo',
    correctOption: QuestionOption.D,
    order: 2,
  },
  {
    question:
      '¿En qué año, según la interpretación profética presentada en el libro, comenzó el juicio celestial?',
    optionA: '538',
    optionB: '1798',
    optionC: '1844',
    optionD: '1914',
    correctOption: QuestionOption.C,
    order: 3,
  },
  {
    question:
      '¿Qué acontecimiento del antiguo Israel utiliza el libro como representación del juicio celestial?',
    optionA: 'La Pascua',
    optionB: 'La Fiesta de los Tabernáculos',
    optionC: 'El Pentecostés',
    optionD: 'El Día de la Expiación (Yom Kipur)',
    correctOption: QuestionOption.D,
    order: 4,
  },
  {
    question:
      '¿Qué representa el caballo blanco según la interpretación presentada en el capítulo 3?',
    optionA: 'La destrucción de Jerusalén',
    optionB:
      'La pureza y el poder triunfante del evangelio en la iglesia primitiva',
    optionC: 'La persecución de la Edad Media',
    optionD: 'El juicio final',
    correctOption: QuestionOption.B,
    order: 5,
  },
  {
    question: '¿Qué representa el caballo amarillo?',
    optionA: 'El comienzo de la iglesia cristiana',
    optionB: 'La expansión del evangelio',
    optionC: 'El período de mayor degradación de la iglesia',
    optionD: 'El regreso de Jesús',
    correctOption: QuestionOption.C,
    order: 6,
  },
  {
    question:
      'Según el capítulo 4, ¿quién es presentado como el originador del sufrimiento y el mal?',
    optionA: 'Dios',
    optionB: 'La humanidad únicamente',
    optionC: 'Los ángeles',
    optionD: 'El enemigo de Dios, Satanás',
    correctOption: QuestionOption.D,
    order: 7,
  },
  {
    question:
      '¿Con qué compara el autor al sufrimiento que atraviesan quienes confían en Dios?',
    optionA: 'Con agua que apaga el fuego',
    optionB: 'Con el oro que entra al fuego y sale purificado',
    optionC: 'Con una semilla que permanece enterrada',
    optionD: 'Con una piedra que se convierte en polvo',
    correctOption: QuestionOption.B,
    order: 8,
  },
  {
    question:
      '¿Qué simboliza la mujer pura vestida del sol en Apocalipsis 12, según el libro?',
    optionA: 'A Eva',
    optionB: 'A María únicamente',
    optionC: 'A la iglesia de Dios',
    optionD: 'A una nación determinada',
    correctOption: QuestionOption.C,
    order: 9,
  },
  {
    question:
      '¿Cuánto tiempo duró, según la interpretación profética del capítulo, el período de persecución de la iglesia?',
    optionA: '490 años',
    optionB: '1.000 años',
    optionC: '1.260 años',
    optionD: '2.300 años',
    correctOption: QuestionOption.C,
    order: 10,
  },
  {
    question: '¿De dónde surge la primera bestia descrita en Apocalipsis 13?',
    optionA: 'Del cielo',
    optionB: 'Del desierto',
    optionC: 'De la tierra',
    optionD: 'Del mar',
    correctOption: QuestionOption.D,
    order: 11,
  },
  {
    question: '¿Cuál es el número de la bestia mencionado en Apocalipsis 13?',
    optionA: '144',
    optionB: '616',
    optionC: '666',
    optionD: '1.260',
    correctOption: QuestionOption.C,
    order: 12,
  },
  {
    question:
      '¿Qué día presenta el libro como señal o sello de la autoridad divina?',
    optionA: 'Domingo',
    optionB: 'Lunes',
    optionC: 'Viernes',
    optionD: 'Sábado',
    correctOption: QuestionOption.D,
    order: 13,
  },
  {
    question:
      'Según la interpretación presentada en el capítulo 7, ¿qué representa la marca de la bestia en contraste con el sello de Dios?',
    optionA: 'La pertenencia a una nación',
    optionB: 'Una señal relacionada únicamente con la economía',
    optionC: 'Una falsificación de la autoridad de Dios',
    optionD: 'El bautismo cristiano',
    correctOption: QuestionOption.C,
    order: 14,
  },
  {
    question:
      '¿Qué ocurre durante la primera de las siete últimas plagas descritas en el libro?',
    optionA: 'El mar se convierte en sangre',
    optionB: 'El sol deja de brillar',
    optionC:
      'Aparece una úlcera maligna y pestilente sobre quienes tienen la marca de la bestia y adoran su imagen',
    optionD: 'Cae una granizada sobre toda la Tierra',
    correctOption: QuestionOption.C,
    order: 15,
  },
  {
    question: '¿Qué ocurre durante la séptima plaga?',
    optionA: 'El mar se seca completamente',
    optionB: 'Hay un gran terremoto y cae una enorme granizada',
    optionC: 'El sol se oscurece durante siete días',
    optionD: 'Los ríos se convierten en aceite',
    correctOption: QuestionOption.B,
    order: 16,
  },
  {
    question: 'Según el libro, ¿qué naturaleza tendrá la batalla de Armagedón?',
    optionA: 'Una guerra política entre Oriente y Occidente',
    optionB: 'Una guerra exclusivamente económica',
    optionC: 'Una batalla literal con armas modernas',
    optionD: 'Una guerra espiritual entre el bien y el mal',
    correctOption: QuestionOption.D,
    order: 17,
  },
  {
    question:
      '¿Qué utilizan los tres espíritus inmundos semejantes a ranas para reunir a los reyes del mundo?',
    optionA: 'Una alianza militar',
    optionB: 'Un mensaje de paz',
    optionC: 'Señales y prodigios',
    optionD: 'Una orden escrita de los gobiernos',
    correctOption: QuestionOption.C,
    order: 18,
  },
  {
    question: '¿Qué ocurrió el 13 de noviembre de 1833 según el capítulo?',
    optionA: 'Ocurrió un gran terremoto en Europa',
    optionB: 'Comenzó el juicio celestial',
    optionC:
      'Se produjo una extraordinaria lluvia de estrellas en la costa este de Estados Unidos',
    optionD: 'Fue destruida Jerusalén',
    correctOption: QuestionOption.C,
    order: 19,
  },
  {
    question: '¿Cómo describe el libro la segunda venida de Jesús?',
    optionA: 'Como un acontecimiento secreto que pocos podrán ver',
    optionB: 'Como una aparición espiritual solamente',
    optionC: 'Como un acontecimiento que ocurrirá únicamente en Jerusalén',
    optionD: 'Como un acontecimiento visible y global que todo ojo verá',
    correctOption: QuestionOption.D,
    order: 20,
  },
  {
    question:
      '¿Cuánto tiempo permanecerán Jesús y los redimidos en el Cielo durante el milenio?',
    optionA: '100 años',
    optionB: '500 años',
    optionC: '1.000 años',
    optionD: '2.300 años',
    correctOption: QuestionOption.C,
    order: 21,
  },
  {
    question:
      '¿Por qué, según el libro, Satanás queda "encadenado" durante el milenio?',
    optionA: 'Porque es encerrado literalmente en una prisión celestial',
    optionB: 'Porque pierde todos sus poderes sobrenaturales',
    optionC: 'Porque es destruido al comienzo del milenio',
    optionD: 'Porque la Tierra queda desolada y no tiene a quién tentar',
    correctOption: QuestionOption.D,
    order: 22,
  },
  {
    question:
      '¿Qué respondió Jesús cuando Tomás preguntó cuál era el camino?',
    optionA: '"Yo soy la puerta y el pastor"',
    optionB: '"Yo soy la luz del mundo"',
    optionC: '"Yo soy el camino, la verdad y la vida"',
    optionD: '"Yo soy la resurrección y la vida"',
    correctOption: QuestionOption.C,
    order: 23,
  },
  {
    question:
      'Según el capítulo 12, ¿cuántos grupos de personas quedarán finalmente al final de los tiempos?',
    optionA: 'Uno',
    optionB: 'Dos',
    optionC: 'Tres',
    optionD: 'Cuatro',
    correctOption: QuestionOption.B,
    order: 24,
  },
];
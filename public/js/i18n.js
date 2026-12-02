const STORAGE_KEY = 'boomlet:lang';

export const LANGS = [
  { id: 'en', label: 'EN', name: 'English' },
  { id: 'es', label: 'ES', name: 'Español' }
];

const DICT = {
  es: {
    'nav.games': 'Juegos',
    'nav.yourGames': 'Tus juegos',
    'nav.how': 'Cómo funciona',
    'nav.join': 'Unirse',
    'nav.create': 'Crear',
    'nav.home': 'Inicio',
    'hero.kicker': 'Trivia en vivo con mecha corta',
    'hero.title': 'Agarra la <span class="grad-text">dinamita.</span><br>Roba el show.',
    'hero.lede': 'Crea un quiz salvaje, comparte el PIN y mira a tus amigos pelear. Responde rápido, elige un personaje caótico y toca la dinamita por un <strong>+200 de boom</strong>.',
    'hero.pinLabel': 'PIN DEL JUEGO',
    'hero.join': 'Unirse al juego',
    'hero.hint': 'Pide al host el código de 6 dígitos. Sin descargas, sin registros.',
    'hero.createOwn': 'Crea el tuyo',
    'hero.demo': 'Probar demo',
    'hero.proof': 'juegos explotados esta semana',
    'featured.eyebrow': 'Listo para jugar',
    'featured.title': 'Juegos destacados',
    'featured.desc': 'Packs frescos del laboratorio Boomlet. Elige uno, comparte el PIN y mira el caos.',
    'featured.makeOwn': 'Haz el tuyo',
    'yourGames.eyebrow': 'Tu laboratorio',
    'yourGames.title': 'Tus juegos',
    'yourGames.desc': 'Preguntas, respuestas, tiempos, tus reglas. Guardado aquí en tu navegador.',
    'yourGames.new': 'Nuevo juego',
    'how.eyebrow': 'Fácil como un pastel',
    'how.title': 'Tres pasos para el caos total',
    'how.1.title': 'Comparte el PIN',
    'how.1.desc': 'Tus amigos abren Boomlet en cualquier móvil o portátil y escriben el código de 6 dígitos. Eso es todo.',
    'how.2.title': 'Elige un personaje',
    'how.2.desc': '28 pequeños personajes caóticos para elegir. Escoge tu favorito o deja que el destino decida.',
    'how.3.title': 'Agarra la dinamita',
    'how.3.desc': 'Responde rápido por puntos. A mitad de ronda, toca la dinamita por +200 y presume al instante.',
    'how.footer': '<strong>8 packs oficiales. 28 personajes. Revancha infinita.</strong> Tu juego podría ser el siguiente.',
    'how.build': 'Crea tu juego',
    'cta.eyebrow': 'Última llamada',
    'cta.title': '¿Listo para volar el chat del grupo?',
    'cta.desc': 'Crea un juego en minutos. Perfecto para clases, noches de juego y discusiones familiares.',
    'cta.create': 'Crear un juego',
    'cta.demo': 'Ver demo',
    'footer.tag': 'Trivia con mecha corta.',
    'footer.legal': 'Boomlet es un juego indie. No afiliado con Kahoot! o Blooket. Hecho con mucha dinamita.',
    'create.studio': 'Estudio de juego',
    'create.eyebrow': 'El estudio de juego',
    'create.title.1': 'Construye algo ',
    'create.title.2': 'explosivo.',
    'create.desc': 'Ponle portada, escribe las preguntas y ajusta la mecha. Tu juego se guarda en este navegador.',
    'create.saveHost': 'Guardar y hostear',
    'create.step1': 'Paso 1',
    'create.details': 'Detalles del juego',
    'create.vibe': 'El vibe',
    'create.coverIcon': 'Icono de portada',
    'create.gameTitle': 'Título del juego',
    'create.required': 'requerido',
    'create.optional': 'opcional',
    'create.shortDesc': 'Descripción corta',
    'create.coverTheme': 'Tema de portada',
    'create.step2': 'Paso 2',
    'create.questions': 'Preguntas',
    'create.questionsDesc': 'Cuatro respuestas se ven mejor, pero dos también sirven. Marca la correcta con el botón de forma.',
    'create.addQuestion': '+ Añadir pregunta',
    'create.addAnother': '+ Añadir otra pregunta',
    'create.preview': 'Vista previa',
    'create.unsaved': 'Sin guardar',
    'create.tips': 'Consejos para hostear',
    'create.tip1': 'Pon la pantalla del host en una TV o pantalla compartida.',
    'create.tip2': 'Los demás se unen con el PIN desde su móvil.',
    'create.tip3': 'El primero en tocar la dinamita gana +200.',
    'create.hostThis': 'Hostear este juego',
    'create.noAccount': 'Sin cuenta. Los juegos viven en este navegador.',
    'create.save': 'Guardar juego',
    'create.exit': 'Salir',
    'host.pick': 'Elige algo para explotar.',
    'host.pickDesc': 'Elige un pack oficial o una de tus creaciones. Crearemos el PIN y abriremos la sala.',
    'host.official': 'Packs oficiales',
    'host.yourGames': 'Tus juegos',
    'host.newGame': 'Nuevo juego',
    'host.backHome': 'Volver al inicio',
    'play.join.title': '¿Tienes un PIN de juego?',
    'play.join.desc': 'Pídelo al host o léelo en la pantalla grande.',
    'play.enter': 'Entrar',
    'play.orHost': 'o crea el tuyo',
    'play.hostInstead': 'Hostear un juego',
    'play.pickChar': 'Elige tu personaje',
    'play.pickDesc': 'Así te verá la sala. Elige sabiamente.',
    'play.nickname': 'Apodo',
    'play.character': 'Personaje',
    'play.surprise': 'Sorpréndeme',
    'play.letsGo': '¡Vamos!',
    'play.youIn': '¡Estás dentro!',
    'play.inLobby': 'En la sala',
    'play.waitingHost': 'Esperando a que el host inicie…',
    'play.tip': 'El primero en tocar la dinamita gana <strong>+200</strong> puntos.',
    'lang.label': 'Idioma',

    // common
    'common.loading': 'Cargando…',
    'common.copyLink': 'Copiar enlace',
    'common.copied': '¡Enlace copiado!',
    'common.copyFail': 'No se pudo copiar el enlace.',
    'common.close': 'Cerrar',
    'common.backHome': 'Volver al inicio',
    'common.players': 'jugadores',
    'common.player': 'jugador',
    'common.questions': 'preguntas',
    'common.question': 'pregunta',
    'common.you': 'tú',
    'common.bot': 'Bot',

    // home
    'home.pinError': 'Escribe el PIN de 6 dígitos de la pantalla del host.',
    'home.libError': 'No se pudo cargar la biblioteca de juegos. Mostrando la lista local.',
    'home.empty.title': 'Tus juegos viven aquí',
    'home.empty.desc': 'Crea un quiz sobre cualquier cosa — chistes internos, biología, tu perro. Boomlet lo recuerda en este navegador.',
    'home.empty.cta': 'Crea tu primer juego',
    'home.buildNew': 'Crear un juego nuevo',
    'home.buildNewDesc': 'Tus preguntas, tus reglas, tu caos.',
    'home.neverHosted': 'Nunca hosteado',
    'home.hostedTimes': 'Hosteado {n} veces',
    'home.hostedOnce': 'Hosteado 1 vez',
    'home.host': 'Hostear',
    'home.deleteTitle': '¿Eliminar este juego?',
    'home.deleteMsg': '"{title}" desaparecerá de este navegador. Esto no se puede deshacer.',
    'home.keep': 'Conservar',
    'home.delete': 'Eliminar juego',
    'home.deleted': 'Juego eliminado. ¡Nuevo comienzo!',

    // host
    'host.lobbyLive': 'Sala en vivo',
    'host.demoMode': 'Modo demo',
    'host.lobbyLocked': 'Sala bloqueada',
    'host.nowHosting': 'Hosteando ahora',
    'host.start': 'Iniciar',
    'host.addBots': 'Añadir bots',
    'host.lock': 'Bloquear sala',
    'host.unlock': 'Desbloquear sala',
    'host.copyJoin': 'Copiar enlace',
    'host.playersIn': '{n} jugadores dentro. Añade más amigos o pulsa Iniciar!',
    'host.playerIn': '1 jugador dentro. Añade más amigos o pulsa Iniciar!',
    'host.waitingPlayers': 'Jugadores: abre el enlace de arriba, escribe el PIN y elige un personaje.',
    'host.lockedMsg': 'Sala bloqueada. Los nuevos jugadores no podrán entrar hasta que la desbloquees.',
    'host.quiet': 'Está muy tranquilo… demasiado.',
    'host.sharePin': 'Comparte el PIN con tu grupo, o añade bots para calentar el ambiente.',
    'host.add3Bots': 'Añadir 3 bots',
    'host.tipTv': 'Consejo: pon esta pantalla en una TV. Los jugadores responden en sus móviles.',
    'host.starting': 'Dedos en los botones…',
    'host.questionOf': 'Pregunta {a} de {b}',
    'host.answered': '{a} de {b} respondieron',
    'host.nextIn': 'Siguiente en',
    'host.nextQuestion': 'Siguiente pregunta',
    'host.correctAnswer': 'Respuesta correcta',
    'host.leaderboard': 'Clasificación',
    'host.top5': 'Top 5',
    'host.scoresUpdate': 'Los puntajes se actualizan después de cada pregunta.',
    'host.thatsAWrap': '¡Eso es todo!',
    'host.whatABoom': 'Qué boom.',
    'host.finalKickerOne': '1 jugador. Un campeón.',
    'host.finalKickerMany': '{n} jugadores. Un campeón.',
    'host.finalSummary': '{p} jugadores sobrevivieron {q} preguntas · una dinamita · cero piedad',
    'host.playAgain': 'Jugar otra vez',
    'host.finalStandings': 'Clasificación final',
    'host.dynamiteChamp': 'Campeón de dinamita',
    'host.noChamp': 'Nadie. Aún.',
    'host.noChampSub': 'Ni una sola dinamita fue agarrada. Valiente.',
    'host.grabbed': '{n} dinamitas agarradas',
    'host.grabbedOne': '1 dinamita agarrada',
    'host.leaveTitle': '¿Salir de este juego?',
    'host.leaveLobbyMsg': 'Esto cierra la sala y desconecta a todos los que esperan.',
    'host.leaveGameMsg': 'El juego termina para todos y el PIN deja de funcionar.',
    'host.leave': 'Salir del juego',
    'host.stay': 'Quedarse',
    'host.copied': '¡Enlace copiado! Envíalo a tu grupo.',
    'host.copyFail': 'No se pudo copiar el enlace — léelo en pantalla.',
    'host.botFail': 'Los bots no responden.',
    'host.botsJoined': '{n} bots se unieron a la sala.',
    'host.botJoined': '1 bot se unió a la sala.',
    'host.lockFail': 'No se pudo cambiar el bloqueo.',
    'host.startFail': 'El juego no pudo iniciar.',
    'host.kickFail': 'No se pudo eliminar a ese jugador.',
    'host.nextFail': 'No se pudo avanzar.',
    'host.restartFail': 'No se pudo reabrir la sala.',
    'host.reopenLobby': '¡Sala reabierta! Mismo grupo, nueva mecha.',
    'host.dynGrabbed': '{name} agarró la dinamita! +{n}',
    'host.gameNotFound': 'Ese juego ya no está en este navegador.',
    'host.notInBrowser': 'Ese juego no está en este navegador.',
    'host.closed': 'Este juego ha terminado.',
    'host.closedMsg': 'La sesión del host se cerró o expiró. Inicia un juego nuevo cuando quieras.',
    'host.createFail': 'No se pudo iniciar ese juego.',
    'host.createFailMsg': 'Prueba con otro pack.',
    'host.pinWrong': 'Ese PIN parece incorrecto.',
    'host.pinWrongMsg': 'Los PINs tienen seis dígitos. Vuelve al inicio y empieza de nuevo.',
    'host.sessionExpired': 'Este enlace de juego expiró.',
    'host.sessionExpiredMsg': 'La sesión del host vive en el navegador que lo creó. Inicia un nuevo juego desde el inicio.',
    'host.restoreFail': 'No se pudo restaurar el juego.',
    'host.restoreFailMsg': 'El servidor no envió un estado de juego.',
    'host.loading': 'Encendiendo la mecha…',
    'host.errorTitle': 'Algo falló.',
    'host.errorMsg': 'Ese juego no pudo iniciarse.',

    // play
    'play.finding': 'Buscando tu juego…',
    'play.joinWord': 'Agarra la dinamita.<br>Roba el show.',
    'play.enterPin': 'Ingresa el PIN de 6 dígitos de la pantalla del host.',
    'play.checkPin': 'Ese PIN parece incorrecto. Los PINs tienen seis dígitos.',
    'play.joining': 'Uniéndose…',
    'play.noGame': 'No encontramos un juego con ese PIN.',
    'play.tooLateTitle': '¡Demasiado tarde!',
    'play.tooLateMsg': 'Ese juego ya empezó. Pide al host reabrir la sala, o prueba otro PIN.',
    'play.tryAnother': 'Probar otro PIN',
    'play.nameNeeded': '¡Ponle un apodo primero!',
    'play.nameShort': 'Al menos dos caracteres, por favor.',
    'play.pinFirst': 'Ingresa primero un PIN de juego.',
    'play.joinFail': 'No se pudo unir a ese juego.',
    'play.rejoinFail': 'No pudimos reconectarte a este juego. Revisa el PIN o pide uno nuevo al host.',
    'play.reconnecting': 'Reconectando al juego…',
    'play.gameClosed': 'El juego se fue.',
    'play.gameClosedMsg': 'No pudimos reconectarte a este juego.',
    'play.youIn': '¡Estás dentro!',
    'play.waitingForHost': 'Esperando a que el host inicie…',
    'play.lockedIn': '¡Listo! Esperando la revelación…',
    'play.timesUp': '¡Se acabó el tiempo! Sin respuesta esta ronda.',
    'play.nailed': '¡La clavaste!',
    'play.plusPoints': '+{n} puntos',
    'play.notQuite': 'No exactamente…',
    'play.noPoints': 'Sin puntos esta ronda',
    'play.noAnswer': 'Sin respuesta enviada',
    'play.correctWas': 'Respuesta correcta',
    'play.youGotIt': 'La acertaste',
    'play.youAnswer': 'Tú: {answer}',
    'play.rank': 'Puesto',
    'play.score': 'Puntaje',
    'play.dynamite': 'Dinamita',
    'play.nextIn': 'Siguiente en',
    'play.youWon': '¡Ganaste el boom!',
    'play.podium': '¡Podio — #{n}!',
    'play.finished': 'Terminaste #{n}.',
    'play.finalTitle': 'Qué boom.',
    'play.youGrabbed': '¡Agarraste la dinamita! +200 puntos',
    'play.otherGrabbed': '{name} agarró la dinamita (+200)',
    'play.tooLate': '¡Muy tarde — la dinamita se fue!',
    'play.answerRejected': 'Esa respuesta no fue aceptada. ¡Intenta de nuevo!',
    'play.newRound': '¡Nueva ronda! De vuelta a la sala.',
    'play.kicked': 'Te expulsaron.',
    'play.kickedMsg': 'El host te sacó de la sala. Duro, pero son las reglas.',
    'play.replaced': 'Este juego está abierto en otro lugar.',
    'play.replacedMsg': 'Tu jugador fue tomado en otra pestaña o dispositivo. ¡Usa una sola pantalla por jugador!',
    'play.hostClosed': 'El host cerró el juego.',
    'play.hostClosedMsg': 'Ese PIN ya no sirve. Vuelve al inicio y únete a un juego nuevo.',

    // create
    'create.untitled': 'Juego sin título',
    'create.saved': 'Guardado',
    'create.saving': 'Sin guardar',
    'create.notSaved': 'Sin guardar aún',
    'create.savedJust': 'Guardado ahora',
    'create.maxQ': '30 preguntas es el máximo para un juego.',
    'create.needTitle': 'Ponle un título a tu juego primero.',
    'create.needPrompt': 'La pregunta {n} necesita un enunciado.',
    'create.needAnswers': 'La pregunta {n} necesita al menos dos respuestas.',
    'create.needCorrect': 'Pregunta {n}: marca una respuesta rellenada como correcta.',
    'create.dupAnswers': 'La pregunta {n} tiene respuestas duplicadas.',
    'create.savedBoom': 'Juego guardado. ¡Listo para explotar!',
    'create.notFound': 'Ese juego no se encontró en este dispositivo. Empezando uno nuevo.',
    'create.addedQ': 'Pregunta añadida.',
    'create.removedQ': 'Pregunta eliminada.',
    'create.notSavedState': 'Nuevo',
    'create.unsavedChanges': 'Cambios sin guardar',
    'create.coverStory': 'Tu portada aparece aquí.',
    'create.needOneQ': 'Un juego necesita al menos una pregunta.',
    'create.maxQ2': '30 preguntas es el máximo para un juego.',
    'create.questionWord': 'Pregunta',
    'create.answersLabel': 'Respuestas',
    'create.tapShape': 'toca una forma para marcar la correcta',
    'create.addAnswer': 'Añadir respuesta',

    'play.timesUpShort': '¡Se acabó el tiempo!',
    'play.answeredCount': '{a} de {b} respondieron',
    'play.finalScore': '{s} puntos · {c} correctas',
    'play.finalScoreDyn': '{s} puntos · {c} correctas · {d} dinamitas',
    'play.finalSummary': '{p} jugadores · {q} preguntas',
    'play.playerOne': '1 jugador',
    'play.playersMany': '{n} jugadores',
    'play.youGrabbedToast': '¡Agarraste la dinamita! +200',
    'play.otherGrabbedToast': '¡{name} agarró la dinamita!',
    'play.gamePin': 'PIN DEL JUEGO',
    'play.change': 'Cambiar',
    'play.thumbsReady': 'Pulgares listos. Ojos en la pantalla.',
    'play.grab200': 'AGARRA +200',
    'play.finalResults': 'Resultados finales',
    'play.waitingRestart': 'Esperando a que el host reinicie…',
    'play.noDownloads': 'Sin descargas. Sin cuentas. Solo caos.',
    'play.joining': 'Uniéndose…',
    'play.reconnecting': 'Reconectando al juego…',

    'common.youTag': 'tú',
    'common.you': '¡Tú!',
    'host.noChampSub2': 'Nadie agarró la dinamita esta vez.'
  }
};

export function getLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (LANGS.some((l) => l.id === saved)) return saved;
  } catch { /* ignore */ }
  const nav = (navigator.language || 'en').toLowerCase();
  return nav.startsWith('es') ? 'es' : 'en';
}

let current = getLang();

export function t(key, fallback = '') {
  if (current === 'en') return fallback || key;
  return DICT[current]?.[key] || fallback || key;
}

export function setLang(lang) {
  current = LANGS.some((l) => l.id === lang) ? lang : 'en';
  try { localStorage.setItem(STORAGE_KEY, current); } catch { /* ignore */ }
  document.documentElement.lang = current;
  applyI18n();
  document.dispatchEvent(new CustomEvent('boomlet:lang', { detail: { lang: current } }));
}

export function applyI18n(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    const value = DICT[current]?.[key];
    if (value != null) el.innerHTML = value;
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.dataset.i18nPlaceholder;
    const value = DICT[current]?.[key];
    if (value != null) el.setAttribute('placeholder', value);
  });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const key = el.dataset.i18nTitle;
    const value = DICT[current]?.[key];
    if (value != null) el.setAttribute('title', value);
  });
}

export function initI18n() {
  document.documentElement.lang = current;
  applyI18n();
}

export function langButtonHTML() {
  const next = current === 'en' ? 'es' : 'en';
  const lang = LANGS.find((l) => l.id === current) || LANGS[0];
  return `<button class="icon-btn lang-btn" type="button" data-lang-toggle aria-label="Language: ${lang.name}" title="${lang.name}">${lang.label}</button>`;
}

export function wireLangToggle(root = document) {
  root.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    if (btn.dataset.langWired) return;
    btn.dataset.langWired = '1';
    btn.addEventListener('click', () => {
      setLang(current === 'en' ? 'es' : 'en');
    });
  });
}

export function syncLangButtons(root = document) {
  const lang = LANGS.find((l) => l.id === current) || LANGS[0];
  root.querySelectorAll('[data-lang-toggle]').forEach((b) => {
    b.textContent = lang.label;
    b.title = lang.name;
    b.setAttribute('aria-label', `Language: ${lang.name}`);
  });
}
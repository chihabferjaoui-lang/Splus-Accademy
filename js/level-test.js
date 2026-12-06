(function () {
  const testDict = {
    en: {
      pageTitle: "Test Your English Level | S+ Academy",
      nav: { back: "Back to Home" },
      hero: {
        title: "Test Your English Level",
        lead: "Choose your level for a 25-question sample, or take a random mixed-level test for an indicative placement."
      },
      box: {
        title: "Test Your English Level",
        sub: "Take a level-specific sample or let a mixed test estimate your current level.",
        storageNote: "Question-use history and progress scores are saved only in this browser. They do not sync across devices or browsers."
      },
      details: {
        title: "Test Details:",
        d1: "Each test has 25 questions selected from a 7,500-question bank at each level",
        d2: "Current students can choose their level and compare their latest score",
        d3: "New students get a random placement test with questions not previously used in this browser",
        d4: "Grammar, vocabulary, reading, and functional language",
        d5: "Review and change answers before submitting"
      },
      progress: {
        title: "I'm already a student — check my progress",
        desc: "Choose your current level. You'll get 25 random questions from that level and see how your score compares with your previous attempt on this browser.",
        label: "CEFR level",
        btn: "Start Progress Test"
      },
      placement: {
        title: "I'm new — find my level",
        desc: "Take a random 25-question test spanning A1–C2. Questions you've already seen in this placement test on this browser won't be used again until a balanced test can no longer be assembled.",
        btn: "Start Enrolment Placement Test",
        resetBtn: "Reset saved placement history",
        resetConfirmBtn: "Click again to confirm history reset"
      },
      levels: {
        A1: "A1 · Beginner",
        A2: "A2 · Elementary",
        B1: "B1 · Intermediate",
        B2: "B2 · Upper Intermediate",
        C1: "C1 · Advanced",
        C2: "C2 · Proficient"
      },
      levelNames: {
        A1: "Beginner",
        A2: "Elementary",
        B1: "Intermediate",
        B2: "Upper Intermediate",
        C1: "Advanced",
        C2: "Proficient"
      },
      format: {
        title: "Test Format",
        f1: "25 questions per sample",
        f2: "Multiple choice format",
        f3: "Grammar, vocabulary, reading, and functional language",
        f4: "7,500 questions available at each CEFR level"
      },
      proficiency: { title: "Proficiency Levels" },
      tips: {
        title: "Tips for Success",
        t1: "Take your time to read each question carefully",
        t2: "Select your best answer before moving to the next question",
        t3: "You can move between questions and change answers before finishing",
        t4: "Your results are instant and confidential",
        t5: "Current students can retake level tests anytime to track their progress",
        t6: "Placement questions rotate until a balanced test can no longer be assembled from unused questions",
        important: "<strong>Important:</strong> This multiple-choice test estimates reading and language knowledge. It does not assess speaking, listening, or extended writing, and is not a certified CEFR exam."
      },
      quiz: {
        exitBtn: "Exit Test",
        counter: "Question {current} of {total}",
        prevBtn: "Previous",
        nextBtn: "Next Question",
        finishBtn: "Finish Test"
      },
      result: {
        kicker: "Your Result",
        retakeBtn: "Retake Test",
        bookTrialBtn: "Book a Free Trial",
        progressTestTitle: "{code} · {name} progress test",
        scoreOf: "{correct} of {total} correct",
        previousComp: "Previous test: {prev}/{total}; change: {diff}.",
        firstProgress: "This is your first saved progress score for this level on this browser.",
        benchmarkMetSample: "You met the {threshold}/{total} screening benchmark for this {level} sample.",
        benchmarkMissedSample: "You scored below the {threshold}/{total} screening benchmark for this {level} sample.",
        sampleDetailsTitle: "Sample details",
        levelLabel: "Level:",
        progressHistoryLabel: "Progress history:",
        belowA1: "Below A1 · Foundation",
        placedMsg: "Your indicative placement is {code}. The screening benchmark is 75% or higher at this level and each lower level.",
        belowPlacedMsg: "Your score did not meet the A1 screening benchmark. A foundation-level course may be a good starting point.",
        breakdownTitle: "Score by level",
        benchmarkMet: "benchmark met",
        benchmarkNotMet: "benchmark not met",
        assessmentLimit: "This 25-question multiple-choice test is a screening estimate, not a certified CEFR exam. It samples grammar, vocabulary, reading, and functional language; it does not assess speaking, listening, or extended writing. Progress scores and placement-question history are saved only in this browser."
      },
      messages: {
        invalidLevel: "Choose a valid CEFR level.",
        resetConfirmNotice: "Click the reset button again within 6 seconds to clear your saved placement history.",
        resetDone: "Placement-test history has been reset.",
        resetFailed: "Could not reset saved placement history in this browser.",
        insufficientLevel: "There are not enough unused {code} questions left for a balanced placement test. Reset placement history to start a new cycle.",
        insufficientGeneral: "There are not enough unused questions for a 25-question placement test. Reset placement history to start a new cycle.",
        storageReadError: "This browser cannot access saved test history, so a no-repeat placement test cannot start.",
        storageCorruptError: "Saved test history is unreadable. Reset it before starting another placement test.",
        storageSaveError: "Could not save test history. Check this browser's storage settings and try again.",
        progressSaveWarn: "The test result is ready, but this browser could not save it for progress comparison."
      }
    },
    fr: {
      pageTitle: "Testez votre niveau d'anglais | S+ Academy",
      nav: { back: "Retour à l'accueil" },
      hero: {
        title: "Testez votre niveau d'anglais",
        lead: "Choisissez votre niveau pour un échantillon de 25 questions ou passez un test mixte pour estimer votre placement."
      },
      box: {
        title: "Testez votre niveau d'anglais",
        sub: "Évaluez un niveau précis ou laissez un test mixte estimer votre niveau actuel.",
        storageNote: "L'historique des questions et les scores sont enregistrés uniquement dans ce navigateur."
      },
      details: {
        title: "Détails du test :",
        d1: "Chaque test comprend 25 questions tirées d'une banque de 7 500 questions par niveau",
        d2: "Les étudiants actuels peuvent choisir leur niveau et comparer leur dernier score",
        d3: "Les nouveaux étudiants passent un test aléatoire sans questions déjà vues dans ce navigateur",
        d4: "Grammaire, vocabulaire, lecture et langue fonctionnelle",
        d5: "Relisez et modifiez vos réponses avant de valider"
      },
      progress: {
        title: "Déjà étudiant — suivre ma progression",
        desc: "Choisissez votre niveau actuel. Vous aurez 25 questions aléatoires et pourrez comparer votre score au précédent.",
        label: "Niveau CECR",
        btn: "Commencer le test de progression"
      },
      placement: {
        title: "Nouveau — trouver mon niveau",
        desc: "Passez un test aléatoire de 25 questions couvrant A1 à C2. Les questions déjà vues sur ce navigateur ne seront pas répétées tant que possible.",
        btn: "Commencer le test de placement",
        resetBtn: "Réinitialiser l'historique de placement",
        resetConfirmBtn: "Cliquez encore pour confirmer la réinitialisation"
      },
      levels: {
        A1: "A1 · Débutant",
        A2: "A2 · Élémentaire",
        B1: "B1 · Intermédiaire",
        B2: "B2 · Intermédiaire supérieur",
        C1: "C1 · Avancé",
        C2: "C2 · Maîtrise"
      },
      levelNames: {
        A1: "Débutant",
        A2: "Élémentaire",
        B1: "Intermédiaire",
        B2: "Intermédiaire supérieur",
        C1: "Avancé",
        C2: "Maîtrise"
      },
      format: {
        title: "Format du test",
        f1: "25 questions par session",
        f2: "Format à choix multiples",
        f3: "Grammaire, vocabulaire, compréhension écrite et langue fonctionnelle",
        f4: "7 500 questions disponibles pour chaque niveau CECR"
      },
      proficiency: { title: "Niveaux de compétence" },
      tips: {
        title: "Conseils pour réussir",
        t1: "Prenez le temps de lire attentivement chaque question",
        t2: "Choisissez votre meilleure réponse avant de passer à la suite",
        t3: "Vous pouvez naviguer entre les questions et modifier vos choix avant la fin",
        t4: "Vos résultats sont immédiats et confidentiels",
        t5: "Les étudiants actuels peuvent repasser le test de niveau à tout moment",
        t6: "Les questions de placement tournent jusqu'à épuisement du stock non vu",
        important: "<strong>Important :</strong> Ce QCM estime la lecture et la maîtrise linguistique. Il n'évalue ni l'oral, ni l'écoute, ni la rédaction et ne remplace pas un examen CECR officiel."
      },
      quiz: {
        exitBtn: "Quitter le test",
        counter: "Question {current} sur {total}",
        prevBtn: "Précédent",
        nextBtn: "Question suivante",
        finishBtn: "Terminer le test"
      },
      result: {
        kicker: "Votre résultat",
        retakeBtn: "Repasser le test",
        bookTrialBtn: "Réserver un cours d'essai",
        progressTestTitle: "{code} · Test de progression ({name})",
        scoreOf: "{correct} sur {total} bonnes réponses",
        previousComp: "Test précédent : {prev}/{total} ; évolution : {diff}.",
        firstProgress: "C'est votre premier score enregistré pour ce niveau dans ce navigateur.",
        benchmarkMetSample: "Vous avez atteint le seuil de {threshold}/{total} pour cet échantillon {level}.",
        benchmarkMissedSample: "Vous êtes sous le seuil de {threshold}/{total} pour cet échantillon {level}.",
        sampleDetailsTitle: "Détails de l'échantillon",
        levelLabel: "Niveau :",
        progressHistoryLabel: "Historique :",
        belowA1: "Sous A1 · Fondations",
        placedMsg: "Votre placement indicatif est {code}. Le seuil est de 75 % ou plus à ce niveau et aux niveaux inférieurs.",
        belowPlacedMsg: "Votre score n'a pas atteint le seuil A1. Un cours de remise à niveau est recommandé.",
        breakdownTitle: "Score par niveau",
        benchmarkMet: "seuil atteint",
        benchmarkNotMet: "seuil non atteint",
        assessmentLimit: "Ce test à choix multiples de 25 questions est une estimation indicative et non un examen CECR certifié. Il n'évalue ni l'expression orale, ni l'écoute, ni l'écrit long."
      },
      messages: {
        invalidLevel: "Choisissez un niveau CECR valide.",
        resetConfirmNotice: "Cliquez à nouveau sur le bouton dans les 6 secondes pour effacer l'historique.",
        resetDone: "L'historique du test de placement a été réinitialisé.",
        resetFailed: "Impossible de réinitialiser l'historique dans ce navigateur.",
        insufficientLevel: "Il ne reste plus assez de questions {code} inutilisées pour un test équilibré. Réinitialisez l'historique.",
        insufficientGeneral: "Il ne reste plus assez de questions inutilisées pour un test de 25 questions. Réinitialisez l'historique.",
        storageReadError: "Ce navigateur ne peut pas accéder au stockage local pour démarrer le test sans répétition.",
        storageCorruptError: "L'historique enregistré est illisible. Réinitialisez-le avant de recommencer.",
        storageSaveError: "Impossible d'enregistrer l'historique du test dans ce navigateur.",
        progressSaveWarn: "Le résultat est prêt, mais ce navigateur n'a pas pu l'enregistrer."
      }
    },
    es: {
      pageTitle: "Prueba tu nivel de inglés | S+ Academy",
      nav: { back: "Volver al inicio" },
      hero: {
        title: "Prueba tu nivel de inglés",
        lead: "Elige tu nivel para una muestra de 25 preguntas o realiza un test mixto para estimar tu nivel actual."
      },
      box: {
        title: "Prueba tu nivel de inglés",
        sub: "Haz una muestra de tu nivel o deja que un test mixto estime tu nivel actual.",
        storageNote: "El historial de preguntas y las puntuaciones solo se guardan en este navegador."
      },
      details: {
        title: "Detalles del test:",
        d1: "Cada test tiene 25 preguntas seleccionadas de un banco de 7.500 por nivel",
        d2: "Los estudiantes actuales pueden elegir su nivel y comparar su último resultado",
        d3: "Los nuevos estudiantes obtienen un test aleatorio sin preguntas repetidas en este navegador",
        d4: "Gramática, vocabulario, lectura y lenguaje funcional",
        d5: "Revisa y cambia tus respuestas antes de finalizar"
      },
      progress: {
        title: "Ya soy estudiante — comprobar mi progreso",
        desc: "Elige tu nivel actual. Recibirás 25 preguntas aleatorias y verás cómo cambia tu puntuación frente al intento anterior.",
        label: "Nivel MCER",
        btn: "Iniciar test de progreso"
      },
      placement: {
        title: "Soy nuevo — descubrir mi nivel",
        desc: "Realiza un test aleatorio de 25 preguntas de A1 a C2. Las preguntas ya vistas no volverán a salir hasta completar un ciclo.",
        btn: "Iniciar test de nivelación",
        resetBtn: "Restablecer historial guardado",
        resetConfirmBtn: "Haz clic de nuevo para confirmar"
      },
      levels: {
        A1: "A1 · Principiante",
        A2: "A2 · Elemental",
        B1: "B1 · Intermedio",
        B2: "B2 · Intermedio alto",
        C1: "C1 · Avanzado",
        C2: "C2 · Maestría"
      },
      levelNames: {
        A1: "Principiante",
        A2: "Elemental",
        B1: "Intermedio",
        B2: "Intermedio alto",
        C1: "Avanzado",
        C2: "Maestría"
      },
      format: {
        title: "Formato del test",
        f1: "25 preguntas por muestra",
        f2: "Formato de opción múltiple",
        f3: "Gramática, vocabulario, lectura y lenguaje funcional",
        f4: "7.500 preguntas disponibles por cada nivel MCER"
      },
      proficiency: { title: "Niveles de competencia" },
      tips: {
        title: "Consejos para el éxito",
        t1: "Tómate tu tiempo para leer cada pregunta con atención",
        t2: "Elige tu mejor respuesta antes de avanzar",
        t3: "Puedes moverte entre preguntas y cambiar respuestas antes de terminar",
        t4: "Tus resultados son inmediatos y confidenciales",
        t5: "Los estudiantes actuales pueden repetir tests de nivel en cualquier momento",
        t6: "Las preguntas rotan hasta agotar las no vistas",
        important: "<strong>Importante:</strong> Este test estima lectura y uso del idioma. No evalúa habla, escucha ni redacción extensa y no es un examen MCER certificado."
      },
      quiz: {
        exitBtn: "Salir del test",
        counter: "Pregunta {current} de {total}",
        prevBtn: "Anterior",
        nextBtn: "Siguiente pregunta",
        finishBtn: "Finalizar test"
      },
      result: {
        kicker: "Tu resultado",
        retakeBtn: "Repetir test",
        bookTrialBtn: "Reservar clase de prueba",
        progressTestTitle: "{code} · Test de progreso ({name})",
        scoreOf: "{correct} de {total} correctas",
        previousComp: "Test anterior: {prev}/{total}; cambio: {diff}.",
        firstProgress: "Esta es tu primera puntuación guardada para este nivel en este navegador.",
        benchmarkMetSample: "Alcanzaste el umbral de {threshold}/{total} para esta muestra {level}.",
        benchmarkMissedSample: "Quedaste por debajo del umbral de {threshold}/{total} para esta muestra {level}.",
        sampleDetailsTitle: "Detalles de la muestra",
        levelLabel: "Nivel:",
        progressHistoryLabel: "Historial:",
        belowA1: "Inferior a A1 · Base",
        placedMsg: "Tu nivel orientativo es {code}. El criterio es 75 % o más en este nivel y los anteriores.",
        belowPlacedMsg: "Tu puntuación no alcanzó el criterio A1. Un curso inicial sería recomendable.",
        breakdownTitle: "Puntuación por nivel",
        benchmarkMet: "criterio alcanzado",
        benchmarkNotMet: "criterio no alcanzado",
        assessmentLimit: "Este test de 25 preguntas es una estimación orientativa, no un examen MCER oficial. No evalúa expresión oral, comprensión auditiva ni escritura extensa."
      },
      messages: {
        invalidLevel: "Elige un nivel MCER válido.",
        resetConfirmNotice: "Vuelve a pulsar el botón en 6 segundos para borrar el historial guardado.",
        resetDone: "El historial del test de nivelación se ha restablecido.",
        resetFailed: "No se pudo restablecer el historial en este navegador.",
        insufficientLevel: "No quedan suficientes preguntas nuevas de {code} para un test equilibrado. Restablece el historial.",
        insufficientGeneral: "No quedan suficientes preguntas nuevas para un test de 25 preguntas. Restablece el historial.",
        storageReadError: "Este navegador no puede acceder al historial guardado.",
        storageCorruptError: "El historial guardado no es legible. Restablécelo antes de continuar.",
        storageSaveError: "No se pudo guardar el historial del test en este navegador.",
        progressSaveWarn: "El resultado está listo, pero este navegador no pudo guardarlo."
      }
    },
    pt: {
      pageTitle: "Teste seu nível de inglês | S+ Academy",
      nav: { back: "Voltar ao início" },
      hero: {
        title: "Teste seu nível de inglês",
        lead: "Escolha seu nível para uma amostra de 25 perguntas ou faça um teste misto para estimar seu nivelamento."
      },
      box: {
        title: "Teste seu nível de inglês",
        sub: "Faça uma amostra do seu nível ou deixe um teste misto estimar seu nível atual.",
        storageNote: "O histórico de perguntas e pontuações fica salvo apenas neste navegador."
      },
      details: {
        title: "Detalhes do teste:",
        d1: "Cada teste possui 25 perguntas selecionadas de um banco de 7.500 por nível",
        d2: "Alunos atuais podem escolher seu nível e comparar a última pontuação",
        d3: "Novos alunos fazem um teste aleatório sem perguntas já vistas neste navegador",
        d4: "Gramática, vocabulário, leitura e linguagem funcional",
        d5: "Revise e altere respostas antes de enviar"
      },
      progress: {
        title: "Já sou aluno — ver meu progresso",
        desc: "Escolha seu nível atual. Você responderá 25 perguntas aleatórias e comparará sua nota com a tentativa anterior.",
        label: "Nível CEFR",
        btn: "Iniciar teste de progresso"
      },
      placement: {
        title: "Sou novo — descobrir meu nível",
        desc: "Faça um teste aleatório de 25 perguntas do A1 ao C2. Perguntas já vistas neste navegador não se repetem enquanto houver opções.",
        btn: "Iniciar teste de nivelamento",
        resetBtn: "Redefinir histórico salvo",
        resetConfirmBtn: "Clique novamente para confirmar"
      },
      levels: {
        A1: "A1 · Iniciante",
        A2: "A2 · Básico",
        B1: "B1 · Intermediário",
        B2: "B2 · Intermediário superior",
        C1: "C1 · Avançado",
        C2: "C2 · Proficiente"
      },
      levelNames: {
        A1: "Iniciante",
        A2: "Básico",
        B1: "Intermediário",
        B2: "Intermediário superior",
        C1: "Avançado",
        C2: "Proficiente"
      },
      format: {
        title: "Formato do teste",
        f1: "25 perguntas por amostra",
        f2: "Formato de múltipla escolha",
        f3: "Gramática, vocabulário, leitura e linguagem funcional",
        f4: "7.500 perguntas disponíveis em cada nível CEFR"
      },
      proficiency: { title: "Níveis de proficiência" },
      tips: {
        title: "Dicas para o sucesso",
        t1: "Leia cada pergunta com atenção e calma",
        t2: "Selecione a melhor resposta antes de avançar",
        t3: "Você pode navegar entre as perguntas e mudar respostas antes de concluir",
        t4: "Seus resultados são imediatos e confidenciais",
        t5: "Alunos atuais podem refazer testes de nível a qualquer momento",
        t6: "As perguntas de nivelamento giram até esgotar as não vistas",
        important: "<strong>Importante:</strong> Este teste estima leitura e conhecimento linguístico. Não avalia fala, escuta ou redação extensa e não é um exame CEFR certificado."
      },
      quiz: {
        exitBtn: "Sair do teste",
        counter: "Pergunta {current} de {total}",
        prevBtn: "Anterior",
        nextBtn: "Próxima pergunta",
        finishBtn: "Finalizar teste"
      },
      result: {
        kicker: "Seu resultado",
        retakeBtn: "Refazer teste",
        bookTrialBtn: "Agendar aula experimental",
        progressTestTitle: "{code} · Teste de progresso ({name})",
        scoreOf: "{correct} de {total} acertos",
        previousComp: "Teste anterior: {prev}/{total}; variação: {diff}.",
        firstProgress: "Esta é sua primeira pontuação salva para este nível neste navegador.",
        benchmarkMetSample: "Você atingiu a referência de {threshold}/{total} para esta amostra {level}.",
        benchmarkMissedSample: "Você ficou abaixo da referência de {threshold}/{total} para esta amostra {level}.",
        sampleDetailsTitle: "Detalhes da amostra",
        levelLabel: "Nível:",
        progressHistoryLabel: "Histórico:",
        belowA1: "Abaixo de A1 · Base",
        placedMsg: "Seu nivelamento indicativo é {code}. O critério é 75% ou mais neste nível e nos anteriores.",
        belowPlacedMsg: "Sua pontuação não atingiu a referência A1. Um curso introdutório é recomendado.",
        breakdownTitle: "Pontuação por nível",
        benchmarkMet: "critério atingido",
        benchmarkNotMet: "critério não atingido",
        assessmentLimit: "Este teste de 25 perguntas é uma triagem indicativa, não um exame CEFR certificado. Não avalia fala, escuta ou redação extensa."
      },
      messages: {
        invalidLevel: "Escolha um nível CEFR válido.",
        resetConfirmNotice: "Clique novamente no botão em até 6 segundos para limpar o histórico.",
        resetDone: "O histórico do teste de nivelamento foi redefinido.",
        resetFailed: "Não foi possível redefinir o histórico neste navegador.",
        insufficientLevel: "Não há perguntas inéditas suficientes de {code} para um teste equilibrado. Redefina o histórico.",
        insufficientGeneral: "Não há perguntas inéditas suficientes para 25 questões. Redefina o histórico.",
        storageReadError: "Este navegador não consegue acessar o histórico salvo.",
        storageCorruptError: "O histórico salvo está ilegível. Redefina antes de tentar novamente.",
        storageSaveError: "Não foi possível salvar o histórico do teste neste navegador.",
        progressSaveWarn: "O resultado está pronto, mas não pôde ser salvo neste navegador."
      }
    },
    zh: {
      pageTitle: "英语水平测试 | S+ Academy",
      nav: { back: "返回首页" },
      hero: {
        title: "测试您的英语水平",
        lead: "选择特定等级进行 25 题抽测，或参加混合分级测试以评估您当前的英语水平。"
      },
      box: {
        title: "测试您的英语水平",
        sub: "按指定 CEFR 等级检测进度，或通过综合题库评估您的当前等级。",
        storageNote: "做题记录与进度成绩仅保存在当前浏览器中，不会跨设备同步。"
      },
      details: {
        title: "测试说明：",
        d1: "每次测试包含 25 道题，选自每个等级 7,500 题的题库",
        d2: "在读学员可选择当前等级并与上次成绩进行对比",
        d3: "新学员可参加随机分级测试，不会重复当前浏览器已做过的题目",
        d4: "涵盖语法、词汇、阅读与功能性语言表达",
        d5: "交卷前可随时返回检查并修改答案"
      },
      progress: {
        title: "我是老学员 — 检测学习进度",
        desc: "选择您当前的等级，系统将随机抽取 25 道对应等级题目，并与本浏览器上次测试成绩对比。",
        label: "CEFR 等级",
        btn: "开始进度测试"
      },
      placement: {
        title: "我是新学员 — 评估我的等级",
        desc: "参加涵盖 A1–C2 的 25 题随机分级测试，在题目耗尽前不会重复已见过的题目。",
        btn: "开始入学分级测试",
        resetBtn: "重置已保存的做题记录",
        resetConfirmBtn: "再次点击确认清空记录"
      },
      levels: {
        A1: "A1 · 入门级",
        A2: "A2 · 基础级",
        B1: "B1 · 中级",
        B2: "B2 · 中高级",
        C1: "C1 · 高级",
        C2: "C2 · 精通级"
      },
      levelNames: {
        A1: "入门级",
        A2: "基础级",
        B1: "中级",
        B2: "中高级",
        C1: "高级",
        C2: "精通级"
      },
      format: {
        title: "测试形式",
        f1: "每次 25 道题目",
        f2: "单项选择题形式",
        f3: "考查语法、词汇、阅读与实用表达",
        f4: "每个 CEFR 等级均提供大量题库"
      },
      proficiency: { title: "能力等级说明" },
      tips: {
        title: "高分建议",
        t1: "请仔细阅读每道题干与选项",
        t2: "选定最佳答案后再进入下一题",
        t3: "完成提交前可在题目之间自由切换并修改答案",
        t4: "测试结果即时生成且严格保密",
        t5: "在读学员可随时重测以追踪进步",
        t6: "分级题库会轮换出题直至未做题不足以组成均衡试卷",
        important: "<strong>重要提示：</strong>本选择题测试用于估算阅读与语言知识水平，不评估口语、听力或长篇写作，也非官方 CEFR 认证考试。"
      },
      quiz: {
        exitBtn: "退出测试",
        counter: "第 {current} 题 / 共 {total} 题",
        prevBtn: "上一题",
        nextBtn: "下一题",
        finishBtn: "完成并查看结果"
      },
      result: {
        kicker: "您的测试结果",
        retakeBtn: "重新测试",
        bookTrialBtn: "预约免费试听课",
        progressTestTitle: "{code} · {name} 进度测试",
        scoreOf: "答对 {correct} / {total} 题",
        previousComp: "上次成绩：{prev}/{total}；变化：{diff}。",
        firstProgress: "这是您在本浏览器中该等级的首次成绩记录。",
        benchmarkMetSample: "您已达到本 {level} 样本 {threshold}/{total} 的达标线。",
        benchmarkMissedSample: "您本次低于 {level} 样本 {threshold}/{total} 的达标线。",
        sampleDetailsTitle: "样本详情",
        levelLabel: "等级：",
        progressHistoryLabel: "历史记录：",
        belowA1: "低于 A1 · 零基础入门",
        placedMsg: "您的参考分级为 {code}。标准为该等级及以下所有等级均达到 75% 及以上正确率。",
        belowPlacedMsg: "您的成绩尚未达到 A1 达标线，建议从基础入门课程开始学习。",
        breakdownTitle: "各等级得分详情",
        benchmarkMet: "已达标",
        benchmarkNotMet: "未达标",
        assessmentLimit: "此 25 题多项选择题测试仅为水平初筛评估，并非官方认证 CEFR 考试；不考查口语、听力与长篇写作。"
      },
      messages: {
        invalidLevel: "请选择有效的 CEFR 等级。",
        resetConfirmNotice: "请在 6 秒内再次点击重置按钮以确认清空历史记录。",
        resetDone: "分级测试历史记录已重置。",
        resetFailed: "无法在此浏览器中重置历史记录。",
        insufficientLevel: "未使用的 {code} 题目不足以生成均衡试卷，请先重置做题记录。",
        insufficientGeneral: "未使用题目不足以生成 25 题试卷，请先重置做题记录。",
        storageReadError: "当前浏览器无法访问本地记录，无法启动防重复分级测试。",
        storageCorruptError: "已保存的记录损坏，请先重置后再试。",
        storageSaveError: "无法保存测试记录，请检查浏览器存储权限。",
        progressSaveWarn: "测试结果已生成，但本浏览器未能保存进度对比记录。"
      }
    },
    ar: {
      pageTitle: "اختبر مستواك في الإنجليزية | S+ Academy",
      nav: { back: "العودة للرئيسية" },
      hero: {
        title: "اختبر مستواك في اللغة الإنجليزية",
        lead: "اختر مستواك لأخذ اختبار من 25 سؤالاً، أو خض اختباراً مختلطاً لتحديد مستواك التقديري."
      },
      box: {
        title: "اختبر مستواك في الإنجليزية",
        sub: "خض عينة لمستوى محدد أو دع الاختبار المختلط يقدّر مستواك الحالي.",
        storageNote: "يُحفظ سجل الأسئلة والنتائج في هذا المتصفح فقط ولا يتزامن عبر الأجهزة."
      },
      details: {
        title: "تفاصيل الاختبار:",
        d1: "يحتوي كل اختبار على 25 سؤالاً مختارة من بنك يضم 7,500 سؤال لكل مستوى",
        d2: "يمكن للطلاب الحاليين اختيار مستواهم ومقارنة أحدث نتيجة",
        d3: "يحصل الطلاب الجدد على اختبار تحديد مستوى عشوائي دون تكرار الأسئلة السابقة",
        d4: "القواعد، والمفردات، والقراءة، واللغة الوظيفية",
        d5: "يمكنك مراجعة إجاباتك وتعديلها قبل الإنهاء"
      },
      progress: {
        title: "أنا طالب حالي — متابعة تقدمي",
        desc: "اختر مستواك الحالي للحصول على 25 سؤالاً عشوائياً ومقارنة نتيجتك بالمحاولة السابقة.",
        label: "مستوى CEFR",
        btn: "بدء اختبار التقدم"
      },
      placement: {
        title: "أنا طالب جديد — اكتشف مستواي",
        desc: "خض اختباراً عشوائياً من 25 سؤالاً يغطي A1 إلى C2 دون تكرار الأسئلة التي رأيتها سابقاً.",
        btn: "بدء اختبار تحديد المستوى",
        resetBtn: "إعادة تعيين سجل الاختبار المحفوظ",
        resetConfirmBtn: "انقر مرة أخرى لتأكيد المسح"
      },
      levels: {
        A1: "A1 · مبتدئ",
        A2: "A2 · أساسي",
        B1: "B1 · متوسط",
        B2: "B2 · فوق المتوسط",
        C1: "C1 · متقدم",
        C2: "C2 · إتقان"
      },
      levelNames: {
        A1: "مبتدئ",
        A2: "أساسي",
        B1: "متوسط",
        B2: "فوق المتوسط",
        C1: "متقدم",
        C2: "إتقان"
      },
      format: {
        title: "نظام الاختبار",
        f1: "25 سؤالاً في كل عينة",
        f2: "اختيار من متعدد",
        f3: "القواعد والمفردات والقراءة واللغة الوظيفية",
        f4: "7,500 سؤال متاح لكل مستوى CEFR"
      },
      proficiency: { title: "مستويات الكفاءة" },
      tips: {
        title: "نصائح للنجاح",
        t1: "خذ وقتك في قراءة كل سؤال بعناية",
        t2: "اختر أفضل إجابة قبل الانتقال إلى السؤال التالي",
        t3: "يمكنك التنقل بين الأسئلة وتغيير إجاباتك قبل الإنهاء",
        t4: "نتائجك فورية وسرية تماماً",
        t5: "يمكن للطلاب الحاليين إعادة اختبار المستوى في أي وقت",
        t6: "تتبدل أسئلة تحديد المستوى تلقائياً حتى نفاد الأسئلة غير المستخدمة",
        important: "<strong>ملاحظة هامة:</strong> يقدّر هذا الاختبار القراءة والمعرفة اللغوية فقط، ولا يقيّم المحادثة أو الاستماع أو الكتابة المطولة وليس امتحان CEFR معتمداً."
      },
      quiz: {
        exitBtn: "إنهاء والخروج",
        counter: "السؤال {current} من {total}",
        prevBtn: "السابق",
        nextBtn: "السؤال التالي",
        finishBtn: "إنهاء الاختبار"
      },
      result: {
        kicker: "نتيجتك",
        retakeBtn: "إعادة الاختبار",
        bookTrialBtn: "احجز حصة تجريبية مجانية",
        progressTestTitle: "{code} · اختبار تقدم ({name})",
        scoreOf: "{correct} من أصل {total} إجابات صحيحة",
        previousComp: "الاختبار السابق: {prev}/{total}؛ التغيير: {diff}.",
        firstProgress: "هذه أول نتيجة محفوظة لك لهذا المستوى في هذا المتصفح.",
        benchmarkMetSample: "حققت معيار النجاح ({threshold}/{total}) لعينة {level}.",
        benchmarkMissedSample: "نتيجتك أقل من معيار ({threshold}/{total}) لعينة {level}.",
        sampleDetailsTitle: "تفاصيل العينة",
        levelLabel: "المستوى:",
        progressHistoryLabel: "سجل التقدم:",
        belowA1: "أقل من A1 · تأسيس",
        placedMsg: "مستواك التقديري هو {code}. المعيار هو 75% فأكثر في هذا المستوى والمستويات الأدنى.",
        belowPlacedMsg: "لم تصل النتيجة إلى معيار A1. قد يكون البرنامج التأسيسي نقطة انطلاق مناسبة لك.",
        breakdownTitle: "النتيجة حسب المستوى",
        benchmarkMet: "تم اجتياز المعيار",
        benchmarkNotMet: "لم يتم اجتياز المعيار",
        assessmentLimit: "هذا الاختبار المكون من 25 سؤالاً هو تقدير مبدئي وليس شهادة CEFR رسمية، ولا يقيّم المحادثة أو الاستماع أو الكتابة."
      },
      messages: {
        invalidLevel: "اختر مستوى CEFR صحيحاً.",
        resetConfirmNotice: "انقر على زر إعادة التعيين مرة أخرى خلال 6 ثوانٍ لمسح السجل.",
        resetDone: "تمت إعادة تعيين سجل اختبار تحديد المستوى.",
        resetFailed: "تعذر مسح سجل الاختبار في هذا المتصفح.",
        insufficientLevel: "لا تتوفر أسئلة غير مستخدمة كافية من مستوى {code}. أعد تعيين السجل للبدء من جديد.",
        insufficientGeneral: "لا تتوفر أسئلة غير مستخدمة كافية لاختبار متوازن من 25 سؤالاً. أعد تعيين السجل.",
        storageReadError: "يتعذر على هذا المتصفح قراءة سجل الاختبار المحفوظ.",
        storageCorruptError: "سجل الاختبار المحفوظ تالف. أعد تعيينه قبل البدء.",
        storageSaveError: "تعذر حفظ سجل الاختبار في هذا المتصفح.",
        progressSaveWarn: "النتيجة جاهزة، لكن تعذر حفظها للمقارنة في هذا المتصفح."
      }
    }
  };

  function getLang() {
    return window.SplusI18n ? window.SplusI18n.getLang() : "en";
  }

  function getDict() {
    return testDict[getLang()] || testDict.en;
  }

  function fmt(template, vars = {}) {
    return String(template || "").replace(/\{(\w+)\}/g, (_, k) =>
      Object.prototype.hasOwnProperty.call(vars, k) ? vars[k] : ""
    );
  }

  const levels = [
    { code: "A1", name: "Beginner" },
    { code: "A2", name: "Elementary" },
    { code: "B1", name: "Intermediate" },
    { code: "B2", name: "Upper Intermediate" },
    { code: "C1", name: "Advanced" },
    { code: "C2", name: "Proficient" }
  ];
  const questionCount = 25;
  const questionsPerLevel = 50;
  const placementHistoryKey = "splus:placement-questions:v1";
  const progressHistoryKey = "splus:level-progress:v1";
  const questionBank = window.levelTestQuestionBank || [];
  let questions = [];
  let selectedAnswers = [];
  let currentQuestion = 0;
  let testMode = "placement";
  let chosenLevel = "";
  let resetPendingUntil = 0;
  let resetConfirmTimer = null;

  function showNotice(msg, kind = "info") {
    const el = document.getElementById("testNotice");
    if (!el) return;
    if (!msg) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.hidden = false;
    el.dataset.kind = kind;
    el.textContent = msg;
  }

  function getQuestionsForLevel(level) {
    return questionBank.filter(question => question.level === level);
  }

  function validateQuestionBank() {
    levels.forEach(level => {
      const bank = getQuestionsForLevel(level.code);
      if (bank.length !== questionsPerLevel) {
        throw new Error(`Expected ${questionsPerLevel} ${level.code} questions; found ${bank.length}.`);
      }
      bank.forEach((question, index) => {
        if (
          !question.q ||
          !Array.isArray(question.a) ||
          question.a.length !== 4 ||
          new Set(question.a).size !== 4 ||
          !Number.isInteger(question.c) ||
          question.c < 0 ||
          question.c > 3
        ) {
          throw new Error(`Invalid ${level.code} question at bank index ${index}.`);
        }
      });
    });
    if (new Set(questionBank.map(question => `${question.level}:${question.q}`)).size !== questionBank.length) {
      throw new Error("Question bank contains duplicate prompts.");
    }
  }

  function readPlacementHistory() {
    const d = getDict();
    let stored;
    try {
      stored = window.localStorage.getItem(placementHistoryKey);
    } catch (error) {
      console.error("Could not read placement-question history.", error);
      throw new Error(d.messages.storageReadError);
    }
    if (!stored) return new Set();
    let keys;
    try {
      keys = JSON.parse(stored);
    } catch (error) {
      console.error("Saved placement-question history is invalid.", error);
      throw new Error(d.messages.storageCorruptError);
    }
    if (!Array.isArray(keys) || !keys.every(key => typeof key === "string")) {
      throw new Error(d.messages.storageCorruptError);
    }
    return new Set(keys);
  }

  function savePlacementHistory(keys) {
    const d = getDict();
    try {
      window.localStorage.setItem(placementHistoryKey, JSON.stringify([...keys]));
    } catch (error) {
      console.error("Could not save placement-question history.", error);
      throw new Error(d.messages.storageSaveError);
    }
  }

  function shuffled(items, random = Math.random) {
    const result = items.slice();
    for (let index = result.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(random() * (index + 1));
      [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
  }

  function prepareQuestion(question, random) {
    const answers = question.a.map((text, index) => ({
      text,
      correct: index === question.c
    }));
    const shuffledAnswers = shuffled(answers, random);
    return {
      ...question,
      a: shuffledAnswers.map(answer => answer.text),
      c: shuffledAnswers.findIndex(answer => answer.correct)
    };
  }

  function buildLevelSample(level) {
    const random = Math.random;
    return shuffled(getQuestionsForLevel(level), random)
      .slice(0, questionCount)
      .map(question => prepareQuestion(question, random));
  }

  function buildPlacementSample(seenQuestions) {
    const d = getDict();
    const random = Math.random;
    const sample = [];
    const availableByLevel = levels.map(level => ({
      ...level,
      questions: getQuestionsForLevel(level.code)
        .filter(question => !seenQuestions.has(`${question.level}:${question.q}`))
    }));
    const insufficientLevel = availableByLevel.find(level => level.questions.length < 4);
    if (insufficientLevel) {
      throw new Error(fmt(d.messages.insufficientLevel, { code: insufficientLevel.code }));
    }
    const extraLevels = availableByLevel.filter(level => level.questions.length >= 5);
    if (extraLevels.length === 0) {
      throw new Error(d.messages.insufficientGeneral);
    }
    const extraLevel = extraLevels[Math.floor(random() * extraLevels.length)];
    availableByLevel.forEach(level => {
      const count = level.code === extraLevel.code ? 5 : 4;
      sample.push(...shuffled(level.questions, random).slice(0, count));
    });
    return shuffled(sample, random).map(question => prepareQuestion(question, random));
  }

  function beginTest(sample, mode, level) {
    showNotice("");
    questions = sample;
    selectedAnswers = Array(questionCount).fill(null);
    currentQuestion = 0;
    testMode = mode;
    chosenLevel = level || "";
    document.getElementById("landingSection").style.display = "none";
    document.getElementById("resultSection").style.display = "none";
    document.getElementById("quizSection").style.display = "block";
    showQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startLevelTest() {
    const level = document.getElementById("chosenLevel").value;
    if (!levels.some(item => item.code === level)) {
      showNotice(getDict().messages.invalidLevel, "error");
      return;
    }
    beginTest(buildLevelSample(level), "level", level);
  }

  function startPlacementTest() {
    try {
      const seenQuestions = readPlacementHistory();
      const sample = buildPlacementSample(seenQuestions);
      const updatedHistory = new Set(seenQuestions);
      sample.forEach(question => updatedHistory.add(`${question.level}:${question.q}`));
      savePlacementHistory(updatedHistory);
      beginTest(sample, "placement", "");
    } catch (error) {
      console.error("Could not start placement test.", error);
      showNotice(error.message, "error");
    }
  }

  function resetPlacementHistory() {
    const d = getDict();
    const btn = document.getElementById("resetPlacementBtn");
    if (Date.now() > resetPendingUntil) {
      resetPendingUntil = Date.now() + 6000;
      if (btn) btn.textContent = d.placement.resetConfirmBtn;
      showNotice(d.messages.resetConfirmNotice, "info");
      if (resetConfirmTimer) clearTimeout(resetConfirmTimer);
      resetConfirmTimer = setTimeout(() => {
        resetPendingUntil = 0;
        if (btn) btn.textContent = getDict().placement.resetBtn;
      }, 6000);
      return;
    }
    resetPendingUntil = 0;
    if (resetConfirmTimer) clearTimeout(resetConfirmTimer);
    if (btn) btn.textContent = d.placement.resetBtn;
    try {
      window.localStorage.removeItem(placementHistoryKey);
      showNotice(d.messages.resetDone, "info");
    } catch (error) {
      console.error("Could not reset placement-test history.", error);
      showNotice(d.messages.resetFailed, "error");
    }
  }

  function readPreviousProgress(level) {
    let stored;
    try {
      stored = window.localStorage.getItem(`${progressHistoryKey}:${level}`);
    } catch (error) {
      console.error("Could not read saved progress score.", error);
      throw new Error(getDict().messages.storageReadError);
    }
    if (!stored) return null;
    let record;
    try {
      record = JSON.parse(stored);
    } catch (error) {
      console.error("Saved progress score is invalid.", error);
      throw new Error(getDict().messages.storageCorruptError);
    }
    if (!record || !Number.isInteger(record.correct) || record.correct < 0 || record.correct > questionCount) {
      throw new Error(getDict().messages.storageCorruptError);
    }
    return record;
  }

  function saveProgress(level, correct) {
    const record = { correct, completedAt: new Date().toISOString() };
    try {
      window.localStorage.setItem(`${progressHistoryKey}:${level}`, JSON.stringify(record));
    } catch (error) {
      console.error("Could not save progress score.", error);
      throw new Error(getDict().messages.progressSaveWarn);
    }
  }

  function showQuestion() {
    if (!questions.length) return;
    const d = getDict();
    const question = questions[currentQuestion];
    document.getElementById("questionCounter").textContent =
      fmt(d.quiz.counter, { current: currentQuestion + 1, total: questionCount });
    document.getElementById("questionText").textContent =
      `${question.level} · ${question.area}\n${question.q}`;
    document.getElementById("progressFill").style.width =
      `${((currentQuestion + 1) / questionCount) * 100}%`;

    const answersBox = document.getElementById("answersBox");
    answersBox.innerHTML = "";
    question.a.forEach((answer, index) => {
      const button = document.createElement("button");
      button.className = "answer-btn";
      button.textContent = `${String.fromCharCode(65 + index)}. ${answer}`;
      button.setAttribute("aria-pressed", String(selectedAnswers[currentQuestion] === index));
      if (selectedAnswers[currentQuestion] === index) button.classList.add("selected");
      button.onclick = () => selectAnswer(index);
      answersBox.appendChild(button);
    });

    document.getElementById("previousBtn").disabled = currentQuestion === 0;
    const nextButton = document.getElementById("nextBtn");
    nextButton.disabled = selectedAnswers[currentQuestion] === null;
    nextButton.textContent = currentQuestion === questionCount - 1 ? d.quiz.finishBtn : d.quiz.nextBtn;
  }

  function selectAnswer(index) {
    selectedAnswers[currentQuestion] = index;
    document.querySelectorAll(".answer-btn").forEach((answerButton, answerIndex) => {
      answerButton.classList.toggle("selected", answerIndex === index);
      answerButton.setAttribute("aria-pressed", String(answerIndex === index));
    });
    document.getElementById("nextBtn").disabled = false;
  }

  function previousQuestion() {
    if (currentQuestion === 0) return;
    currentQuestion--;
    showQuestion();
  }

  function nextQuestion() {
    if (selectedAnswers[currentQuestion] === null) return;
    if (currentQuestion < questionCount - 1) {
      currentQuestion++;
      showQuestion();
      return;
    }
    showResult(true);
  }

  function scoreQuestions(selectedQuestions) {
    return selectedQuestions.reduce((score, question, index) => {
      return score + (selectedAnswers[index] === question.c ? 1 : 0);
    }, 0);
  }

  function showResult(saveIfLevel = true) {
    if (!questions.length) return;
    const d = getDict();
    document.getElementById("quizSection").style.display = "none";
    document.getElementById("resultSection").style.display = "block";

    const scores = levels.map(level => {
      const levelQuestions = questions.filter(question => question.level === level.code);
      const correct = levelQuestions.reduce((total, question) => {
        const index = questions.indexOf(question);
        return total + (selectedAnswers[index] === question.c ? 1 : 0);
      }, 0);
      return {
        code: level.code,
        name: d.levelNames[level.code] || level.name,
        correct,
        total: levelQuestions.length,
        threshold: Math.ceil(levelQuestions.length * 0.75)
      };
    });

    const resultLevel = document.getElementById("resultLevel");
    const resultMessage = document.getElementById("resultMessage");
    const breakdownTitle = document.getElementById("breakdownTitle");
    const breakdown = document.getElementById("levelBreakdown");
    const breakdownCard = document.getElementById("resultBreakdownCard");
    if (breakdownCard) {
      breakdownCard.style.textAlign = getLang() === "ar" ? "right" : "left";
    }

    if (testMode === "level") {
      const correct = scoreQuestions(questions);
      const threshold = Math.ceil(questionCount * 0.75);
      const levelName = d.levelNames[chosenLevel] || chosenLevel;
      resultLevel.textContent = fmt(d.result.progressTestTitle, { code: chosenLevel, name: levelName });
      document.getElementById("resultScore").textContent = fmt(d.result.scoreOf, { correct, total: questionCount });
      let previous = null;
      let progressWarning = "";
      try {
        previous = readPreviousProgress(chosenLevel);
        if (saveIfLevel) saveProgress(chosenLevel, correct);
      } catch (error) {
        console.error("Could not update progress comparison.", error);
        progressWarning = error.message;
      }
      const diffNum = previous ? correct - previous.correct : 0;
      const diffStr = `${diffNum >= 0 ? "+" : ""}${diffNum}`;
      const progressComparison = previous
        ? fmt(d.result.previousComp, { prev: previous.correct, total: questionCount, diff: diffStr })
        : d.result.firstProgress;
      resultMessage.textContent = correct >= threshold
        ? fmt(d.result.benchmarkMetSample, { threshold, total: questionCount, level: chosenLevel })
        : fmt(d.result.benchmarkMissedSample, { threshold, total: questionCount, level: chosenLevel });
      breakdownTitle.textContent = d.result.sampleDetailsTitle;
      breakdown.innerHTML = `<p><strong>${d.result.levelLabel}</strong> ${chosenLevel}</p><p>${progressComparison}</p>`;
      if (progressWarning) breakdown.innerHTML += `<p><strong>${d.result.progressHistoryLabel}</strong> ${progressWarning}</p>`;
    } else {
      const totalCorrect = scoreQuestions(questions);
      let placement = -1;
      for (let index = 0; index < scores.length; index++) {
        if (scores[index].correct < scores[index].threshold) break;
        placement = index;
      }
      const placedLevel = placement >= 0 ? scores[placement] : null;
      resultLevel.textContent = placedLevel
        ? `${placedLevel.code} · ${placedLevel.name}`
        : d.result.belowA1;
      document.getElementById("resultScore").textContent = fmt(d.result.scoreOf, { correct: totalCorrect, total: questionCount });
      resultMessage.textContent = placedLevel
        ? fmt(d.result.placedMsg, { code: placedLevel.code })
        : d.result.belowPlacedMsg;
      breakdownTitle.textContent = d.result.breakdownTitle;
      breakdown.innerHTML = scores.map(level => `
        <p><strong>${level.code} · ${level.name}:</strong> ${level.correct}/${level.total}
          — ${level.correct >= level.threshold ? d.result.benchmarkMet : d.result.benchmarkNotMet}</p>
      `).join("");
    }

    document.getElementById("assessmentLimit").textContent = d.result.assessmentLimit;
    if (saveIfLevel) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function restartTest() {
    currentQuestion = 0;
    selectedAnswers = [];
    document.getElementById("resultSection").style.display = "none";
    document.getElementById("landingSection").style.display = "block";
    document.getElementById("progressFill").style.width = "0%";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function applyTestLocalization(lang) {
    if (window.SplusI18n) {
      const valid = window.SplusI18n.applyDictionary(testDict, lang);
      document.title = (testDict[valid] || testDict.en).pageTitle;
    }
    if (document.getElementById("quizSection").style.display === "block" && questions.length) {
      showQuestion();
    } else if (document.getElementById("resultSection").style.display === "block" && questions.length) {
      showResult(false);
    }
  }

  function initialize() {
    validateQuestionBank();
    if (window.SplusI18n) {
      window.SplusI18n.mountLanguageSelect(".nav-actions", { prepend: true });
      applyTestLocalization(window.SplusI18n.getLang());
      window.addEventListener("splus:langchange", (e) => applyTestLocalization(e.detail?.lang));
    }
  }

  window.startLevelTest = startLevelTest;
  window.startPlacementTest = startPlacementTest;
  window.resetPlacementHistory = resetPlacementHistory;
  window.previousQuestion = previousQuestion;
  window.nextQuestion = nextQuestion;
  window.restartTest = restartTest;
  initialize();
})();

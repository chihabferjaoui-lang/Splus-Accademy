import {
  backendConfigured,
  checkAuthService,
  getSignedInUser,
  getStaffRole,
  getStaffRoleSafe,
  getSupabaseClient,
  turnstileConfigured
} from "./supabase-client.js";

const pageRole = document.body.dataset.loginRole;
const urlParams = new URLSearchParams(window.location.search);
const nextTarget = urlParams.get("next") === "booking" ? "booking" : "";
const initialMode = urlParams.get("mode") || "";
const verifyRequiredNotice = urlParams.get("verify_required") === "1";
const hasLocalApi = !window.location.hostname.endsWith(".github.io") && window.location.protocol !== "file:";

const message = document.querySelector("[data-auth-message]");
const loginForm = document.querySelector("[data-login-form]");
const resetForm = document.querySelector("[data-reset-form]");
const claimSection = document.querySelector("[data-admin-claim]");
const claimForm = document.querySelector("[data-claim-form]");
const signupDetails = document.querySelector("[data-signup-details]");
const signupForm = document.querySelector("[data-signup-form]");
const verifyForm = document.querySelector("[data-verify-form]");
const verifyEmailLabel = document.querySelector("[data-verify-email-label]");
const resendCodeBtn = document.querySelector("[data-resend-code]");
const cancelVerifyBtn = document.querySelector("[data-cancel-verify]");

const authDict = {
  en: {
    nav: {
      aria: "Account navigation",
      adminLogin: "Admin login",
      studentLogin: "Student login",
      home: "Home"
    },
    common: {
      emailLabel: "Email address",
      passwordLabel: "Password",
      forgotPassword: "Forgot your password?"
    },
    student: {
      docTitle: "Student Login | S+ Academy",
      kicker: "S+ Academy student area",
      title: "Student login",
      subtitle: "Sign in to view your account, course access, and enrollment details.",
      signInBtn: "Sign in",
      newStudentBtn: "New student? Create a student account",
      resetNote: "We’ll email a secure reset link to the address registered to your account.",
      footerNote: "Only verified real email domains can register and book classes inside the student portal."
    },
    admin: {
      docTitle: "Staff & Teacher Login | S+ Academy",
      kicker: "S+ Academy Staff & Teacher Workspace",
      title: "Staff & Teacher Sign-In",
      subtitle: "Sign in only. Teacher accounts are created exclusively by the administrator inside the backend.",
      emailLabel: "Staff or teacher email",
      signInBtn: "Sign in to workspace",
      resetNote: "Administrators can request a reset email; teachers should contact the academy administrator to update credentials.",
      resetEmailLabel: "Account email",
      footerNote: "Teachers cannot register or create accounts from the front end. Only the administrator can create teacher accounts inside the backend workspace."
    },
    claim: {
      heading: "Owner Administrator Access Setup",
      note: "One-time setup for the academy owner to sign into the backend. Teachers cannot use this form and cannot create accounts on the front end.",
      fullName: "Owner full name",
      fullNamePlaceholder: "e.g. Chihab",
      email: "Administrator email",
      emailPlaceholder: "you@yourdomain.com",
      password: "Create administrator password (min. 8 characters)",
      submitBtn: "Claim owner administrator account"
    },
    reset: {
      heading: "Reset your password",
      sendBtn: "Send password reset email",
      backBtn: "Back to sign in"
    },
    signup: {
      summary: "Create a student account",
      note: "Use your real personal email address to create your student account. Registration never grants administrator access.",
      fullName: "Full name",
      realEmail: "Real email address",
      password: "Password (at least 8 characters)",
      submitBtn: "Create student account"
    },
    verify: {
      heading: "Verify your email address",
      noteBefore: "Enter the 6-digit verification code sent to ",
      defaultEmailLabel: "your email",
      noteAfter: " (check spam/promotions if needed), or open the confirmation link in that email to activate your student account.",
      codeLabel: "Verification code",
      codePlaceholder: "Enter 6-digit code",
      submitBtn: "Verify email & sign in",
      resendBtn: "Resend verification code",
      resendCooldown: "Resend code ({s}s)"
    },
    status: {
      connecting: "Connecting to the secure account service…",
      unavailable: "Sign-in is temporarily unavailable while the academy configures its secure account service.",
      bookingSignupPrompt: "Create your student account below to book your class.",
      bookingPrompt: "Sign in to your student account or create a new one below to book your class.",
      studentPrompt: "Sign in to your student account or create a new account below.",
      resetUnavailableChecking: "Password recovery is unavailable while the secure account service is being checked or is offline.",
      resetUnavailableConfig: "Password recovery is unavailable until the academy configures its secure account service.",
      verifyCancelPrompt: "Sign in with your email and password, or create a student account.",
      verifyRequiredNotice: "Please sign in with your student email and password below.",
      bookingRealSignupPrompt: "Create your real student account below to book your class.",
      claimPrompt: "Claim the administrator account above or sign in with your staff/teacher credentials.",
      studentReady: "Student sign-in ready.",
      serviceConnected: "Secure account service connected.",
      staffReady: "Staff and teacher sign-in ready.",
      connectError: "Could not connect to the account service: {error}",
      notAuthorized: "This account is not authorized for staff or teacher access.",
      notAuthorizedWorkspace: "This account is not authorized for the staff or teacher workspace.",
      invalidCredentials: "Invalid email or password.",
      invalidCredentialsHint: "Invalid email or password. If you haven't created a student account yet, complete 'Create a student account' below (or ask your academy administrator to set your password).",
      enterEmailPassword: "Please enter your email address and password.",
      signinUnavailable: "Sign-in is unavailable because the account service is not connected.",
      couldNotSignIn: "Could not sign in.",
      signedInPortal: "Signed in! Opening your student portal…",
      emailNotConfirmedHint: "Your email ({email}) has not been confirmed yet. Open the confirmation link in your inbox or enter the verification code below.",
      emailConfirmRequired: "Please confirm your email link or ask your administrator to activate your student login.",
      signupUnavailable: "Account creation is unavailable because the account service is not connected.",
      fullNameMin: "Please enter your full name (at least 2 characters).",
      passwordMin: "Password must be at least 8 characters.",
      adminPasswordMin: "Administrator password must be at least 8 characters.",
      validEmailRequired: "Please enter a valid email address.",
      disposableEmailBlocked: "Temporary, test, or disposable emails are not allowed. Please use a real email address.",
      realEmailRequired: "Please enter a real email address that can receive mail.",
      alreadyRegistered: "An account with this email address already exists. Sign in with your password, click 'Forgot your password?' to reset it, or ask your academy administrator to reset your student login.",
      alreadyRegisteredShort: "An account with this email address is already registered. Sign in or reset your password instead.",
      signupFailed: "We could not create your account. Please try again.",
      studentSignupFailed: "We could not create your student account. Please try again.",
      studentAccountCreated: "Student account created! Opening your student portal…",
      accountCreated: "Account created! Opening your student portal…",
      verificationSent: "Verification sent to {email}. Check your inbox and enter the code below or click the confirmation link.",
      verificationPrompt: "We sent a verification code to {email}. Enter the code from your email to verify your account.",
      registerFirst: "Please register or sign in first.",
      enterSixDigit: "Enter the 6-digit verification code sent to your email.",
      verifiedOpening: "Email verified! Opening your student account…",
      verificationDoneSignIn: "Verification completed, please sign in with your email and password.",
      verificationFailed: "Verification failed: {error}",
      checkCodeTryAgain: "Check your code and try again.",
      resentCode: "A new verification code was sent to {email}. Check your inbox or spam folder.",
      resendFailed: "Could not resend verification code: {error}",
      claimFailed: "Could not claim administrator account.",
      adminReady: "Administrator account ready! Opening workspace…",
      resetUnavailableDisconnected: "Password recovery is unavailable because the account service is not connected.",
      completeSecurityCheck: "Complete the security check before requesting a password reset.",
      resetSent: "If an account exists for that email, a secure password reset link will be sent there.",
      resetFailed: "Could not send a password reset email: {error}",
      turnstileLoadFailed: "The security check could not be loaded. Please try again later.",
      turnstileError: "The security check failed to load. Please try again later."
    }
  },
  fr: {
    nav: {
      aria: "Navigation du compte",
      adminLogin: "Connexion admin",
      studentLogin: "Connexion étudiant",
      home: "Accueil"
    },
    common: {
      emailLabel: "Adresse e-mail",
      passwordLabel: "Mot de passe",
      forgotPassword: "Mot de passe oublié ?"
    },
    student: {
      docTitle: "Connexion Étudiant | S+ Academy",
      kicker: "Espace étudiant S+ Academy",
      title: "Connexion étudiant",
      subtitle: "Connectez-vous pour consulter votre compte, l’accès aux cours et les détails de votre inscription.",
      signInBtn: "Se connecter",
      newStudentBtn: "Nouvel étudiant ? Créer un compte étudiant",
      resetNote: "Nous enverrons un lien de réinitialisation sécurisé à l’adresse associée à votre compte.",
      footerNote: "Seuls les domaines d’e-mail réels vérifiés peuvent s’inscrire et réserver des cours dans le portail étudiant."
    },
    admin: {
      docTitle: "Connexion Équipe & Enseignants | S+ Academy",
      kicker: "Espace Équipe & Enseignants S+ Academy",
      title: "Connexion Équipe & Enseignants",
      subtitle: "Connexion uniquement. Les comptes enseignants sont créés exclusivement par l’administrateur depuis le back-office.",
      emailLabel: "E-mail équipe ou enseignant",
      signInBtn: "Accéder à l’espace",
      resetNote: "Les administrateurs peuvent demander un e-mail de réinitialisation ; les enseignants doivent contacter l’administrateur de l’académie.",
      resetEmailLabel: "E-mail du compte",
      footerNote: "Les enseignants ne peuvent pas créer de compte depuis le site public. Seul l’administrateur peut créer des comptes enseignants dans l’espace de gestion."
    },
    claim: {
      heading: "Configuration d’accès administrateur propriétaire",
      note: "Configuration unique permettant au propriétaire de l’académie de se connecter au back-office. Les enseignants ne peuvent pas utiliser ce formulaire.",
      fullName: "Nom complet du propriétaire",
      fullNamePlaceholder: "ex. Chihab",
      email: "E-mail administrateur",
      emailPlaceholder: "vous@votredomaine.com",
      password: "Créer le mot de passe administrateur (min. 8 caractères)",
      submitBtn: "Activer le compte administrateur"
    },
    reset: {
      heading: "Réinitialiser votre mot de passe",
      sendBtn: "Envoyer l’e-mail de réinitialisation",
      backBtn: "Retour à la connexion"
    },
    signup: {
      summary: "Créer un compte étudiant",
      note: "Utilisez votre véritable adresse e-mail personnelle pour créer votre compte étudiant. L’inscription ne donne jamais d’accès administrateur.",
      fullName: "Nom complet",
      realEmail: "Adresse e-mail réelle",
      password: "Mot de passe (au moins 8 caractères)",
      submitBtn: "Créer un compte étudiant"
    },
    verify: {
      heading: "Vérifiez votre adresse e-mail",
      noteBefore: "Saisissez le code de vérification à 6 chiffres envoyé à ",
      defaultEmailLabel: "votre e-mail",
      noteAfter: " (vérifiez les spams/promotions si besoin), ou ouvrez le lien de confirmation dans cet e-mail pour activer votre compte étudiant.",
      codeLabel: "Code de vérification",
      codePlaceholder: "Code à 6 chiffres",
      submitBtn: "Vérifier l’e-mail et se connecter",
      resendBtn: "Renvoyer le code de vérification",
      resendCooldown: "Renvoyer le code ({s}s)"
    },
    status: {
      connecting: "Connexion au service de compte sécurisé…",
      unavailable: "La connexion est temporairement indisponible pendant la configuration du service sécurisé de l’académie.",
      bookingSignupPrompt: "Créez votre compte étudiant ci-dessous pour réserver votre cours.",
      bookingPrompt: "Connectez-vous à votre compte étudiant ou créez-en un ci-dessous pour réserver votre cours.",
      studentPrompt: "Connectez-vous à votre compte étudiant ou créez un nouveau compte ci-dessous.",
      resetUnavailableChecking: "La récupération du mot de passe est indisponible pendant la vérification ou l’indisponibilité du service sécurisé.",
      resetUnavailableConfig: "La récupération du mot de passe est indisponible tant que le service sécurisé n’est pas configuré.",
      verifyCancelPrompt: "Connectez-vous avec votre e-mail et votre mot de passe, ou créez un compte étudiant.",
      verifyRequiredNotice: "Veuillez vous connecter avec votre e-mail et mot de passe étudiant ci-dessous.",
      bookingRealSignupPrompt: "Créez votre véritable compte étudiant ci-dessous pour réserver votre cours.",
      claimPrompt: "Activez le compte administrateur ci-dessus ou connectez-vous avec vos identifiants équipe/enseignant.",
      studentReady: "Connexion étudiant prête.",
      serviceConnected: "Service de compte sécurisé connecté.",
      staffReady: "Connexion équipe et enseignant prête.",
      connectError: "Impossible de se connecter au service de compte : {error}",
      notAuthorized: "Ce compte n’est pas autorisé pour l’accès équipe ou enseignant.",
      notAuthorizedWorkspace: "Ce compte n’est pas autorisé pour l’espace équipe ou enseignant.",
      invalidCredentials: "E-mail ou mot de passe incorrect.",
      invalidCredentialsHint: "E-mail ou mot de passe incorrect. Si vous n’avez pas encore créé de compte étudiant, complétez « Créer un compte étudiant » ci-dessous (ou demandez à l’administrateur).",
      enterEmailPassword: "Veuillez saisir votre adresse e-mail et votre mot de passe.",
      signinUnavailable: "La connexion est indisponible car le service de compte n’est pas connecté.",
      couldNotSignIn: "Connexion impossible.",
      signedInPortal: "Connecté ! Ouverture de votre portail étudiant…",
      emailNotConfirmedHint: "Votre e-mail ({email}) n’a pas encore été confirmé. Ouvrez le lien de confirmation dans votre boîte de réception ou saisissez le code ci-dessous.",
      emailConfirmRequired: "Veuillez confirmer le lien reçu par e-mail ou demander à votre administrateur d’activer votre accès étudiant.",
      signupUnavailable: "La création de compte est indisponible car le service de compte n’est pas connecté.",
      fullNameMin: "Veuillez saisir votre nom complet (au moins 2 caractères).",
      passwordMin: "Le mot de passe doit contenir au moins 8 caractères.",
      adminPasswordMin: "Le mot de passe administrateur doit contenir au moins 8 caractères.",
      validEmailRequired: "Veuillez saisir une adresse e-mail valide.",
      disposableEmailBlocked: "Les adresses e-mail temporaires, de test ou jetables ne sont pas autorisées. Veuillez utiliser une véritable adresse e-mail.",
      realEmailRequired: "Veuillez saisir une véritable adresse e-mail capable de recevoir des messages.",
      alreadyRegistered: "Un compte avec cette adresse e-mail existe déjà. Connectez-vous, cliquez sur « Mot de passe oublié ? » ou demandez à l’administrateur de réinitialiser votre accès.",
      alreadyRegisteredShort: "Un compte avec cette adresse e-mail est déjà enregistré. Connectez-vous ou réinitialisez votre mot de passe.",
      signupFailed: "Nous n’avons pas pu créer votre compte. Veuillez réessayer.",
      studentSignupFailed: "Nous n’avons pas pu créer votre compte étudiant. Veuillez réessayer.",
      studentAccountCreated: "Compte étudiant créé ! Ouverture de votre portail étudiant…",
      accountCreated: "Compte créé ! Ouverture de votre portail étudiant…",
      verificationSent: "Vérification envoyée à {email}. Consultez votre boîte de réception et saisissez le code ci-dessous ou cliquez sur le lien de confirmation.",
      verificationPrompt: "Nous avons envoyé un code de vérification à {email}. Saisissez le code reçu pour vérifier votre compte.",
      registerFirst: "Veuillez d’abord vous inscrire ou vous connecter.",
      enterSixDigit: "Saisissez le code de vérification à 6 chiffres envoyé par e-mail.",
      verifiedOpening: "E-mail vérifié ! Ouverture de votre compte étudiant…",
      verificationDoneSignIn: "Vérification terminée, veuillez vous connecter avec votre e-mail et mot de passe.",
      verificationFailed: "Échec de la vérification : {error}",
      checkCodeTryAgain: "Vérifiez votre code et réessayez.",
      resentCode: "Un nouveau code de vérification a été envoyé à {email}. Vérifiez votre boîte de réception ou vos spams.",
      resendFailed: "Impossible de renvoyer le code de vérification : {error}",
      claimFailed: "Impossible d’activer le compte administrateur.",
      adminReady: "Compte administrateur prêt ! Ouverture de l’espace…",
      resetUnavailableDisconnected: "La récupération du mot de passe est indisponible car le service de compte n’est pas connecté.",
      completeSecurityCheck: "Complétez le contrôle de sécurité avant de demander une réinitialisation.",
      resetSent: "Si un compte existe pour cette adresse e-mail, un lien sécurisé de réinitialisation y sera envoyé.",
      resetFailed: "Impossible d’envoyer l’e-mail de réinitialisation : {error}",
      turnstileLoadFailed: "Le contrôle de sécurité n’a pas pu être chargé. Veuillez réessayer plus tard.",
      turnstileError: "Le contrôle de sécurité a échoué. Veuillez réessayer plus tard."
    }
  },
  es: {
    nav: {
      aria: "Navegación de cuenta",
      adminLogin: "Acceso admin",
      studentLogin: "Acceso estudiante",
      home: "Inicio"
    },
    common: {
      emailLabel: "Correo electrónico",
      passwordLabel: "Contraseña",
      forgotPassword: "¿Olvidaste tu contraseña?"
    },
    student: {
      docTitle: "Acceso Estudiante | S+ Academy",
      kicker: "Área de estudiantes S+ Academy",
      title: "Acceso de estudiantes",
      subtitle: "Inicia sesión para ver tu cuenta, acceso a los cursos y detalles de inscripción.",
      signInBtn: "Iniciar sesión",
      newStudentBtn: "¿Nuevo estudiante? Crear una cuenta de estudiante",
      resetNote: "Enviaremos un enlace seguro de restablecimiento al correo registrado en tu cuenta.",
      footerNote: "Solo los dominios de correo reales verificados pueden registrarse y reservar clases en el portal."
    },
    admin: {
      docTitle: "Acceso Equipo y Profesores | S+ Academy",
      kicker: "Espacio de Equipo y Profesores S+ Academy",
      title: "Acceso Equipo y Profesores",
      subtitle: "Solo inicio de sesión. Las cuentas de profesores se crean exclusivamente por el administrador en el panel interno.",
      emailLabel: "Correo de equipo o profesor",
      signInBtn: "Entrar al espacio",
      resetNote: "Los administradores pueden solicitar un correo de restablecimiento; los profesores deben contactar al administrador.",
      resetEmailLabel: "Correo de la cuenta",
      footerNote: "Los profesores no pueden registrarse desde la web pública. Solo el administrador crea cuentas docentes en el panel interno."
    },
    claim: {
      heading: "Configuración de acceso del propietario administrador",
      note: "Configuración única para que el propietario de la academia acceda al panel. Los profesores no pueden usar este formulario.",
      fullName: "Nombre completo del propietario",
      fullNamePlaceholder: "ej. Chihab",
      email: "Correo del administrador",
      emailPlaceholder: "tu@tudominio.com",
      password: "Crear contraseña de administrador (mín. 8 caracteres)",
      submitBtn: "Activar cuenta de administrador"
    },
    reset: {
      heading: "Restablecer contraseña",
      sendBtn: "Enviar correo de restablecimiento",
      backBtn: "Volver al inicio de sesión"
    },
    signup: {
      summary: "Crear una cuenta de estudiante",
      note: "Usa tu correo electrónico personal real para crear tu cuenta de estudiante. El registro nunca otorga acceso de administrador.",
      fullName: "Nombre completo",
      realEmail: "Correo electrónico real",
      password: "Contraseña (al menos 8 caracteres)",
      submitBtn: "Crear cuenta de estudiante"
    },
    verify: {
      heading: "Verifica tu correo electrónico",
      noteBefore: "Introduce el código de verificación de 6 dígitos enviado a ",
      defaultEmailLabel: "tu correo",
      noteAfter: " (revisa spam o promociones si es necesario), o abre el enlace de confirmación en ese correo para activar tu cuenta.",
      codeLabel: "Código de verificación",
      codePlaceholder: "Código de 6 dígitos",
      submitBtn: "Verificar correo e iniciar sesión",
      resendBtn: "Reenviar código de verificación",
      resendCooldown: "Reenviar código ({s}s)"
    },
    status: {
      connecting: "Conectando con el servicio seguro de cuentas…",
      unavailable: "El inicio de sesión no está disponible temporalmente mientras la academia configura el servicio seguro.",
      bookingSignupPrompt: "Crea tu cuenta de estudiante abajo para reservar tu clase.",
      bookingPrompt: "Inicia sesión en tu cuenta de estudiante o crea una abajo para reservar tu clase.",
      studentPrompt: "Inicia sesión en tu cuenta de estudiante o crea una nueva cuenta abajo.",
      resetUnavailableChecking: "La recuperación de contraseña no está disponible mientras se comprueba el servicio seguro.",
      resetUnavailableConfig: "La recuperación de contraseña no está disponible hasta que se configure el servicio seguro.",
      verifyCancelPrompt: "Inicia sesión con tu correo y contraseña, o crea una cuenta de estudiante.",
      verifyRequiredNotice: "Inicia sesión con tu correo y contraseña de estudiante abajo.",
      bookingRealSignupPrompt: "Crea tu cuenta de estudiante real abajo para reservar tu clase.",
      claimPrompt: "Activa la cuenta de administrador arriba o inicia sesión con tus credenciales de equipo/profesor.",
      studentReady: "Acceso de estudiante listo.",
      serviceConnected: "Servicio seguro de cuentas conectado.",
      staffReady: "Acceso de equipo y profesores listo.",
      connectError: "No se pudo conectar con el servicio de cuentas: {error}",
      notAuthorized: "Esta cuenta no está autorizada para acceso de equipo o profesor.",
      notAuthorizedWorkspace: "Esta cuenta no está autorizada para el espacio de equipo o profesor.",
      invalidCredentials: "Correo o contraseña incorrectos.",
      invalidCredentialsHint: "Correo o contraseña incorrectos. Si aún no creaste tu cuenta de estudiante, completa «Crear una cuenta de estudiante» abajo (o pide ayuda al administrador).",
      enterEmailPassword: "Introduce tu correo electrónico y contraseña.",
      signinUnavailable: "El inicio de sesión no está disponible porque el servicio de cuentas no está conectado.",
      couldNotSignIn: "No se pudo iniciar sesión.",
      signedInPortal: "¡Sesión iniciada! Abriendo tu portal de estudiante…",
      emailNotConfirmedHint: "Tu correo ({email}) aún no ha sido confirmado. Abre el enlace de confirmación en tu bandeja o introduce el código abajo.",
      emailConfirmRequired: "Confirma el enlace en tu correo o solicita al administrador que active tu acceso de estudiante.",
      signupUnavailable: "La creación de cuentas no está disponible porque el servicio no está conectado.",
      fullNameMin: "Introduce tu nombre completo (al menos 2 caracteres).",
      passwordMin: "La contraseña debe tener al menos 8 caracteres.",
      adminPasswordMin: "La contraseña de administrador debe tener al menos 8 caracteres.",
      validEmailRequired: "Introduce un correo electrónico válido.",
      disposableEmailBlocked: "No se permiten correos temporales, de prueba o desechables. Usa un correo electrónico real.",
      realEmailRequired: "Introduce una dirección de correo real que pueda recibir mensajes.",
      alreadyRegistered: "Ya existe una cuenta con este correo electrónico. Inicia sesión, haz clic en «¿Olvidaste tu contraseña?» o pide al administrador que restablezca tu acceso.",
      alreadyRegisteredShort: "Ya hay una cuenta registrada con este correo. Inicia sesión o restablece tu contraseña.",
      signupFailed: "No pudimos crear tu cuenta. Inténtalo de nuevo.",
      studentSignupFailed: "No pudimos crear tu cuenta de estudiante. Inténtalo de nuevo.",
      studentAccountCreated: "¡Cuenta de estudiante creada! Abriendo tu portal…",
      accountCreated: "¡Cuenta creada! Abriendo tu portal de estudiante…",
      verificationSent: "Verificación enviada a {email}. Revisa tu bandeja e introduce el código abajo o haz clic en el enlace.",
      verificationPrompt: "Enviamos un código de verificación a {email}. Introduce el código de tu correo para verificar tu cuenta.",
      registerFirst: "Por favor regístrate o inicia sesión primero.",
      enterSixDigit: "Introduce el código de verificación de 6 dígitos enviado a tu correo.",
      verifiedOpening: "¡Correo verificado! Abriendo tu cuenta de estudiante…",
      verificationDoneSignIn: "Verificación completada, inicia sesión con tu correo y contraseña.",
      verificationFailed: "Error de verificación: {error}",
      checkCodeTryAgain: "Comprueba tu código e inténtalo de nuevo.",
      resentCode: "Se envió un nuevo código de verificación a {email}. Revisa tu bandeja o spam.",
      resendFailed: "No se pudo reenviar el código de verificación: {error}",
      claimFailed: "No se pudo activar la cuenta de administrador.",
      adminReady: "¡Cuenta de administrador lista! Abriendo espacio…",
      resetUnavailableDisconnected: "La recuperación de contraseña no está disponible porque el servicio no está conectado.",
      completeSecurityCheck: "Completa la verificación de seguridad antes de solicitar el restablecimiento.",
      resetSent: "Si existe una cuenta para ese correo, se enviará allí un enlace seguro de restablecimiento.",
      resetFailed: "No se pudo enviar el correo de restablecimiento: {error}",
      turnstileLoadFailed: "No se pudo cargar la verificación de seguridad. Inténtalo más tarde.",
      turnstileError: "La verificación de seguridad falló al cargar. Inténtalo más tarde."
    }
  },
  pt: {
    nav: {
      aria: "Navegação da conta",
      adminLogin: "Login admin",
      studentLogin: "Login do aluno",
      home: "Início"
    },
    common: {
      emailLabel: "Endereço de e-mail",
      passwordLabel: "Palavra-passe",
      forgotPassword: "Esqueceu a palavra-passe?"
    },
    student: {
      docTitle: "Login do Aluno | S+ Academy",
      kicker: "Área do aluno S+ Academy",
      title: "Login do aluno",
      subtitle: "Entre para ver a sua conta, acesso aos cursos e detalhes da matrícula.",
      signInBtn: "Entrar",
      newStudentBtn: "Novo aluno? Criar uma conta de aluno",
      resetNote: "Enviaremos um link seguro de redefinição para o e-mail registado na sua conta.",
      footerNote: "Apenas domínios de e-mail reais verificados podem registar-se e marcar aulas no portal."
    },
    admin: {
      docTitle: "Login Equipa & Professores | S+ Academy",
      kicker: "Espaço Equipa & Professores S+ Academy",
      title: "Acesso Equipa & Professores",
      subtitle: "Apenas início de sessão. As contas de professores são criadas exclusivamente pelo administrador no painel interno.",
      emailLabel: "E-mail da equipa ou professor",
      signInBtn: "Entrar no espaço",
      resetNote: "Administradores podem pedir e-mail de redefinição; professores devem contactar o administrador da academia.",
      resetEmailLabel: "E-mail da conta",
      footerNote: "Professores não podem criar contas na página pública. Apenas o administrador cria contas de professores no painel interno."
    },
    claim: {
      heading: "Configuração de acesso do administrador proprietário",
      note: "Configuração única para o proprietário da academia entrar no painel. Professores não podem usar este formulário.",
      fullName: "Nome completo do proprietário",
      fullNamePlaceholder: "ex. Chihab",
      email: "E-mail do administrador",
      emailPlaceholder: "voce@seudominio.com",
      password: "Criar palavra-passe de administrador (mín. 8 caracteres)",
      submitBtn: "Ativar conta de administrador"
    },
    reset: {
      heading: "Redefinir palavra-passe",
      sendBtn: "Enviar e-mail de redefinição",
      backBtn: "Voltar ao login"
    },
    signup: {
      summary: "Criar uma conta de aluno",
      note: "Use o seu e-mail pessoal real para criar a sua conta de aluno. O registo nunca concede acesso de administrador.",
      fullName: "Nome completo",
      realEmail: "Endereço de e-mail real",
      password: "Palavra-passe (pelo menos 8 caracteres)",
      submitBtn: "Criar conta de aluno"
    },
    verify: {
      heading: "Verifique o seu endereço de e-mail",
      noteBefore: "Introduza o código de verificação de 6 dígitos enviado para ",
      defaultEmailLabel: "o seu e-mail",
      noteAfter: " (verifique spam/promoções se necessário), ou abra o link de confirmação nesse e-mail para ativar a sua conta.",
      codeLabel: "Código de verificação",
      codePlaceholder: "Código de 6 dígitos",
      submitBtn: "Verificar e-mail e entrar",
      resendBtn: "Reenviar código de verificação",
      resendCooldown: "Reenviar código ({s}s)"
    },
    status: {
      connecting: "A ligar ao serviço seguro de contas…",
      unavailable: "O login está temporariamente indisponível enquanto a academia configura o serviço seguro.",
      bookingSignupPrompt: "Crie a sua conta de aluno abaixo para marcar a sua aula.",
      bookingPrompt: "Entre na sua conta de aluno ou crie uma abaixo para marcar a sua aula.",
      studentPrompt: "Entre na sua conta de aluno ou crie uma nova conta abaixo.",
      resetUnavailableChecking: "A recuperação de palavra-passe está indisponível enquanto o serviço seguro está a ser verificado ou offline.",
      resetUnavailableConfig: "A recuperação de palavra-passe está indisponível até o serviço seguro ser configurado.",
      verifyCancelPrompt: "Entre com o seu e-mail e palavra-passe, ou crie uma conta de aluno.",
      verifyRequiredNotice: "Por favor, entre com o seu e-mail e palavra-passe de aluno abaixo.",
      bookingRealSignupPrompt: "Crie a sua conta de aluno real abaixo para marcar a sua aula.",
      claimPrompt: "Ative a conta de administrador acima ou entre com as credenciais de equipa/professor.",
      studentReady: "Login do aluno pronto.",
      serviceConnected: "Serviço seguro de contas ligado.",
      staffReady: "Login de equipa e professores pronto.",
      connectError: "Não foi possível ligar ao serviço de contas: {error}",
      notAuthorized: "Esta conta não tem autorização para acesso de equipa ou professor.",
      notAuthorizedWorkspace: "Esta conta não tem autorização para o espaço de equipa ou professor.",
      invalidCredentials: "E-mail ou palavra-passe inválidos.",
      invalidCredentialsHint: "E-mail ou palavra-passe inválidos. Se ainda não criou uma conta de aluno, preencha «Criar uma conta de aluno» abaixo (ou peça ajuda ao administrador).",
      enterEmailPassword: "Introduza o seu endereço de e-mail e palavra-passe.",
      signinUnavailable: "O início de sessão está indisponível porque o serviço de contas não está ligado.",
      couldNotSignIn: "Não foi possível entrar.",
      signedInPortal: "Sessão iniciada! A abrir o seu portal do aluno…",
      emailNotConfirmedHint: "O seu e-mail ({email}) ainda não foi confirmado. Abra o link de confirmação na sua caixa de entrada ou introduza o código abaixo.",
      emailConfirmRequired: "Confirme o link no seu e-mail ou peça ao administrador para ativar o seu acesso.",
      signupUnavailable: "A criação de conta está indisponível porque o serviço não está ligado.",
      fullNameMin: "Introduza o seu nome completo (pelo menos 2 caracteres).",
      passwordMin: "A palavra-passe deve ter pelo menos 8 caracteres.",
      adminPasswordMin: "A palavra-passe de administrador deve ter pelo menos 8 caracteres.",
      validEmailRequired: "Introduza um endereço de e-mail válido.",
      disposableEmailBlocked: "E-mails temporários, de teste ou descartáveis não são permitidos. Use um e-mail real.",
      realEmailRequired: "Introduza um endereço de e-mail real que possa receber mensagens.",
      alreadyRegistered: "Já existe uma conta com este e-mail. Entre com a sua palavra-passe, clique em «Esqueceu a palavra-passe?» ou peça ao administrador para redefinir o acesso.",
      alreadyRegisteredShort: "Já existe uma conta registada com este e-mail. Entre ou redefina a sua palavra-passe.",
      signupFailed: "Não foi possível criar a sua conta. Tente novamente.",
      studentSignupFailed: "Não foi possível criar a sua conta de aluno. Tente novamente.",
      studentAccountCreated: "Conta de aluno criada! A abrir o seu portal…",
      accountCreated: "Conta criada! A abrir o seu portal do aluno…",
      verificationSent: "Verificação enviada para {email}. Verifique a sua caixa de entrada e introduza o código abaixo ou clique no link.",
      verificationPrompt: "Enviámos um código de verificação para {email}. Introduza o código do seu e-mail para verificar a conta.",
      registerFirst: "Registe-se ou entre primeiro.",
      enterSixDigit: "Introduza o código de verificação de 6 dígitos enviado para o seu e-mail.",
      verifiedOpening: "E-mail verificado! A abrir a sua conta de aluno…",
      verificationDoneSignIn: "Verificação concluída, entre com o seu e-mail e palavra-passe.",
      verificationFailed: "Falha na verificação: {error}",
      checkCodeTryAgain: "Verifique o código e tente novamente.",
      resentCode: "Um novo código de verificação foi enviado para {email}. Verifique a caixa de entrada ou spam.",
      resendFailed: "Não foi possível reenviar o código de verificação: {error}",
      claimFailed: "Não foi possível ativar a conta de administrador.",
      adminReady: "Conta de administrador pronta! A abrir o espaço…",
      resetUnavailableDisconnected: "A recuperação está indisponível porque o serviço de contas não está ligado.",
      completeSecurityCheck: "Conclua a verificação de segurança antes de pedir a redefinição.",
      resetSent: "Se existir uma conta para esse e-mail, será enviado um link seguro de redefinição.",
      resetFailed: "Não foi possível enviar o e-mail de redefinição: {error}",
      turnstileLoadFailed: "Não foi possível carregar a verificação de segurança. Tente mais tarde.",
      turnstileError: "A verificação de segurança falhou ao carregar. Tente mais tarde."
    }
  },
  zh: {
    nav: {
      aria: "账户导航",
      adminLogin: "管理员登录",
      studentLogin: "学生登录",
      home: "首页"
    },
    common: {
      emailLabel: "电子邮箱",
      passwordLabel: "密码",
      forgotPassword: "忘记密码？"
    },
    student: {
      docTitle: "学生登录 | S+ Academy",
      kicker: "S+ Academy 学生专区",
      title: "学生登录",
      subtitle: "登录查看您的账户、课程权限与报名详情。",
      signInBtn: "登录",
      newStudentBtn: "新学生？创建学生账户",
      resetNote: "我们将向您账户注册的邮箱发送安全重置链接。",
      footerNote: "仅验证通过的真实邮箱域名可在学生门户注册和预约课程。"
    },
    admin: {
      docTitle: "教职员工登录 | S+ Academy",
      kicker: "S+ Academy 员工与教师工作区",
      title: "员工与教师登录",
      subtitle: "仅限登录。教师账户仅由管理员在后台创建。",
      emailLabel: "员工或教师邮箱",
      signInBtn: "登录工作区",
      resetNote: "管理员可申请密码重置邮件；教师请联系学院管理员更新凭据。",
      resetEmailLabel: "账户邮箱",
      footerNote: "教师无法从前台注册或创建账户。只有管理员可在后台工作区创建教师账户。"
    },
    claim: {
      heading: "所有者管理员访问设置",
      note: "学院所有者登录后台的一次性设置。教师不可使用此表单，也无法在前台创建账户。",
      fullName: "所有者姓名",
      fullNamePlaceholder: "例如：Chihab",
      email: "管理员邮箱",
      emailPlaceholder: "you@yourdomain.com",
      password: "创建管理员密码（至少 8 位）",
      submitBtn: "激活所有者管理员账户"
    },
    reset: {
      heading: "重置密码",
      sendBtn: "发送密码重置邮件",
      backBtn: "返回登录"
    },
    signup: {
      summary: "创建学生账户",
      note: "请使用您的真实个人邮箱创建学生账户。注册不会授予任何管理员权限。",
      fullName: "姓名",
      realEmail: "真实电子邮箱",
      password: "密码（至少 8 位）",
      submitBtn: "创建学生账户"
    },
    verify: {
      heading: "验证您的电子邮箱",
      noteBefore: "请输入发送至 ",
      defaultEmailLabel: "您的邮箱",
      noteAfter: " 的 6 位验证码（如有需要请检查垃圾邮件/推广邮件），或点击邮件中的确认链接激活学生账户。",
      codeLabel: "验证码",
      codePlaceholder: "输入 6 位验证码",
      submitBtn: "验证邮箱并登录",
      resendBtn: "重新发送验证码",
      resendCooldown: "重新发送 ({s}s)"
    },
    status: {
      connecting: "正在连接安全账户服务…",
      unavailable: "学院正在配置安全账户服务，登录暂时不可用。",
      bookingSignupPrompt: "请在下方创建您的学生账户以预约课程。",
      bookingPrompt: "请在下方登录学生账户或创建新账户以预约课程。",
      studentPrompt: "请在下方登录您的学生账户或创建新账户。",
      resetUnavailableChecking: "正在检查安全账户服务或服务离线，密码找回暂不可用。",
      resetUnavailableConfig: "安全账户服务配置完成前，密码找回暂不可用。",
      verifyCancelPrompt: "请使用邮箱和密码登录，或创建学生账户。",
      verifyRequiredNotice: "请在下方使用您的学生邮箱和密码登录。",
      bookingRealSignupPrompt: "请在下方创建您的真实学生账户以预约课程。",
      claimPrompt: "请在上方激活管理员账户，或使用员工/教师凭据登录。",
      studentReady: "学生登录已就绪。",
      serviceConnected: "安全账户服务已连接。",
      staffReady: "员工与教师登录已就绪。",
      connectError: "无法连接账户服务：{error}",
      notAuthorized: "该账户无权访问员工或教师区。",
      notAuthorizedWorkspace: "该账户无权访问员工或教师工作区。",
      invalidCredentials: "邮箱或密码无效。",
      invalidCredentialsHint: "邮箱或密码无效。如果您尚未创建学生账户，请完成下方的“创建学生账户”（或联系学院管理员设置密码）。",
      enterEmailPassword: "请输入电子邮箱和密码。",
      signinUnavailable: "账户服务未连接，无法登录。",
      couldNotSignIn: "无法登录。",
      signedInPortal: "登录成功！正在打开学生门户…",
      emailNotConfirmedHint: "您的邮箱（{email}）尚未确认。请打开收件箱中的确认链接或输入下方验证码。",
      emailConfirmRequired: "请点击邮箱中的确认链接，或联系管理员激活您的学生登录。",
      signupUnavailable: "账户服务未连接，无法创建账户。",
      fullNameMin: "请输入您的全名（至少 2 个字符）。",
      passwordMin: "密码至少需要 8 个字符。",
      adminPasswordMin: "管理员密码至少需要 8 个字符。",
      validEmailRequired: "请输入有效的电子邮箱地址。",
      disposableEmailBlocked: "不允许使用临时、测试或一次性邮箱，请使用真实邮箱。",
      realEmailRequired: "请输入可正常接收邮件的真实邮箱地址。",
      alreadyRegistered: "该邮箱已注册。请直接登录、点击“忘记密码？”重置，或联系管理员重置登录。",
      alreadyRegisteredShort: "该邮箱已注册账户，请直接登录或重置密码。",
      signupFailed: "无法创建您的账户，请重试。",
      studentSignupFailed: "无法创建您的学生账户，请重试。",
      studentAccountCreated: "学生账户已创建！正在打开学生门户…",
      accountCreated: "账户已创建！正在打开学生门户…",
      verificationSent: "验证邮件已发送至 {email}。请查收并输入下方验证码或点击确认链接。",
      verificationPrompt: "我们已向 {email} 发送验证码，请输入邮件中的验证码完成验证。",
      registerFirst: "请先注册或登录。",
      enterSixDigit: "请输入发送至您邮箱的 6 位验证码。",
      verifiedOpening: "邮箱已验证！正在打开您的学生账户…",
      verificationDoneSignIn: "验证已完成，请使用您的邮箱和密码登录。",
      verificationFailed: "验证失败：{error}",
      checkCodeTryAgain: "请检查验证码后重试。",
      resentCode: "新验证码已发送至 {email}。请查收收件箱或垃圾邮件箱。",
      resendFailed: "无法重新发送验证码：{error}",
      claimFailed: "无法激活管理员账户。",
      adminReady: "管理员账户已就绪！正在打开工作区…",
      resetUnavailableDisconnected: "账户服务未连接，密码找回不可用。",
      completeSecurityCheck: "请先完成安全验证后再申请重置密码。",
      resetSent: "如果该邮箱关联了账户，安全重置链接将发送至该邮箱。",
      resetFailed: "无法发送密码重置邮件：{error}",
      turnstileLoadFailed: "安全验证无法加载，请稍后再试。",
      turnstileError: "安全验证加载失败，请稍后再试。"
    }
  },
  ar: {
    nav: {
      aria: "تنقل الحساب",
      adminLogin: "دخول الإدارة",
      studentLogin: "دخول الطالب",
      home: "الرئيسية"
    },
    common: {
      emailLabel: "البريد الإلكتروني",
      passwordLabel: "كلمة المرور",
      forgotPassword: "هل نسيت كلمة المرور؟"
    },
    student: {
      docTitle: "تسجيل دخول الطالب | S+ Academy",
      kicker: "منطقة الطالب في أكاديمية S+",
      title: "تسجيل دخول الطالب",
      subtitle: "سجّل الدخول لعرض حسابك، والوصول إلى الدورات، وتفاصيل التسجيل.",
      signInBtn: "تسجيل الدخول",
      newStudentBtn: "طالب جديد؟ أنشئ حساب طالب",
      resetNote: "سنرسل رابط إعادة تعيين آمن إلى البريد الإلكتروني المسجل في حسابك.",
      footerNote: "يمكن فقط لنطاقات البريد الإلكتروني الحقيقية المُتحقَّق منها التسجيل وحجز الحصص داخل بوابة الطالب."
    },
    admin: {
      docTitle: "دخول الإدارة والمعلمين | S+ Academy",
      kicker: "مساحة عمل الإدارة والمعلمين في S+ Academy",
      title: "تسجيل دخول الإدارة والمعلمين",
      subtitle: "لتسجيل الدخول فقط. يتم إنشاء حسابات المعلمين حصريًا من قِبل المدير داخل لوحة التحكم.",
      emailLabel: "بريد الإدارة أو المعلم",
      signInBtn: "الدخول إلى مساحة العمل",
      resetNote: "يمكن للمديرين طلب بريد إعادة تعيين؛ وعلى المعلمين التواصل مع مدير الأكاديمية لتحديث بياناتهم.",
      resetEmailLabel: "بريد الحساب",
      footerNote: "لا يمكن للمعلمين التسجيل من الواجهة الأمامية. المدير فقط هو من ينشئ حسابات المعلمين داخل لوحة التحكم."
    },
    claim: {
      heading: "إعداد وصول المالك المدير",
      note: "إعداد لمرة واحدة لمالك الأكاديمية للدخول إلى لوحة التحكم. لا يمكن للمعلمين استخدام هذا النموذج.",
      fullName: "الاسم الكامل للمالك",
      fullNamePlaceholder: "مثال: Chihab",
      email: "البريد الإلكتروني للمدير",
      emailPlaceholder: "you@yourdomain.com",
      password: "أنشئ كلمة مرور المدير (8 أحرف على الأقل)",
      submitBtn: "تفعيل حساب المالك المدير"
    },
    reset: {
      heading: "إعادة تعيين كلمة المرور",
      sendBtn: "إرسال رابط إعادة التعيين",
      backBtn: "العودة لتسجيل الدخول"
    },
    signup: {
      summary: "إنشاء حساب طالب",
      note: "استخدم بريدك الإلكتروني الشخصي الحقيقي لإنشاء حساب الطالب. التسجيل لا يمنح صلاحيات المدير أبدًا.",
      fullName: "الاسم الكامل",
      realEmail: "البريد الإلكتروني الحقيقي",
      password: "كلمة المرور (8 أحرف على الأقل)",
      submitBtn: "إنشاء حساب طالب"
    },
    verify: {
      heading: "تحقق من بريدك الإلكتروني",
      noteBefore: "أدخل رمز التحقق المكون من 6 أرقام المرسل إلى ",
      defaultEmailLabel: "بريدك الإلكتروني",
      noteAfter: " (تحقق من الرسائل غير المرغوب فيها إذا لزم الأمر)، أو افتح رابط التأكيد في ذلك البريد لتفعيل حساب الطالب.",
      codeLabel: "رمز التحقق",
      codePlaceholder: "أدخل الرمز المكون من 6 أرقام",
      submitBtn: "تأكيد البريد وتسجيل الدخول",
      resendBtn: "إعادة إرسال رمز التحقق",
      resendCooldown: "إعادة الإرسال ({s}ث)"
    },
    status: {
      connecting: "جارٍ الاتصال بخدمة الحسابات الآمنة…",
      unavailable: "تسجيل الدخول غير متاح مؤقتًا بينما تقوم الأكاديمية بإعداد خدمة الحسابات الآمنة.",
      bookingSignupPrompt: "أنشئ حساب الطالب أدناه لحجز حصتك.",
      bookingPrompt: "سجّل الدخول إلى حساب الطالب أو أنشئ حسابًا جديدًا أدناه لحجز حصتك.",
      studentPrompt: "سجّل الدخول إلى حساب الطالب أو أنشئ حسابًا جديدًا أدناه.",
      resetUnavailableChecking: "استعادة كلمة المرور غير متاحة أثناء فحص الخدمة الآمنة أو توقفها.",
      resetUnavailableConfig: "استعادة كلمة المرور غير متاحة حتى يتم إعداد الخدمة الآمنة.",
      verifyCancelPrompt: "سجّل الدخول ببريدك وكلمة المرور، أو أنشئ حساب طالب.",
      verifyRequiredNotice: "يرجى تسجيل الدخول ببريد الطالب وكلمة المرور أدناه.",
      bookingRealSignupPrompt: "أنشئ حساب الطالب الحقيقي أدناه لحجز حصتك.",
      claimPrompt: "فعّل حساب المدير أعلاه أو سجّل الدخول ببيانات الإدارة/المعلم.",
      studentReady: "تسجيل دخول الطالب جاهز.",
      serviceConnected: "تم الاتصال بخدمة الحسابات الآمنة.",
      staffReady: "تسجيل دخول الإدارة والمعلمين جاهز.",
      connectError: "تعذّر الاتصال بخدمة الحسابات: {error}",
      notAuthorized: "هذا الحساب غير مخوّل للوصول إلى مساحة الإدارة أو المعلمين.",
      notAuthorizedWorkspace: "هذا الحساب غير مخوّل للدخول إلى مساحة عمل الإدارة أو المعلمين.",
      invalidCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      invalidCredentialsHint: "البريد الإلكتروني أو كلمة المرور غير صحيحة. إذا لم تنشئ حساب طالب بعد، أكمل «إنشاء حساب طالب» أدناه (أو اطلب من المدير ضبط كلمة المرور).",
      enterEmailPassword: "يرجى إدخال البريد الإلكتروني وكلمة المرور.",
      signinUnavailable: "تسجيل الدخول غير متاح لأن خدمة الحسابات غير متصلة.",
      couldNotSignIn: "تعذّر تسجيل الدخول.",
      signedInPortal: "تم تسجيل الدخول! جارٍ فتح بوابة الطالب…",
      emailNotConfirmedHint: "لم يتم تأكيد بريدك ({email}) بعد. افتح رابط التأكيد في بريدك أو أدخل رمز التحقق أدناه.",
      emailConfirmRequired: "يرجى تأكيد رابط البريد الإلكتروني أو الطلب من المدير تفعيل حساب الطالب.",
      signupUnavailable: "إنشاء الحساب غير متاح لأن خدمة الحسابات غير متصلة.",
      fullNameMin: "يرجى إدخال الاسم الكامل (حرفان على الأقل).",
      passwordMin: "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.",
      adminPasswordMin: "يجب أن تتكون كلمة مرور المدير من 8 أحرف على الأقل.",
      validEmailRequired: "يرجى إدخال عنوان بريد إلكتروني صالح.",
      disposableEmailBlocked: "لا يُسمح برسائل البريد المؤقتة أو التجريبية. يرجى استخدام بريد إلكتروني حقيقي.",
      realEmailRequired: "يرجى إدخال بريد إلكتروني حقيقي يمكنه استقبال الرسائل.",
      alreadyRegistered: "يوجد حساب بهذا البريد الإلكتروني بالفعل. سجّل الدخول أو اضغط «هل نسيت كلمة المرور؟» أو تواصل مع المدير.",
      alreadyRegisteredShort: "يوجد حساب مسجل بهذا البريد الإلكتروني بالفعل. سجّل الدخول أو أعد تعيين كلمة المرور.",
      signupFailed: "تعذّر إنشاء حسابك. يرجى المحاولة مرة أخرى.",
      studentSignupFailed: "تعذّر إنشاء حساب الطالب. يرجى المحاولة مرة أخرى.",
      studentAccountCreated: "تم إنشاء حساب الطالب! جارٍ فتح بوابة الطالب…",
      accountCreated: "تم إنشاء الحساب! جارٍ فتح بوابة الطالب…",
      verificationSent: "تم إرسال التحقق إلى {email}. تفقّد بريدك وأدخل الرمز أدناه أو اضغط رابط التأكيد.",
      verificationPrompt: "أرسلنا رمز تحقق إلى {email}. أدخل الرمز من بريدك لتأكيد حسابك.",
      registerFirst: "يرجى التسجيل أو تسجيل الدخول أولًا.",
      enterSixDigit: "أدخل رمز التحقق المكون من 6 أرقام المرسل إلى بريدك.",
      verifiedOpening: "تم التحقق من البريد! جارٍ فتح حساب الطالب…",
      verificationDoneSignIn: "اكتمل التحقق، يرجى تسجيل الدخول ببريدك وكلمة المرور.",
      verificationFailed: "فشل التحقق: {error}",
      checkCodeTryAgain: "تحقق من الرمز وحاول مرة أخرى.",
      resentCode: "تم إرسال رمز تحقق جديد إلى {email}. راجع البريد الوارد أو البريد غير المرغوب فيه.",
      resendFailed: "تعذّر إعادة إرسال رمز التحقق: {error}",
      claimFailed: "تعذّر تفعيل حساب المدير.",
      adminReady: "حساب المدير جاهز! جارٍ فتح مساحة العمل…",
      resetUnavailableDisconnected: "استعادة كلمة المرور غير متاحة لأن خدمة الحسابات غير متصلة.",
      completeSecurityCheck: "أكمل التحقق الأمني قبل طلب إعادة تعيين كلمة المرور.",
      resetSent: "إذا كان هناك حساب لهذا البريد الإلكتروني، فسيُرسل إليه رابط آمن لإعادة التعيين.",
      resetFailed: "تعذّر إرسال بريد إعادة التعيين: {error}",
      turnstileLoadFailed: "تعذّر تحميل التحقق الأمني. يرجى المحاولة لاحقًا.",
      turnstileError: "فشل تحميل التحقق الأمني. يرجى المحاولة لاحقًا."
    }
  }
};

function getDict() {
  const lang = window.SplusI18n ? window.SplusI18n.getLang() : "en";
  return authDict[lang] || authDict.en;
}

function t(path, vars = {}) {
  const dict = getDict();
  let val = window.SplusI18n ? window.SplusI18n.getNested(dict, path) : undefined;
  if (typeof val !== "string") {
    val = window.SplusI18n ? window.SplusI18n.getNested(authDict.en, path) : path;
  }
  if (typeof val !== "string") return path;
  return val.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ""));
}

let activeStatusState = { key: "status.connecting", kind: "info", vars: {} };
let activeCooldownRemaining = 0;
let localAuthAvailable = false;
let localStudentAuthAvailable = false;

let resetCaptchaToken = "";
let resetCaptchaWidgetId = null;
let captchaScriptPromise;
let authServiceAvailable = false;
let pendingVerification = null; // { email: string, otpType: "signup" | "email" }
let resendCooldownTimer = null;

function applyPortalI18n() {
  const lang = window.SplusI18n ? window.SplusI18n.getLang() : "en";
  if (window.SplusI18n) {
    window.SplusI18n.applyDictionary(authDict, lang);
  }
  document.title = t(pageRole === "admin" ? "admin.docTitle" : "student.docTitle");

  if (message && activeStatusState) {
    if (activeStatusState.raw) {
      message.textContent = activeStatusState.raw;
      message.dataset.kind = activeStatusState.kind;
    } else if (activeStatusState.key) {
      message.textContent = activeStatusState.key === "__empty__" ? "" : t(activeStatusState.key, activeStatusState.vars);
      message.dataset.kind = activeStatusState.kind;
    }
  }

  if (pendingVerification && verifyEmailLabel) {
    verifyEmailLabel.textContent = pendingVerification.email;
  }

  if (resendCodeBtn) {
    if (activeCooldownRemaining > 0) {
      resendCodeBtn.textContent = t("verify.resendCooldown", { s: activeCooldownRemaining });
    } else {
      resendCodeBtn.textContent = t("verify.resendBtn");
    }
  }
}

window.SplusI18n?.mountLanguageSelect(".portal-header-links");
applyPortalI18n();
window.addEventListener("splus:langchange", applyPortalI18n);

const BLOCKED_DISPOSABLE_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "test.org",
  "test.net",
  "fake.com",
  "fakeinbox.com",
  "invalid.com",
  "localhost",
  "mailinator.com",
  "guerrillamail.com",
  "guerrillamail.org",
  "guerrillamail.net",
  "sharklasers.com",
  "tempmail.com",
  "temp-mail.org",
  "temp-mail.io",
  "10minutemail.com",
  "10minutemail.net",
  "yopmail.com",
  "yopmail.fr",
  "trashmail.com",
  "throwawaymail.com",
  "getnada.com",
  "dispostable.com",
  "maildrop.cc",
  "mintemail.com",
  "mytemp.email",
  "mohmal.com",
  "emailondeck.com",
  "burnermail.io"
]);

function showMessage(text, kind = "info") {
  activeStatusState = { raw: text, kind };
  message.textContent = text;
  message.dataset.kind = kind;
}

function showStatus(key, kind = "info", vars = {}) {
  activeStatusState = { key, kind, vars };
  message.textContent = key === "__empty__" ? "" : t(key, vars);
  message.dataset.kind = kind;
}

function signupErrorMessage(error) {
  const errorMessage = error?.message || "";
  const errorCode = error?.code?.toLowerCase();
  if (
    errorCode === "user_already_exists" ||
    errorCode === "email_exists" ||
    /\b(already registered|already exists)\b/i.test(errorMessage)
  ) {
    return t("status.alreadyRegistered");
  }
  return errorMessage || t("status.signupFailed");
}

function setFormBusy(form, busy) {
  if (!form) return;
  form.querySelectorAll("button, input").forEach((control) => {
    control.disabled = busy;
  });
}

function withLangPath(path) {
  return window.SplusI18n ? window.SplusI18n.withLang(path) : path;
}

function getStudentRedirectUrl() {
  const target = nextTarget === "booking" ? "student.html?book=1#book-class" : "student.html";
  return new URL(withLangPath(target), window.location.href).href;
}

function studentRedirect() {
  window.location.replace(getStudentRedirectUrl());
}

function adminRedirect() {
  window.location.replace(new URL(withLangPath("admin.html"), window.location.href).href);
}

function showVerificationStep(email, otpType, customKey = "", customVars = {}) {
  pendingVerification = { email, otpType };
  loginForm.hidden = true;
  if (resetForm) resetForm.hidden = true;
  if (signupDetails) signupDetails.hidden = true;
  if (verifyForm) {
    verifyForm.hidden = false;
    verifyForm.reset();
    if (verifyEmailLabel) verifyEmailLabel.textContent = email;
    verifyForm.elements.code?.focus();
  }
  if (customKey) {
    showStatus(customKey, "success", customVars);
  } else {
    showStatus("status.verificationPrompt", "success", { email });
  }
  startResendCooldown(30);
}

function hideVerificationStep() {
  pendingVerification = null;
  activeCooldownRemaining = 0;
  if (resendCooldownTimer) {
    window.clearInterval(resendCooldownTimer);
    resendCooldownTimer = null;
  }
  if (resendCodeBtn) {
    resendCodeBtn.disabled = false;
    resendCodeBtn.textContent = t("verify.resendBtn");
  }
  if (verifyForm) verifyForm.hidden = true;
  if (signupDetails) signupDetails.hidden = false;
  loginForm.hidden = false;
}

function startResendCooldown(seconds = 30) {
  if (!resendCodeBtn) return;
  if (resendCooldownTimer) window.clearInterval(resendCooldownTimer);
  activeCooldownRemaining = seconds;
  resendCodeBtn.disabled = true;
  resendCodeBtn.textContent = t("verify.resendCooldown", { s: activeCooldownRemaining });
  resendCooldownTimer = window.setInterval(() => {
    activeCooldownRemaining -= 1;
    if (activeCooldownRemaining <= 0) {
      activeCooldownRemaining = 0;
      window.clearInterval(resendCooldownTimer);
      resendCooldownTimer = null;
      resendCodeBtn.disabled = false;
      resendCodeBtn.textContent = t("verify.resendBtn");
    } else {
      resendCodeBtn.textContent = t("verify.resendCooldown", { s: activeCooldownRemaining });
    }
  }, 1000);
}

async function validateRealEmail(email) {
  const normalized = String(email || "").trim().toLowerCase();
  const emailRegex = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
  if (!emailRegex.test(normalized) || normalized.length > 254) {
    throw new Error(t("status.validEmailRequired"));
  }

  const domain = normalized.split("@")[1] || "";
  const tld = domain.split(".").pop() || "";
  if (
    !domain ||
    BLOCKED_DISPOSABLE_DOMAINS.has(domain) ||
    tld === "local" ||
    tld === "internal" ||
    tld === "invalid" ||
    tld === "test" ||
    tld === "localhost" ||
    tld.length < 2
  ) {
    throw new Error(t("status.disposableEmailBlocked"));
  }

  if (hasLocalApi) {
    let response;
    try {
      response = await fetch("api/auth/validate-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalized })
      });
    } catch {
      return normalized;
    }

    if (response.ok) {
      return normalized;
    }

    let serverError = t("status.realEmailRequired");
    try {
      const payload = await response.json();
      if (payload?.error) serverError = payload.error;
    } catch {
      // Keep fallback message when response body is not JSON.
    }
    if (response.status >= 400 && response.status < 500 && response.status !== 404) {
      throw new Error(serverError);
    }
  }

  return normalized;
}

async function ensureTurnstile() {
  if (window.turnstile) return;
  if (!captchaScriptPromise) {
    captchaScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = resolve;
      script.onerror = () => reject(new Error(t("status.turnstileLoadFailed")));
      document.head.append(script);
    });
  }
  await captchaScriptPromise;
}

async function renderResetCaptcha() {
  if (!resetForm || resetCaptchaWidgetId !== null || !turnstileConfigured) return;
  try {
    await ensureTurnstile();
    resetCaptchaWidgetId = window.turnstile.render(resetForm.querySelector("[data-reset-captcha]"), {
      sitekey: window.SPLUS_SUPABASE_CONFIG.turnstileSiteKey,
      callback: (token) => {
        resetCaptchaToken = token;
        resetForm.querySelector('button[type="submit"]').disabled = false;
      },
      "expired-callback": () => {
        resetCaptchaToken = "";
        resetForm.querySelector('button[type="submit"]').disabled = true;
      },
      "error-callback": () => {
        resetCaptchaToken = "";
        showStatus("status.turnstileError", "error");
      }
    });
    resetForm.querySelector('button[type="submit"]').disabled = true;
  } catch (error) {
    showMessage(error.message, "error");
  }
}

async function fetchLocalStaffSession() {
  if (!hasLocalApi) return null;
  try {
    const resp = await fetch("api/auth/session", {
      credentials: "same-origin",
      cache: "no-store"
    });
    if (!resp.ok) return null;
    localAuthAvailable = true;
    return await resp.json();
  } catch {
    return null;
  }
}

async function fetchLocalStudentSession() {
  if (!hasLocalApi) return null;
  try {
    const resp = await fetch("api/auth/student-session", {
      credentials: "same-origin",
      cache: "no-store"
    });
    if (!resp.ok) return null;
    localStudentAuthAvailable = true;
    return await resp.json();
  } catch {
    return null;
  }
}

async function syncBackendStudentSession(supabase) {
  if (!hasLocalApi || !supabase) return;
  try {
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    if (!token) return;
    await fetch("api/auth/student-sync", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "SPlusWorkspace",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({})
    });
  } catch {
    // Best-effort sync
  }
}

async function routeSignedInUser(supabase, user) {
  if (!user) return false;
  let staffRole = null;
  if (pageRole === "admin") {
    try {
      staffRole = await getStaffRole(supabase, user.id);
    } catch (error) {
      await supabase.auth.signOut().catch(() => null);
      throw error;
    }
  } else {
    staffRole = await getStaffRoleSafe(supabase, user.id);
  }

  if (staffRole === "admin" || staffRole === "teacher") {
    adminRedirect();
    return true;
  }

  if (pageRole === "admin") {
    await supabase.auth.signOut().catch(() => null);
    showStatus("status.notAuthorized", "error");
    return true;
  }

  await syncBackendStudentSession(supabase);
  studentRedirect();
  return true;
}

if (signupDetails && initialMode === "signup") {
  signupDetails.open = true;
}

const loginSubmitButton = loginForm.querySelector('button[type="submit"]');
const signupSubmitButton = signupForm?.querySelector('button[type="submit"]');
const resetSubmitButton = resetForm?.querySelector('button[type="submit"]');
const enableStudentControlsImmediately = pageRole === "student" && hasLocalApi;
loginSubmitButton.disabled = !enableStudentControlsImmediately;
if (signupSubmitButton) signupSubmitButton.disabled = !enableStudentControlsImmediately;
if (resetSubmitButton) resetSubmitButton.disabled = true;

if (!backendConfigured && !hasLocalApi) {
  showStatus("status.unavailable", "info");
} else if (enableStudentControlsImmediately) {
  showStatus(
    nextTarget === "booking"
      ? (initialMode === "signup" ? "status.bookingSignupPrompt" : "status.bookingPrompt")
      : "status.studentPrompt",
    "info"
  );
} else {
  showStatus("status.connecting", "info");
}

document.querySelector("[data-show-reset]")?.addEventListener("click", async () => {
  resetForm.elements.email.value = loginForm.elements.email.value.trim();
  loginForm.hidden = true;
  if (verifyForm) verifyForm.hidden = true;
  resetForm.hidden = false;
  if (authServiceAvailable) {
    showStatus("__empty__", "info");
  } else if (backendConfigured) {
    showStatus("status.resetUnavailableChecking", "info");
  } else {
    showStatus("status.resetUnavailableConfig", "info");
  }
  if (authServiceAvailable && turnstileConfigured) await renderResetCaptcha();
  else if (authServiceAvailable) resetSubmitButton.disabled = false;
});

document.querySelector("[data-cancel-reset]")?.addEventListener("click", () => {
  resetForm.reset();
  resetForm.hidden = true;
  loginForm.hidden = false;
  resetCaptchaToken = "";
  if (resetCaptchaWidgetId !== null) window.turnstile.reset(resetCaptchaWidgetId);
  resetSubmitButton.disabled = !authServiceAvailable || turnstileConfigured;
  showStatus("__empty__", "info");
});

cancelVerifyBtn?.addEventListener("click", () => {
  hideVerificationStep();
  showStatus("status.verifyCancelPrompt", "info");
});

document.querySelector("[data-open-signup]")?.addEventListener("click", () => {
  if (!signupDetails) return;
  signupDetails.hidden = false;
  signupDetails.open = true;
  const typedEmail = loginForm?.elements?.email?.value?.trim();
  if (typedEmail && signupForm?.elements?.email && !signupForm.elements.email.value) {
    signupForm.elements.email.value = typedEmail;
  }
  signupDetails.scrollIntoView({ behavior: "smooth", block: "nearest" });
  signupForm?.elements?.fullName?.focus();
});

let alreadyRedirecting = false;

if (pageRole === "admin") {
  const localSession = await fetchLocalStaffSession();
  if (localSession?.authenticated && (localSession.role === "admin" || localSession.role === "teacher")) {
    alreadyRedirecting = true;
    adminRedirect();
  } else {
    if (localAuthAvailable) {
      loginSubmitButton.disabled = false;
    }
    if (localSession?.claimRequired && claimSection) {
      claimSection.hidden = false;
    }
  }
} else if (pageRole === "student") {
  const localStudent = await fetchLocalStudentSession();
  if (localStudent?.authenticated && localStudent.user) {
    alreadyRedirecting = true;
    studentRedirect();
  } else if (localStudentAuthAvailable) {
    loginSubmitButton.disabled = false;
    if (signupSubmitButton) signupSubmitButton.disabled = false;
  }
}

if (!alreadyRedirecting && backendConfigured) {
  try {
    await checkAuthService();
    authServiceAvailable = true;
    loginSubmitButton.disabled = false;
    if (signupSubmitButton) signupSubmitButton.disabled = false;
    if (resetSubmitButton) resetSubmitButton.disabled = turnstileConfigured;
    if (verifyRequiredNotice) {
      showStatus("status.verifyRequiredNotice", "info");
    } else if (nextTarget === "booking") {
      showStatus(
        initialMode === "signup" ? "status.bookingRealSignupPrompt" : "status.bookingPrompt",
        "info"
      );
    } else if (pageRole === "admin" && claimSection && !claimSection.hidden) {
      showStatus("status.claimPrompt", "info");
    } else {
      showStatus(pageRole === "student" ? "status.studentReady" : "status.serviceConnected", "success");
    }
  } catch (error) {
    if (pageRole === "admin" && localAuthAvailable) {
      showStatus("status.staffReady", "success");
    } else if (pageRole === "student" && (localStudentAuthAvailable || hasLocalApi)) {
      loginSubmitButton.disabled = false;
      if (signupSubmitButton) signupSubmitButton.disabled = false;
      showStatus("status.studentReady", "success");
    } else {
      showStatus("status.connectError", "error", { error: error.message });
    }
  }

  if (authServiceAvailable) {
    try {
      const supabase = getSupabaseClient();
      const user = await getSignedInUser(supabase);
      await routeSignedInUser(supabase, user);
    } catch {
      // Ignore stale browser session checks and let user sign in normally
    }
  }
}

claimForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!hasLocalApi) return;

  const formData = new FormData(claimForm);
  const fullName = String(formData.get("fullName") || "").trim();
  const rawEmail = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");

  setFormBusy(claimForm, true);
  try {
    if (fullName.length < 2) {
      throw new Error(t("status.fullNameMin"));
    }
    if (password.length < 8) {
      throw new Error(t("status.adminPasswordMin"));
    }
    const email = await validateRealEmail(rawEmail);
    const resp = await fetch("api/auth/admin-claim", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "SPlusWorkspace"
      },
      body: JSON.stringify({ fullName, email, password })
    });
    const payload = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error(payload?.error || t("status.claimFailed"));
    }
    showStatus("status.adminReady", "success");
    adminRedirect();
  } catch (error) {
    showMessage(error.message, "error");
    setFormBusy(claimForm, false);
  }
});

resetForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!authServiceAvailable) {
    showStatus("status.resetUnavailableDisconnected", "error");
    return;
  }
  if (turnstileConfigured && !resetCaptchaToken) {
    showStatus("status.completeSecurityCheck", "error");
    return;
  }

  const formData = new FormData(resetForm);
  setFormBusy(resetForm, true);
  try {
    const supabase = getSupabaseClient();
    const redirectUrl = new URL(withLangPath("reset-password.html"), window.location.href);
    redirectUrl.searchParams.set("role", pageRole);
    const options = { redirectTo: redirectUrl.href };
    if (resetCaptchaToken) options.captchaToken = resetCaptchaToken;
    const { error } = await supabase.auth.resetPasswordForEmail(
      String(formData.get("email")).trim(),
      options
    );
    if (error) throw error;

    showStatus("status.resetSent", "success");
    resetForm.elements.email.value = String(formData.get("email")).trim();
  } catch (error) {
    showStatus("status.resetFailed", "error", { error: error.message });
  } finally {
    resetCaptchaToken = "";
    if (resetCaptchaWidgetId !== null) window.turnstile.reset(resetCaptchaWidgetId);
    setFormBusy(resetForm, false);
    resetSubmitButton.disabled = turnstileConfigured;
  }
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const canUseLocalStudent = pageRole === "student" && (localStudentAuthAvailable || hasLocalApi);
  const canUseLocalAdmin = pageRole === "admin" && localAuthAvailable;
  if (!authServiceAvailable && !canUseLocalStudent && !canUseLocalAdmin) {
    showStatus("status.signinUnavailable", "error");
    return;
  }

  const formData = new FormData(loginForm);
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  if (!email || !password) {
    showStatus("status.enterEmailPassword", "error");
    return;
  }

  setFormBusy(loginForm, true);
  try {
    if (pageRole === "admin") {
      if (localAuthAvailable) {
        const localResp = await fetch("api/auth/staff-login", {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
            "X-Requested-With": "SPlusWorkspace"
          },
          body: JSON.stringify({ email, password })
        });
        if (localResp.ok) {
          adminRedirect();
          return;
        }
        if (!authServiceAvailable) {
          const errPayload = await localResp.json().catch(() => ({}));
          throw new Error(errPayload?.error || t("status.invalidCredentials"));
        }
      }

      const supabase = getSupabaseClient();
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      let staffRole = null;
      try {
        staffRole = await getStaffRole(supabase, data.user.id);
      } catch (roleError) {
        await supabase.auth.signOut().catch(() => null);
        throw roleError;
      }

      if (staffRole !== "admin" && staffRole !== "teacher") {
        await supabase.auth.signOut().catch(() => null);
        throw new Error(t("status.notAuthorizedWorkspace"));
      }
      adminRedirect();
      return;
    }

    // Student login flow: check backend student auth + Supabase gracefully
    let localLoginErrMsg = "";
    if (canUseLocalStudent) {
      const localResp = await fetch("api/auth/student-login", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "SPlusWorkspace"
        },
        body: JSON.stringify({ email, password })
      });
      if (localResp.ok) {
        if (authServiceAvailable) {
          try {
            const supabase = getSupabaseClient();
            await supabase.auth.signInWithPassword({ email, password }).catch(() => null);
          } catch {
            // Cookie session is already active; Supabase mirror is optional
          }
        }
        showStatus("status.signedInPortal", "success");
        studentRedirect();
        return;
      }

      const errPayload = await localResp.json().catch(() => ({}));
      localLoginErrMsg = errPayload?.error || "";

      if (localResp.status === 403 || localResp.status === 429) {
        throw new Error(localLoginErrMsg || t("status.couldNotSignIn"));
      }

      if (!authServiceAvailable) {
        if (signupDetails && localResp.status === 401) {
          signupDetails.open = true;
          if (signupForm?.elements?.email && !signupForm.elements.email.value) {
            signupForm.elements.email.value = email;
          }
        }
        throw new Error(localLoginErrMsg || t("status.invalidCredentialsHint"));
      }
    }

    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      const msg = error.message || "";
      if (/email not confirmed/i.test(msg) || error.code === "email_not_confirmed") {
        if (verifyForm && email) {
          await supabase.auth.resend({
            type: "signup",
            email,
            options: { emailRedirectTo: getStudentRedirectUrl() }
          }).catch(() => null);
          setFormBusy(loginForm, false);
          showVerificationStep(email, "signup", "status.emailNotConfirmedHint", { email });
          return;
        }
        throw new Error(t("status.emailConfirmRequired"));
      }
      if (/invalid login credentials|invalid_credentials/i.test(msg) || error.code === "invalid_credentials") {
        if (signupDetails) {
          signupDetails.open = true;
          if (signupForm?.elements?.email && !signupForm.elements.email.value) {
            signupForm.elements.email.value = email;
          }
        }
        throw new Error(localLoginErrMsg || t("status.invalidCredentialsHint"));
      }
      throw error;
    }

    const staffRole = await getStaffRoleSafe(supabase, data.user.id);
    if (staffRole === "admin" || staffRole === "teacher") {
      adminRedirect();
      return;
    }

    await syncBackendStudentSession(supabase);
    showStatus("status.signedInPortal", "success");
    studentRedirect();
  } catch (error) {
    showMessage(error.message || t("status.invalidCredentials"), "error");
    setFormBusy(loginForm, false);
  }
});

signupForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const canUseLocalStudent = pageRole === "student" && (localStudentAuthAvailable || hasLocalApi);
  if (!authServiceAvailable && !canUseLocalStudent) {
    showStatus("status.signupUnavailable", "error");
    return;
  }

  const formData = new FormData(signupForm);
  const fullName = String(formData.get("fullName") || "").trim();
  const rawEmail = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");

  setFormBusy(signupForm, true);
  try {
    if (fullName.length < 2) {
      throw new Error(t("status.fullNameMin"));
    }
    if (password.length < 8) {
      throw new Error(t("status.passwordMin"));
    }

    const email = await validateRealEmail(rawEmail);
    let supabaseUserId = "";
    let supabaseHadSession = false;

    if (authServiceAvailable) {
      try {
        const supabase = getSupabaseClient();
        const emailRedirectTo = getStudentRedirectUrl();
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo
          }
        });
        if (error) {
          const code = String(error.code || "").toLowerCase();
          if (
            code === "user_already_exists" ||
            code === "email_exists" ||
            /\b(already registered|already exists)\b/i.test(error.message || "")
          ) {
            throw error;
          }
          // Ignore Supabase SMTP / rate-limit delivery failures when local backend auth is active
          if (!canUseLocalStudent) throw error;
        } else {
          if (data.user?.identities?.length === 0) {
            throw new Error(t("status.alreadyRegisteredShort"));
          }
          supabaseUserId = data.user?.id || "";
          supabaseHadSession = Boolean(data.session);
        }
      } catch (supabaseErr) {
        const code = String(supabaseErr?.code || "").toLowerCase();
        if (
          code === "user_already_exists" ||
          code === "email_exists" ||
          /\b(already registered|already exists)\b/i.test(supabaseErr?.message || "") ||
          !canUseLocalStudent
        ) {
          throw supabaseErr;
        }
      }
    }

    if (canUseLocalStudent) {
      const resp = await fetch("api/auth/student-signup", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "SPlusWorkspace"
        },
        body: JSON.stringify({ fullName, email, password, supabaseUserId })
      });
      const payload = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        throw new Error(payload?.error || t("status.studentSignupFailed"));
      }
      signupForm.reset();
      showStatus("status.studentAccountCreated", "success");
      studentRedirect();
      return;
    }

    if (supabaseHadSession) {
      signupForm.reset();
      showStatus("status.accountCreated", "success");
      studentRedirect();
      return;
    }

    signupForm.reset();
    showVerificationStep(email, "signup", "status.verificationSent", { email });
  } catch (error) {
    showMessage(signupErrorMessage(error), "error");
  } finally {
    setFormBusy(signupForm, false);
  }
});

verifyForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!authServiceAvailable || !pendingVerification) {
    showStatus("status.registerFirst", "error");
    return;
  }

  const formData = new FormData(verifyForm);
  const token = String(formData.get("code") || "").trim().replace(/\s+/g, "");
  if (!/^\d{6,8}$/.test(token)) {
    showStatus("status.enterSixDigit", "error");
    return;
  }

  setFormBusy(verifyForm, true);
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.verifyOtp({
      email: pendingVerification.email,
      token,
      type: pendingVerification.otpType
    });
    if (error) throw error;

    const user = data?.user || (await getSignedInUser(supabase));
    if (!user) {
      throw new Error(t("status.verificationDoneSignIn"));
    }

    showStatus("status.verifiedOpening", "success");
    await routeSignedInUser(supabase, user);
  } catch (error) {
    showStatus("status.verificationFailed", "error", { error: error.message || t("status.checkCodeTryAgain") });
    setFormBusy(verifyForm, false);
  }
});

resendCodeBtn?.addEventListener("click", async () => {
  if (!authServiceAvailable || !pendingVerification) return;
  resendCodeBtn.disabled = true;
  try {
    const supabase = getSupabaseClient();
    const emailRedirectTo = getStudentRedirectUrl();
    if (pendingVerification.otpType === "signup") {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: pendingVerification.email,
        options: { emailRedirectTo }
      });
      if (error) throw error;
    } else {
      const { error } = await supabase.auth.signInWithOtp({
        email: pendingVerification.email,
        options: {
          shouldCreateUser: false,
          emailRedirectTo
        }
      });
      if (error) throw error;
    }
    showStatus("status.resentCode", "success", { email: pendingVerification.email });
    startResendCooldown(30);
  } catch (error) {
    showStatus("status.resendFailed", "error", { error: error.message });
    resendCodeBtn.disabled = false;
  }
});

document.addEventListener("visibilitychange", async () => {
  if (document.hidden || !pendingVerification || !authServiceAvailable) return;
  try {
    const supabase = getSupabaseClient();
    const user = await getSignedInUser(supabase);
    if (user && user.email_confirmed_at) {
      showStatus("status.verifiedOpening", "success");
      await routeSignedInUser(supabase, user);
    }
  } catch {
    // Ignore background session check errors while awaiting manual code entry.
  }
});

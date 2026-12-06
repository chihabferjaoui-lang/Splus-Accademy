import {
  backendConfigured,
  getSupabaseClient
} from "./supabase-client.js";

const message = document.querySelector("[data-reset-message]");
const form = document.querySelector("[data-new-password-form]");
const loginLink = document.querySelector("[data-login-link]");
const loginRole = new URLSearchParams(window.location.search).get("role") === "admin"
  ? "admin"
  : "student";

const resetDict = {
  en: {
    docTitle: "Reset Password | S+ Academy",
    nav: {
      aria: "Account navigation",
      studentLogin: "Student login",
      home: "Home"
    },
    page: {
      kicker: "Secure account recovery",
      title: "Choose a new password",
      subtitle: "Use the secure link sent to the email address on your account.",
      returnBtn: "Return to sign in"
    },
    form: {
      passwordLabel: "New password (at least 8 characters)",
      confirmLabel: "Confirm new password",
      submitBtn: "Update password"
    },
    status: {
      checking: "Checking your password reset link…",
      unavailable: "Password recovery is not available until the academy configures its secure account service.",
      invalidOrExpired: "This password reset link is invalid or expired. Request a new link from the sign-in page.",
      chooseNew: "Choose a new password for your account.",
      tooShort: "Use a password with at least 8 characters.",
      mismatch: "The passwords do not match.",
      updated: "Your password has been updated. Sign in with your new password.",
      updatedSignOutErr: "Your password was updated, but we could not sign you out: {error}",
      updateFailed: "Could not update your password: {error}",
      verifyFailed: "Could not verify the password reset link: {error}"
    }
  },
  fr: {
    docTitle: "Réinitialiser le mot de passe | S+ Academy",
    nav: {
      aria: "Navigation du compte",
      studentLogin: "Connexion étudiant",
      home: "Accueil"
    },
    page: {
      kicker: "Récupération sécurisée du compte",
      title: "Choisissez un nouveau mot de passe",
      subtitle: "Utilisez le lien sécurisé envoyé à l’adresse e-mail de votre compte.",
      returnBtn: "Retour à la connexion"
    },
    form: {
      passwordLabel: "Nouveau mot de passe (au moins 8 caractères)",
      confirmLabel: "Confirmer le nouveau mot de passe",
      submitBtn: "Mettre à jour le mot de passe"
    },
    status: {
      checking: "Vérification de votre lien de réinitialisation…",
      unavailable: "La récupération du mot de passe est indisponible tant que l’académie n’a pas configuré le service sécurisé.",
      invalidOrExpired: "Ce lien de réinitialisation est invalide ou expiré. Demandez un nouveau lien depuis la page de connexion.",
      chooseNew: "Choisissez un nouveau mot de passe pour votre compte.",
      tooShort: "Utilisez un mot de passe d’au moins 8 caractères.",
      mismatch: "Les mots de passe ne correspondent pas.",
      updated: "Votre mot de passe a été mis à jour. Connectez-vous avec votre nouveau mot de passe.",
      updatedSignOutErr: "Votre mot de passe a été mis à jour, mais nous n’avons pas pu vous déconnecter : {error}",
      updateFailed: "Impossible de mettre à jour votre mot de passe : {error}",
      verifyFailed: "Impossible de vérifier le lien de réinitialisation : {error}"
    }
  },
  es: {
    docTitle: "Restablecer Contraseña | S+ Academy",
    nav: {
      aria: "Navegación de cuenta",
      studentLogin: "Acceso estudiante",
      home: "Inicio"
    },
    page: {
      kicker: "Recuperación segura de cuenta",
      title: "Elige una nueva contraseña",
      subtitle: "Usa el enlace seguro enviado al correo electrónico de tu cuenta.",
      returnBtn: "Volver al inicio de sesión"
    },
    form: {
      passwordLabel: "Nueva contraseña (al menos 8 caracteres)",
      confirmLabel: "Confirmar nueva contraseña",
      submitBtn: "Actualizar contraseña"
    },
    status: {
      checking: "Comprobando tu enlace de restablecimiento…",
      unavailable: "La recuperación de contraseña no está disponible hasta que la academia configure su servicio seguro.",
      invalidOrExpired: "Este enlace de restablecimiento no es válido o ha caducado. Solicita un enlace nuevo desde la página de acceso.",
      chooseNew: "Elige una nueva contraseña para tu cuenta.",
      tooShort: "Usa una contraseña de al menos 8 caracteres.",
      mismatch: "Las contraseñas no coinciden.",
      updated: "Tu contraseña ha sido actualizada. Inicia sesión con tu nueva contraseña.",
      updatedSignOutErr: "Tu contraseña se actualizó, pero no pudimos cerrar tu sesión: {error}",
      updateFailed: "No se pudo actualizar tu contraseña: {error}",
      verifyFailed: "No se pudo verificar el enlace de restablecimiento: {error}"
    }
  },
  pt: {
    docTitle: "Redefinir Palavra-passe | S+ Academy",
    nav: {
      aria: "Navegação da conta",
      studentLogin: "Login do aluno",
      home: "Início"
    },
    page: {
      kicker: "Recuperação segura de conta",
      title: "Escolha uma nova palavra-passe",
      subtitle: "Use o link seguro enviado para o endereço de e-mail da sua conta.",
      returnBtn: "Voltar ao login"
    },
    form: {
      passwordLabel: "Nova palavra-passe (pelo menos 8 caracteres)",
      confirmLabel: "Confirmar nova palavra-passe",
      submitBtn: "Atualizar palavra-passe"
    },
    status: {
      checking: "A verificar o seu link de redefinição…",
      unavailable: "A recuperação de palavra-passe não está disponível até a academia configurar o serviço seguro.",
      invalidOrExpired: "Este link de redefinição é inválido ou expirou. Peça um novo link na página de login.",
      chooseNew: "Escolha uma nova palavra-passe para a sua conta.",
      tooShort: "Use uma palavra-passe com pelo menos 8 caracteres.",
      mismatch: "As palavras-passe não coincidem.",
      updated: "A sua palavra-passe foi atualizada. Entre com a sua nova palavra-passe.",
      updatedSignOutErr: "A sua palavra-passe foi atualizada, mas não foi possível terminar a sessão: {error}",
      updateFailed: "Não foi possível atualizar a palavra-passe: {error}",
      verifyFailed: "Não foi possível verificar o link de redefinição: {error}"
    }
  },
  zh: {
    docTitle: "重置密码 | S+ Academy",
    nav: {
      aria: "账户导航",
      studentLogin: "学生登录",
      home: "首页"
    },
    page: {
      kicker: "安全账户恢复",
      title: "设置新密码",
      subtitle: "请使用发送到您账户邮箱的安全链接。",
      returnBtn: "返回登录"
    },
    form: {
      passwordLabel: "新密码（至少 8 位）",
      confirmLabel: "确认新密码",
      submitBtn: "更新密码"
    },
    status: {
      checking: "正在验证密码重置链接…",
      unavailable: "在学院配置好安全账户服务前，密码找回暂不可用。",
      invalidOrExpired: "此密码重置链接无效或已过期，请在登录页重新申请链接。",
      chooseNew: "请为您的账户设置新密码。",
      tooShort: "密码至少需要 8 个字符。",
      mismatch: "两次输入的密码不一致。",
      updated: "您的密码已更新，请使用新密码登录。",
      updatedSignOutErr: "密码已更新，但未能退出当前会话：{error}",
      updateFailed: "无法更新密码：{error}",
      verifyFailed: "无法验证密码重置链接：{error}"
    }
  },
  ar: {
    docTitle: "إعادة تعيين كلمة المرور | S+ Academy",
    nav: {
      aria: "تنقل الحساب",
      studentLogin: "دخول الطالب",
      home: "الرئيسية"
    },
    page: {
      kicker: "استعادة الحساب بأمان",
      title: "اختر كلمة مرور جديدة",
      subtitle: "استخدم الرابط الآمن المرسل إلى البريد الإلكتروني المسجل في حسابك.",
      returnBtn: "العودة لتسجيل الدخول"
    },
    form: {
      passwordLabel: "كلمة المرور الجديدة (8 أحرف على الأقل)",
      confirmLabel: "تأكيد كلمة المرور الجديدة",
      submitBtn: "تحديث كلمة المرور"
    },
    status: {
      checking: "جارٍ التحقق من رابط إعادة تعيين كلمة المرور…",
      unavailable: "استعادة كلمة المرور غير متاحة حتى تقوم الأكاديمية بإعداد خدمة الحسابات الآمنة.",
      invalidOrExpired: "رابط إعادة تعيين كلمة المرور هذا غير صالح أو منتهي الصلاحية. اطلب رابطًا جديدًا من صفحة تسجيل الدخول.",
      chooseNew: "اختر كلمة مرور جديدة لحسابك.",
      tooShort: "استخدم كلمة مرور من 8 أحرف على الأقل.",
      mismatch: "كلمتا المرور غير متطابقتين.",
      updated: "تم تحديث كلمة المرور بنجاح. سجّل الدخول بكلمة المرور الجديدة.",
      updatedSignOutErr: "تم تحديث كلمة المرور، ولكن تعذّر تسجيل الخروج: {error}",
      updateFailed: "تعذّر تحديث كلمة المرور: {error}",
      verifyFailed: "تعذّر التحقق من رابط إعادة التعيين: {error}"
    }
  }
};

function t(path, vars = {}) {
  const lang = window.SplusI18n ? window.SplusI18n.getLang() : "en";
  const dict = resetDict[lang] || resetDict.en;
  let val = window.SplusI18n ? window.SplusI18n.getNested(dict, path) : undefined;
  if (typeof val !== "string") {
    val = window.SplusI18n ? window.SplusI18n.getNested(resetDict.en, path) : path;
  }
  if (typeof val !== "string") return path;
  return val.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ""));
}

let activeStatus = { key: "status.checking", kind: "info", vars: {} };

function syncLoginHref() {
  const base = loginRole === "admin" ? "admin-login.html" : "student-login.html";
  loginLink.setAttribute("data-base-href", base);
  loginLink.href = window.SplusI18n ? window.SplusI18n.withLang(base) : base;
}

function applyResetI18n() {
  const lang = window.SplusI18n ? window.SplusI18n.getLang() : "en";
  if (window.SplusI18n) {
    window.SplusI18n.applyDictionary(resetDict, lang);
  }
  document.title = t("docTitle");
  syncLoginHref();
  if (activeStatus?.key) {
    message.textContent = t(activeStatus.key, activeStatus.vars);
    message.dataset.kind = activeStatus.kind;
  }
}

window.SplusI18n?.mountLanguageSelect(".portal-header-links");
applyResetI18n();
window.addEventListener("splus:langchange", applyResetI18n);

function showStatus(key, kind = "info", vars = {}) {
  activeStatus = { key, kind, vars };
  message.textContent = t(key, vars);
  message.dataset.kind = kind;
}

if (!backendConfigured) {
  showStatus("status.unavailable", "error");
  loginLink.hidden = false;
} else {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    if (!data.session) {
      showStatus("status.invalidOrExpired", "error");
      loginLink.hidden = false;
    } else {
      form.hidden = false;
      showStatus("status.chooseNew");
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const password = form.elements.password.value;
      const confirmPassword = form.elements.confirmPassword.value;
      if (password.length < 8) {
        showStatus("status.tooShort", "error");
        return;
      }
      if (password !== confirmPassword) {
        showStatus("status.mismatch", "error");
        form.elements.confirmPassword.focus();
        return;
      }

      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      try {
        const { error: updateError } = await supabase.auth.updateUser({ password });
        if (updateError) throw updateError;

        showStatus("status.updated", "success");
        form.hidden = true;
        loginLink.hidden = false;
        const { error: signOutError } = await supabase.auth.signOut();
        if (signOutError) {
          showStatus("status.updatedSignOutErr", "error", { error: signOutError.message });
        }
      } catch (updateError) {
        showStatus("status.updateFailed", "error", { error: updateError.message });
        button.disabled = false;
      }
    });
  } catch (error) {
    showStatus("status.verifyFailed", "error", { error: error.message });
    loginLink.hidden = false;
  }
}

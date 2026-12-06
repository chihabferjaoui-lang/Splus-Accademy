import { submitPublicRequest } from "./public-submissions.js?v=newsletter-fallback-1";

const form = document.querySelector("[data-newsletter-form]");
const message = document.querySelector("[data-newsletter-message]");
const captcha = document.querySelector("[data-newsletter-captcha]");

const newsI18n = {
  en: { check: "Complete the security check to subscribe.", ok: "You are subscribed to the S+ Academy newsletter." },
  fr: { check: "Veuillez valider la vérification de sécurité pour vous abonner.", ok: "Vous êtes abonné(e) à la newsletter de S+ Academy." },
  es: { check: "Completa la verificación de seguridad para suscribirte.", ok: "Te has suscrito al boletín de S+ Academy." },
  pt: { check: "Conclua a verificação de segurança para se inscrever.", ok: "Você está inscrito(a) na newsletter da S+ Academy." },
  zh: { check: "请完成安全验证以完成订阅。", ok: "您已成功订阅 S+ Academy 通讯简报。" },
  ar: { check: "أكمل التحقق الأمني للاشتراك.", ok: "تم اشتراكك بنجاح في النشرة البريدية لأكاديمية +S." }
};

function getNewsCopy() {
  const lang = window.SplusI18n ? window.SplusI18n.getLang() : (localStorage.getItem("splus-lang") || "en");
  return newsI18n[lang] || newsI18n.en;
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const copy = getNewsCopy();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  message.textContent = copy.check;
  try {
    const formData = new FormData(form);
    await submitPublicRequest("subscribe-newsletter", {
      email: String(formData.get("email")).trim(),
      consent: formData.get("consent") === "on"
    }, captcha);
    form.reset();
    message.textContent = copy.ok;
  } catch (error) {
    message.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

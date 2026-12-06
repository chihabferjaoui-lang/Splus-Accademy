function goToApply(program) {
  const url = new URL("apply.html", window.location.href);
  url.searchParams.set("program", program);
  if (window.SplusI18n) {
    window.location.href = window.SplusI18n.withLang(url.href);
  } else {
    window.location.href = url.href;
  }
}

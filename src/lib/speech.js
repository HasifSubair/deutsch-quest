export function speakGerman(text) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE'; u.rate = 0.88;
    const v = window.speechSynthesis.getVoices().find(x => x.lang.startsWith('de'));
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}

// Phát âm bằng Web Speech API (speechSynthesis).
const PREFERRED = { 'en-us': 'Samantha', 'en-gb': 'Daniel' };

const norm = (lang) => String(lang || '').replace(/_/g, '-').toLowerCase();

export function createSpeech(getSettings) {
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
  const supported = !!(synth && typeof SpeechSynthesisUtterance !== 'undefined');
  if (!supported) {
    return { supported: false, speak() {}, voicesFor() { return []; } };
  }

  let voices = [];
  const load = () => {
    try { voices = synth.getVoices() || []; } catch (e) { voices = []; }
  };
  load();
  if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', load);
  else synth.onvoiceschanged = load;

  function voicesFor(lang) {
    if (!voices.length) load();
    const want = norm(lang);
    return voices.filter((v) => norm(v.lang) === want);
  }

  function pickVoice(lang) {
    const list = voicesFor(lang);
    if (!list.length) return null;
    const name = PREFERRED[norm(lang)];
    return (name && list.find((v) => v.name.startsWith(name))) || list[0];
  }

  function speak(text) {
    if (!text) return;
    if (!voices.length) load();
    const { voice, rate } = getSettings() || {};
    const lang = voice || 'en-US';
    try {
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      if (typeof rate === 'number' && isFinite(rate)) u.rate = rate;
      const v = pickVoice(lang);
      if (v) u.voice = v;
      synth.speak(u);
    } catch (e) { /* bỏ qua lỗi phát âm */ }
  }

  return { supported, speak, voicesFor };
}

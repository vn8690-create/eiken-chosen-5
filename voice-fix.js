(() => {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return;

  const synth = window.speechSynthesis;
  const nativeSpeak = synth.speak.bind(synth);
  let englishVoice = null;

  function pickEnglishVoice() {
    const voices = synth.getVoices();
    if (!voices || !voices.length) return null;

    const preferredNames = [
      'Samantha', 'Ava', 'Allison', 'Susan', 'Tom',
      'Daniel', 'Karen', 'Moira', 'Tessa', 'Serena'
    ];

    englishVoice =
      voices.find(v => /^en-US$/i.test(v.lang) && preferredNames.some(n => v.name.includes(n))) ||
      voices.find(v => /^en-US$/i.test(v.lang)) ||
      voices.find(v => /^en-GB$/i.test(v.lang)) ||
      voices.find(v => /^en(-|_)/i.test(v.lang)) ||
      voices.find(v => /^en$/i.test(v.lang)) ||
      null;

    return englishVoice;
  }

  pickEnglishVoice();
  if ('onvoiceschanged' in synth) {
    synth.addEventListener?.('voiceschanged', pickEnglishVoice);
    synth.onvoiceschanged = pickEnglishVoice;
  }

  synth.speak = function(utterance) {
    utterance.lang = 'en-US';
    const voice = englishVoice || pickEnglishVoice();
    if (voice) utterance.voice = voice;
    return nativeSpeak(utterance);
  };

  window.TalkQuestEnglishVoice = {
    getVoice: () => englishVoice || pickEnglishVoice(),
    refresh: pickEnglishVoice
  };
})();

(() => {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let activeRecognition = null;
  let writingIndex = 0;

  const contractions = [
    [/\bi['’]m\b/g, 'i am'],
    [/\bi['’]d\b/g, 'i would'],
    [/\bi['’]ll\b/g, 'i will'],
    [/\bi['’]ve\b/g, 'i have'],
    [/\bcan['’]t\b/g, 'cannot'],
    [/\bdon['’]t\b/g, 'do not'],
    [/\bdoesn['’]t\b/g, 'does not'],
    [/\bisn['’]t\b/g, 'is not'],
    [/\baren['’]t\b/g, 'are not'],
    [/\blet['’]s\b/g, 'let us']
  ];

  function normalizeEnglish(value = '') {
    let text = value
      .toLowerCase()
      .replace(/[“”]/g, '"')
      .replace(/[’]/g, "'");
    contractions.forEach(([pattern, replacement]) => { text = text.replace(pattern, replacement); });
    return text
      .replace(/[^a-z0-9\s']/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function levenshtein(a, b) {
    const rows = b.length + 1;
    const cols = a.length + 1;
    const dp = Array.from({ length: rows }, () => Array(cols).fill(0));
    for (let i = 0; i < rows; i++) dp[i][0] = i;
    for (let j = 0; j < cols; j++) dp[0][j] = j;
    for (let i = 1; i < rows; i++) {
      for (let j = 1; j < cols; j++) {
        const cost = b[i - 1] === a[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
      }
    }
    return dp[rows - 1][cols - 1];
  }

  function similarity(answer, target) {
    const a = normalizeEnglish(answer);
    const b = normalizeEnglish(target);
    if (!a || !b) return 0;
    if (a === b) return 100;
    const charScore = 1 - levenshtein(a, b) / Math.max(a.length, b.length, 1);
    const targetWords = b.split(' ');
    const answerWords = a.split(' ');
    const matched = targetWords.filter((word, i) => answerWords[i] === word).length;
    const orderedWordScore = matched / Math.max(targetWords.length, 1);
    const setA = new Set(answerWords);
    const vocabularyScore = targetWords.filter(word => setA.has(word)).length / Math.max(targetWords.length, 1);
    return Math.max(0, Math.min(100, Math.round((charScore * 0.55 + orderedWordScore * 0.25 + vocabularyScore * 0.20) * 100)));
  }

  function missingWords(answer, target) {
    const answerWords = new Set(normalizeEnglish(answer).split(' ').filter(Boolean));
    return normalizeEnglish(target).split(' ').filter(word => !answerWords.has(word));
  }

  function feedbackFor(score) {
    if (score >= 92) return { emoji: '🌟', title: 'Excellent!', text: 'Perfect match. Beautiful English!' };
    if (score >= 78) return { emoji: '👏', title: 'Great job!', text: 'Very close. Try once more for a perfect star.' };
    if (score >= 58) return { emoji: '🙂', title: 'Good try!', text: 'Listen slowly and try the whole sentence again.' };
    return { emoji: '🐢', title: 'Let’s try slowly!', text: 'Use Slow or Echo, then speak again.' };
  }

  function speechErrorMessage(code) {
    const messages = {
      'not-allowed': 'Microphone permission is off. Please allow Microphone for Safari and try again.',
      'service-not-allowed': 'Speech recognition is unavailable here. On iPhone, open TalkQuest in Safari and make sure Siri/Dictation is enabled.',
      'audio-capture': 'I cannot access the phone microphone. Check Safari microphone permission.',
      'no-speech': 'I did not hear a voice. Tap Speak and try again.',
      'network': 'Speech recognition needs a network connection on this device. Please try again.'
    };
    return messages[code] || `Microphone error: ${code}. Please try again.`;
  }

  function getSpeechResultBox(bubble) {
    let box = bubble.querySelector('.speech-result');
    if (!box) {
      box = document.createElement('div');
      box.className = 'speech-result';
      bubble.appendChild(box);
    }
    return box;
  }

  async function requestPhoneMicrophone() {
    if (!navigator.mediaDevices?.getUserMedia) return;
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach(track => track.stop());
  }

  async function startSpeaking(button) {
    const bubble = button.closest('.bubble');
    const target = bubble?.querySelector('p')?.textContent?.trim();
    if (!bubble || !target) return;

    const box = getSpeechResultBox(bubble);
    speechSynthesis?.cancel?.();

    if (!Recognition) {
      box.innerHTML = '<strong>🎤 Microphone speech check is not available in this browser.</strong><br><small>On iPhone, please open TalkQuest directly in Safari.</small>';
      return;
    }

    if (activeRecognition) {
      try { activeRecognition.abort(); } catch (_) {}
      activeRecognition = null;
    }

    button.disabled = true;
    button.textContent = '🎙️ Listening…';
    box.innerHTML = '<strong>🎙️ Listening…</strong><br><small>Say the English sentence clearly.</small>';

    try {
      await requestPhoneMicrophone();
    } catch (err) {
      button.disabled = false;
      button.textContent = '🎤 Speak';
      box.innerHTML = `<strong>🔒 Microphone permission needed</strong><br><small>${speechErrorMessage('not-allowed')}</small>`;
      return;
    }

    const recognition = new Recognition();
    activeRecognition = recognition;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.maxAlternatives = 5;
    let gotResult = false;

    recognition.onresult = event => {
      gotResult = true;
      const result = event.results[event.results.length - 1];
      const alternatives = Array.from({ length: result.length }, (_, i) => result[i]?.transcript).filter(Boolean);
      const best = alternatives
        .map(transcript => ({ transcript, score: similarity(transcript, target) }))
        .sort((a, b) => b.score - a.score)[0] || { transcript: '', score: 0 };
      const feedback = feedbackFor(best.score);
      const missing = missingWords(best.transcript, target);
      box.innerHTML = `
        <div class="speech-score"><span>${feedback.emoji}</span><strong>${best.score}% ${feedback.title}</strong></div>
        <small>You said:</small><div class="speech-transcript">“${best.transcript}”</div>
        <small>${feedback.text}</small>
        ${missing.length && best.score < 92 ? `<div class="missing-words">Practice: <b>${missing.join(' · ')}</b></div>` : ''}
      `;
    };

    recognition.onerror = event => {
      box.innerHTML = `<strong>🎤 Couldn’t check that one.</strong><br><small>${speechErrorMessage(event.error)}</small>`;
    };

    recognition.onend = () => {
      activeRecognition = null;
      button.disabled = false;
      button.textContent = '🎤 Speak';
      if (!gotResult && !box.textContent.includes('Couldn’t')) {
        box.innerHTML = '<strong>🙂 I didn’t catch that.</strong><br><small>Tap Speak and try again. Speak close to the phone microphone.</small>';
      }
    };

    try {
      recognition.start();
    } catch (err) {
      activeRecognition = null;
      button.disabled = false;
      button.textContent = '🎤 Speak';
      box.innerHTML = '<strong>🎤 Microphone is busy.</strong><br><small>Wait a moment and tap Speak again.</small>';
    }
  }

  function writingLines() {
    if (typeof state === 'undefined' || !state.mission?.dialogue) return [];
    const childLines = state.mission.dialogue.filter(line => line.role === state.childRole);
    return childLines.length ? childLines : state.mission.dialogue;
  }

  function currentWritingLine() {
    const lines = writingLines();
    if (!lines.length) return null;
    writingIndex = writingIndex % lines.length;
    return lines[writingIndex];
  }

  function writingPrompt(line) {
    try {
      if (typeof translatedLine === 'function') return translatedLine(line);
    } catch (_) {}
    return line?.[state?.locale || 'vi'] || '';
  }

  function writingTarget(line) {
    try {
      if (typeof replaceWord === 'function') return replaceWord(line.text);
    } catch (_) {}
    return line?.text || '';
  }

  function renderWritingPractice() {
    const dialogue = document.querySelector('.dialogue.card');
    if (!dialogue || typeof state === 'undefined' || state.screen !== 'mission') return;

    let card = document.getElementById('talkquest-writing-practice');
    if (!card) {
      card = document.createElement('section');
      card.id = 'talkquest-writing-practice';
      card.className = 'writing-practice card';
      dialogue.insertAdjacentElement('afterend', card);
    }

    const line = currentWritingLine();
    if (!line) return;
    const prompt = writingPrompt(line);
    const total = writingLines().length;

    card.innerHTML = `
      <div class="writing-head">
        <div><span class="writing-emoji">✍️</span><div><small>WRITE IT IN ENGLISH</small><h2>Writing Practice</h2></div></div>
        <span class="writing-count">${writingIndex + 1}/${total}</span>
      </div>
      <div class="writing-prompt">
        <small>${state.locale === 'ja' ? '日本語を英語で書いてみよう' : 'Viết câu này bằng tiếng Anh'}</small>
        <strong>${prompt}</strong>
      </div>
      <input id="writing-answer" class="writing-input" type="text" inputmode="text" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="Type English here…" />
      <div class="writing-actions">
        <button class="primary" data-writing-action="check">✅ Check</button>
        <button data-writing-action="hint">💡 Hint</button>
        ${total > 1 ? '<button data-writing-action="next">➡️ Next</button>' : ''}
      </div>
      <div id="writing-feedback" class="writing-feedback" aria-live="polite"></div>
    `;
  }

  function checkWriting() {
    const line = currentWritingLine();
    const input = document.getElementById('writing-answer');
    const feedback = document.getElementById('writing-feedback');
    if (!line || !input || !feedback) return;
    const answer = input.value;
    const target = writingTarget(line);
    if (!answer.trim()) {
      feedback.innerHTML = '<strong>✏️ Write your answer first.</strong>';
      input.focus();
      return;
    }
    const score = similarity(answer, target);
    const info = feedbackFor(score);
    const exact = normalizeEnglish(answer) === normalizeEnglish(target);
    const missing = missingWords(answer, target);
    if (exact || score >= 94) {
      feedback.className = 'writing-feedback correct';
      feedback.innerHTML = `<strong>🌟 Correct! Great writing!</strong><span>${target}</span>`;
    } else {
      feedback.className = 'writing-feedback retry';
      feedback.innerHTML = `<strong>${info.emoji} ${score}% ${info.title}</strong><span>${info.text}</span>${missing.length ? `<small>Words to check: <b>${missing.join(' · ')}</b></small>` : ''}`;
    }
  }

  function showWritingHint() {
    const line = currentWritingLine();
    const feedback = document.getElementById('writing-feedback');
    if (!line || !feedback) return;
    const target = writingTarget(line);
    const words = target.split(/\s+/);
    const hint = words.map((word, i) => i === 0 || i === words.length - 1 ? word : '•••').join(' ');
    feedback.className = 'writing-feedback hint';
    feedback.innerHTML = `<strong>💡 Hint</strong><span>${hint}</span>`;
  }

  document.addEventListener('click', event => {
    const speakButton = event.target.closest('button[data-action="speak"]');
    if (speakButton) {
      event.preventDefault();
      event.stopImmediatePropagation();
      startSpeaking(speakButton);
      return;
    }

    const writingButton = event.target.closest('button[data-writing-action]');
    if (!writingButton) return;
    event.preventDefault();
    const action = writingButton.dataset.writingAction;
    if (action === 'check') checkWriting();
    if (action === 'hint') showWritingHint();
    if (action === 'next') {
      const lines = writingLines();
      writingIndex = lines.length ? (writingIndex + 1) % lines.length : 0;
      renderWritingPractice();
    }
  }, true);

  document.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target?.id === 'writing-answer') {
      event.preventDefault();
      checkWriting();
    }
  });

  const observer = new MutationObserver(() => {
    if (typeof state !== 'undefined' && state.screen === 'mission') {
      requestAnimationFrame(renderWritingPractice);
    } else {
      writingIndex = 0;
    }
  });

  observer.observe(document.getElementById('root'), { childList: true, subtree: true });
  renderWritingPractice();
})();
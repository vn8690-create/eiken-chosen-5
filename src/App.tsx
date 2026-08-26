import { useMemo, useState } from 'react';
import { Locale, Mission, World, worlds } from './data/worlds';

type Screen = 'home' | 'world' | 'mission';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [locale, setLocale] = useState<Locale>('vi');
  const [selectedWorld, setSelectedWorld] = useState<World | null>(null);
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [childRole, setChildRole] = useState<'A' | 'B'>('B');
  const [showTranslation, setShowTranslation] = useState(true);
  const [swapWord, setSwapWord] = useState<string>('');
  const [score, setScore] = useState<number | null>(null);

  const dialogue = useMemo(() => {
    if (!selectedMission) return [];
    if (!swapWord || !selectedMission.swapWords?.length) return selectedMission.dialogue;
    const original = selectedMission.swapWords[0];
    return selectedMission.dialogue.map((line) => ({
      ...line,
      text: line.text.replaceAll(original, swapWord),
    }));
  }, [selectedMission, swapWord]);

  function openWorld(world: World) {
    setSelectedWorld(world);
    setScreen('world');
  }

  function openMission(mission: Mission) {
    setSelectedMission(mission);
    setSwapWord(mission.swapWords?.[0] ?? '');
    setChildRole('B');
    setScore(null);
    setScreen('mission');
  }

  function fakePronunciationCheck() {
    setScore(Math.floor(82 + Math.random() * 17));
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setScreen('home')}>🗣️ TalkQuest</button>
        <div className="language-switch">
          <button className={locale === 'vi' ? 'active' : ''} onClick={() => setLocale('vi')}>🇻🇳 VI</button>
          <button className={locale === 'ja' ? 'active' : ''} onClick={() => setLocale('ja')}>🇯🇵 日本語</button>
        </div>
      </header>

      {screen === 'home' && (
        <section>
          <div className="hero card">
            <div>
              <span className="eyebrow">SPEAK • PLAY • GROW</span>
              <h1>English adventures for little speakers 🌈</h1>
              <p>Listen, repeat, role-play and switch characters. Every lesson ends with your child speaking English out loud.</p>
              <button className="primary" onClick={() => openWorld(worlds[3])}>Start a Quest 🚀</button>
            </div>
            <div className="mascot">🐼🎤</div>
          </div>

          <h2>Choose your adventure</h2>
          <div className="world-grid">
            {worlds.map((world) => (
              <button key={world.id} className="world-card" style={{ background: world.color }} onClick={() => openWorld(world)}>
                <span className="world-emoji">{world.emoji}</span>
                <strong>{world.title}</strong>
                <small>{world.missions.length} quest ready</small>
              </button>
            ))}
          </div>

          <div className="skill-grid">
            <div className="skill-card">🔤<strong>ABC Island</strong><span>Letters & sounds</span></div>
            <div className="skill-card">👄<strong>Sound Lab</strong><span>Pronunciation practice</span></div>
            <div className="skill-card">🎮<strong>Mini Games</strong><span>Listen, tap & speak</span></div>
            <div className="skill-card">🏆<strong>Boss Challenge</strong><span>Conversation test</span></div>
          </div>
        </section>
      )}

      {screen === 'world' && selectedWorld && (
        <section>
          <button className="back" onClick={() => setScreen('home')}>← Home</button>
          <div className="world-banner" style={{ background: selectedWorld.color }}>
            <span>{selectedWorld.emoji}</span>
            <div><small>WORLD</small><h1>{selectedWorld.title}</h1></div>
          </div>
          <h2>Choose a quest</h2>
          <div className="mission-list">
            {selectedWorld.missions.map((mission) => (
              <button className="mission-card" key={mission.id} onClick={() => openMission(mission)}>
                <span>{mission.emoji}</span>
                <div><strong>{mission.title}</strong><small>{mission.description}</small></div>
                <b>▶</b>
              </button>
            ))}
          </div>
        </section>
      )}

      {screen === 'mission' && selectedMission && (
        <section>
          <button className="back" onClick={() => setScreen('world')}>← {selectedWorld?.title}</button>
          <div className="mission-head">
            <div><span className="big-emoji">{selectedMission.emoji}</span><h1>{selectedMission.title}</h1></div>
            <button className="translation-toggle" onClick={() => setShowTranslation(!showTranslation)}>💡 {showTranslation ? 'Hide hint' : 'Show hint'}</button>
          </div>

          <div className="role-switch card">
            <span>🎭 Your role:</span>
            <button className={childRole === 'A' ? 'active' : ''} onClick={() => setChildRole('A')}>A</button>
            <button className={childRole === 'B' ? 'active' : ''} onClick={() => setChildRole('B')}>B</button>
            <button onClick={() => setChildRole(childRole === 'A' ? 'B' : 'A')}>🔄 Switch roles</button>
          </div>

          {selectedMission.swapWords && (
            <div className="word-mixer card">
              <strong>🧩 Change the word</strong>
              <div className="chips">
                {selectedMission.swapWords.map((word) => <button key={word} className={swapWord === word ? 'chip active' : 'chip'} onClick={() => setSwapWord(word)}>{word}</button>)}
              </div>
            </div>
          )}

          <div className="dialogue card">
            {dialogue.map((line, index) => {
              const isChild = line.role === childRole;
              return (
                <div className={isChild ? 'line child' : 'line ai'} key={`${line.role}-${index}`}>
                  <div className="avatar">{isChild ? '🧒' : '🤖'}</div>
                  <div className="bubble">
                    <small>{isChild ? 'YOU' : `ROLE ${line.role}`}</small>
                    <p>{line.text}</p>
                    {showTranslation && <span>{line.translations[locale]}</span>}
                    <div className="line-actions"><button>🔊 Listen</button>{isChild && <button onClick={fakePronunciationCheck}>🎤 Speak</button>}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {score !== null && (
            <div className="score-card card">
              <div className="score-face">🌟</div>
              <div><small>PRONUNCIATION</small><h2>{score}% Great job!</h2><p>Nice clear voice. Try once more to earn 3 stars.</p></div>
              <div className="stars">⭐⭐⭐</div>
            </div>
          )}

          <div className="bottom-action">
            <button className="primary" onClick={() => setChildRole(childRole === 'A' ? 'B' : 'A')}>🔄 Switch & Play Again</button>
          </div>
        </section>
      )}
    </main>
  );
}

import React, { useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'lkms_msn_v1';

const ICONS = {
  app: 'https://i.postimg.cc/SKSWzKF7/xp-messenger-16.png',
  signin: 'https://i.postimg.cc/CL8sCrvv/signin.png',
  online: 'https://i.postimg.cc/YCf69WVw/online.png',
  away: 'https://i.postimg.cc/25SWt0xP/away.png',
  busy: 'https://i.postimg.cc/HLkMN6tF/busy.png',
  offline: 'https://i.postimg.cc/6pLr3vSK/offline.png',
  letter: 'https://i.postimg.cc/44vC4Kgj/letter.png',
  happy: 'https://i.postimg.cc/44vC4Kg6/happy.png',
  wink: 'https://i.postimg.cc/zDFMZ9CF/wink.png',
  nudge: 'https://i.postimg.cc/gjsBVZcc/nudge.png',
  send: 'https://i.postimg.cc/Rhdb7HCV/send.png',
  activities: 'https://i.postimg.cc/gcy9cwWy/activities.png',
  games: 'https://i.postimg.cc/SQL0QXhG/games.png',
  gift: 'https://i.postimg.cc/ZYPkY9SF/gift.png',
  invite: 'https://i.postimg.cc/wx5Kxtzd/invite.png',
  mountain: 'https://i.postimg.cc/VvgHqCsz/mountain.png',
  paint: 'https://i.postimg.cc/2yGXQZjS/paint.png',
  smallPaint: 'https://i.postimg.cc/QCmnQTNV/small-paint.png',
  block: 'https://i.postimg.cc/NFDP6HGM/small-block.png',
  video: 'https://i.postimg.cc/FzpnyLFk/video.png',
  voice: 'https://i.postimg.cc/2j7JRPQt/voice.png',
  voiceClip: 'https://i.postimg.cc/BbpwTKZX/voice-clip.png',
};

const TOP_8_CONTACTS = [
  { id: 'ramos444', name: 'ramos444', email: 'sergio@hotmail.com', status: 'Online' },
  { id: 'carliii_', name: 'carliii_', email: 'carliii@hotmail.com', status: 'Away' },
  { id: 'djdiora', name: 'djdiora', email: 'djdiora@hotmail.com', status: 'Online' },
  { id: 'edusilva', name: 'edusilva', email: 'edusilva@hotmail.com', status: 'Offline' },
  { id: 'nandot', name: 'nandot', email: 'nandot@hotmail.com', status: 'Busy' },
  { id: 'mandzkc', name: 'mandzkc', email: 'mandzkc@hotmail.com', status: 'Offline' },
];

const DEFAULT_THREADS = {
  ramos444: [
    { from: 'ramos444', time: '01:14', text: 'responde ya pesao, q te veo en el myspace' },
    { from: 'modric10_', time: '01:15', text: 'ejj estaba mirando las fotos, calmate' },
  ],
  carliii_: [
    { from: 'carliii_', time: 'ayer', text: 'Nedostaješ mi, Luka' },
  ],
  djdiora: [],
  edusilva: [
    { from: 'edusilva', time: '1/15', text: 'hey man, still got that mix CD from training?' },
  ],
  nandot: [
    { from: 'nandot', time: '1/16', text: 'el mejor nuevo mediocampistaaa' },
  ],
  mandzkc: [
    { from: 'mandzkc', time: '1/15', text: 'Dečki te nedostaju, brate' },
  ],
};

const SCRIPTED_SEQUENCES = {
  ramos444: [
    { from: 'ramos444', time: '01:16', text: 'ya bueno, pero no te duermas que luego no contestas' },
    { from: 'modric10_', time: '01:17', text: "I'm awake, relax... who else's photos would I even be looking at?" },
    { from: 'sistema', time: '01:18', text: '— ramos444 te ha enviado un zumbido —', isNudge: true },
    { from: 'ramos444', time: '01:18', text: 'no sé, tú sabrás, q te veo muy entretenío' },
    { from: 'modric10_', time: '01:19', text: 'stop being dramatic, come here and send a nudge if you miss me that much' },
    { from: 'ramos444', time: '01:20', text: 'no me digas dos veces lo del zumbido eh' },
  ],
  carliii_: [
    { from: 'modric10_', time: '01:18', text: 'miss you too man, still feels weird not having you around' },
  ],
  edusilva: [
    { from: 'modric10_', time: '01:19', text: 'yeah still got it in my bag' },
  ],
  mandzkc: [
    { from: 'modric10_', time: '01:20', text: "tell the boys I miss them too, we'll catch up soon" },
  ],
};

const SERGIO_REPLIES = [
  'jaja vale, luego te escribo',
  'mira q te mando zumbido otra vez eh',
  'estoy en camas, no me tardes',
];

function getStatusIcon(status) {
  if (status === 'Online') return ICONS.online;
  if (status === 'Away' || status === 'Idle') return ICONS.away;
  if (status === 'Busy') return ICONS.busy;
  return ICONS.offline;
}

function loadThreads() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_THREADS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_THREADS, ...parsed };
  } catch (_) {
    return DEFAULT_THREADS;
  }
}

function playNudgeSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [0, 0.11, 0.22].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(idx === 1 ? 165 : 220, now + offset);
      gain.gain.setValueAtTime(0.06, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.095);
    });
    setTimeout(() => ctx.close().catch(() => {}), 500);
  } catch (_) {}
}

export default function MsnMessenger() {
  const [signedIn, setSignedIn] = useState(true);
  const [loginEmail, setLoginEmail] = useState('modric10_@hotmail.com');
  const [myStatus, setMyStatus] = useState('Online');
  const [selectedId, setSelectedId] = useState('ramos444');
  const [threads, setThreads] = useState(loadThreads);
  const [draft, setDraft] = useState('');
  const [fontSize, setFontSize] = useState(11);
  const [nudge, setNudge] = useState(false);
  const [notice, setNotice] = useState('');

  const [typingLive, setTypingLive] = useState(null);
  const [sergioReplyTyping, setSergioReplyTyping] = useState(false);

  const runningSeqRef = useRef({});
  const sergioTimerRef = useRef(null);
  const nudgeTimerRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
    } catch (_) {}
  }, [threads]);

  useEffect(() => {
    return () => {
      if (sergioTimerRef.current) clearTimeout(sergioTimerRef.current);
      if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);
    };
  }, []);

  function shakeAndBeep() {
    playNudgeSound();
    setNudge(true);
    if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);
    nudgeTimerRef.current = setTimeout(() => setNudge(false), 450);
  }

  useEffect(() => {
    if (!signedIn) return;
    const seq = SCRIPTED_SEQUENCES[selectedId];
    if (!seq || seq.length === 0) return;
    if (runningSeqRef.current[selectedId]) return;

    const currentThread = threads[selectedId] || [];
    const remaining = seq.filter(
      (item) => !currentThread.some((m) => m.from === item.from && m.text === item.text)
    );

    if (remaining.length === 0) {
      runningSeqRef.current[selectedId] = true;
      return;
    }

    runningSeqRef.current[selectedId] = true;
    let cancelled = false;

    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

    (async () => {
      for (const step of remaining) {
        if (cancelled) break;

        if (step.from === 'modric10_') {
          for (let i = 1; i <= step.text.length; i += 1) {
            if (cancelled) break;
            setTypingLive({
              contactId: selectedId,
              from: step.from,
              time: step.time,
              text: step.text.slice(0, i),
            });
            await sleep(38);
          }
          if (cancelled) break;
          await sleep(220);
          setTypingLive(null);
          setThreads((prev) => {
            const list = prev[selectedId] || [];
            if (list.some((m) => m.from === step.from && m.text === step.text)) {
              return prev;
            }
            return {
              ...prev,
              [selectedId]: [...list, { from: step.from, time: step.time, text: step.text }],
            };
          });
        } else if (step.from === 'sistema') {
          if (step.isNudge) shakeAndBeep();
          setThreads((prev) => {
            const list = prev[selectedId] || [];
            if (list.some((m) => m.from === step.from && m.text === step.text)) {
              return prev;
            }
            return {
              ...prev,
              [selectedId]: [...list, { from: step.from, time: step.time, text: step.text }],
            };
          });
        } else {
          setTypingLive({
            contactId: selectedId,
            from: step.from,
            time: step.time,
            text: '',
          });
          await sleep(1100);
          if (cancelled) break;
          setTypingLive(null);
          setThreads((prev) => {
            const list = prev[selectedId] || [];
            if (list.some((m) => m.from === step.from && m.text === step.text)) {
              return prev;
            }
            return {
              ...prev,
              [selectedId]: [...list, { from: step.from, time: step.time, text: step.text }],
            };
          });
        }

        await sleep(350);
      }
    })();

    return () => {
      cancelled = true;
      setTypingLive((curr) => (curr?.contactId === selectedId ? null : curr));
    };
  }, [selectedId, signedIn]);

  const activeContact =
    TOP_8_CONTACTS.find((c) => c.id === selectedId) || TOP_8_CONTACTS[0];
  const messages = threads[activeContact.id] || [];
  const showLiveForActive = typingLive?.contactId === activeContact.id ? typingLive : null;

  function formatTime() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function appendSystem(text) {
    const now = formatTime();
    setThreads((prev) => ({
      ...prev,
      [activeContact.id]: [
        ...(prev[activeContact.id] || []),
        { from: 'sistema', time: now, text },
      ],
    }));
  }

  function sendMessage(e) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;

    const now = formatTime();
    const targetId = activeContact.id;
    const nextUserMsg = { from: 'modric10_', time: now, text };

    setThreads((prev) => {
      const current = prev[targetId] || [];
      return { ...prev, [targetId]: [...current, nextUserMsg] };
    });
    setDraft('');

    if (targetId === 'ramos444') {
      setSergioReplyTyping(true);
      if (sergioTimerRef.current) clearTimeout(sergioTimerRef.current);

      sergioTimerRef.current = setTimeout(() => {
        const replyNow = formatTime();
        setThreads((prev) => {
          const current = prev.ramos444 || [];
          const replyText = SERGIO_REPLIES[current.length % SERGIO_REPLIES.length];
          return {
            ...prev,
            ramos444: [...current, { from: 'ramos444', time: replyNow, text: replyText }],
          };
        });
        setSergioReplyTyping(false);
      }, 1150);
    }
  }

  function triggerNudge() {
    shakeAndBeep();
    appendSystem('— Has enviado un zumbido —');
  }

  function clearHistory() {
    setThreads((prev) => ({ ...prev, [activeContact.id]: [] }));
    setNotice(`Historial de ${activeContact.name} limpiado.`);
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: '#3a6ea5',
        border: '2px solid #0054e3',
        fontFamily: 'Tahoma, Verdana, sans-serif',
        fontSize: 11,
        color: '#000',
        transform: nudge ? 'translateX(4px)' : 'none',
        transition: 'transform 80ms ease',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#ece9d8',
          borderBottom: '1px solid #aca899',
          padding: '2px 6px',
        }}
      >
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" onClick={() => setSignedIn(false)} style={menuBtnStyle}>
            File
          </button>
          <button type="button" onClick={triggerNudge} style={menuBtnStyle}>
            Actions
          </button>
          <button
            type="button"
            onClick={() => setFontSize((s) => (s === 11 ? 13 : 11))}
            style={menuBtnStyle}
          >
            Tools
          </button>
          <button type="button" onClick={clearHistory} style={menuBtnStyle}>
            Help
          </button>
        </div>
        {notice && <span style={{ fontSize: 10, color: '#003399' }}>{notice}</span>}
      </div>

      {!signedIn ? (
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#d6e3f7',
            padding: 16,
          }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSignedIn(true);
            }}
            style={{
              width: 300,
              background: '#ece9d8',
              border: '2px solid #0054e3',
              padding: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <img src={ICONS.signin} alt="Sign in" style={{ width: 32, height: 32 }} />
              <strong>.NET Messenger Service</strong>
            </div>
            <label style={{ fontSize: 10 }}>
              E-mail address:
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                style={{ width: '100%', marginTop: 2, padding: 3, boxSizing: 'border-box' }}
              />
            </label>
            <label style={{ fontSize: 10 }}>
              Password:
              <input
                type="password"
                defaultValue="••••••••"
                style={{ width: '100%', marginTop: 2, padding: 3, boxSizing: 'border-box' }}
              />
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, marginTop: 4 }}>
              <button type="submit">OK</button>
            </div>
          </form>
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
          <aside
            style={{
              width: 190,
              display: 'flex',
              flexDirection: 'column',
              background: '#eaf1fb',
              borderRight: '2px solid #7f9db9',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'linear-gradient(90deg, #5b8bd6, #8cb3eb)',
                color: '#fff',
                padding: '5px 8px',
                fontWeight: 'bold',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <img src={getStatusIcon(myStatus)} alt="" style={{ width: 14, height: 14 }} />
                modric10_
              </span>
              <select
                value={myStatus}
                onChange={(e) => setMyStatus(e.target.value)}
                style={{ fontSize: 10 }}
              >
                <option value="Online">Online</option>
                <option value="Away">Away</option>
                <option value="Busy">Busy</option>
              </select>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: 6, background: '#fff' }}>
              <div style={{ fontSize: 10, fontWeight: 'bold', color: '#1b4f9c', marginBottom: 4 }}>
                Top 8 ({TOP_8_CONTACTS.length})
              </div>
              {TOP_8_CONTACTS.map((c) => {
                const active = c.id === activeContact.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(c.id);
                      setNotice('');
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      textAlign: 'left',
                      border: active ? '1px solid #316ac5' : '1px solid transparent',
                      background: active ? '#dceaff' : 'transparent',
                      padding: '4px 5px',
                      marginBottom: 2,
                      cursor: 'pointer',
                      fontSize: 11,
                    }}
                  >
                    <img
                      src={getStatusIcon(c.status)}
                      alt={c.status}
                      style={{ width: 14, height: 14 }}
                    />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {c.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              style={{
                background: '#d6e3f7',
                borderTop: '1px solid #8eaad6',
                padding: 6,
                fontSize: 10,
              }}
            >
              <div style={{ fontWeight: 'bold', color: '#1b4f9c', marginBottom: 4 }}>
                I want to...
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                <button type="button" onClick={() => appendSystem('Invitación enviada.')} style={miniActionStyle}>
                  <img src={ICONS.invite} alt="" style={icon12} /> Invite
                </button>
                <button type="button" onClick={() => appendSystem('Actividad iniciada.')} style={miniActionStyle}>
                  <img src={ICONS.activities} alt="" style={icon12} /> Activities
                </button>
                <button type="button" onClick={() => appendSystem('Juego listo.')} style={miniActionStyle}>
                  <img src={ICONS.games} alt="" style={icon12} /> Games
                </button>
                <button type="button" onClick={() => appendSystem('Regalo enviado.')} style={miniActionStyle}>
                  <img src={ICONS.gift} alt="" style={icon12} /> Gift
                </button>
              </div>
            </div>
          </aside>

          <section
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              background: '#dce6f5',
              padding: 6,
              gap: 5,
              minWidth: 0,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#fff',
                border: '1px solid #7f9db9',
                padding: '4px 8px',
                fontSize: 10,
              }}
            >
              <span>
                To: <strong>{activeContact.name}</strong> &lt;{activeContact.email}&gt;
              </span>
              <span style={{ display: 'flex', gap: 6 }}>
                <img src={ICONS.video} alt="Video" style={icon14} />
                <img src={ICONS.voice} alt="Voice" style={icon14} />
                <img src={ICONS.mountain} alt="Scene" style={icon14} />
              </span>
            </div>

            <div
              style={{
                flex: 1,
                background: '#fff',
                border: '1px solid #7f9db9',
                padding: 8,
                overflowY: 'auto',
                fontSize,
              }}
            >
              <div style={{ color: '#6b7280', fontSize: 10, marginBottom: 8 }}>
                Never give out your password or credit card number in an instant message conversation.
              </div>
              {messages.map((m, idx) => (
                <div key={idx} style={{ marginBottom: 5 }}>
                  {m.from === 'sistema' ? (
                    <em style={{ color: '#003399' }}>{m.text}</em>
                  ) : (
                    <>
                      <span style={{ color: '#666', fontSize: 10 }}>[{m.time}] </span>
                      <strong>{m.from}:</strong> {m.text}
                    </>
                  )}
                </div>
              ))}

              {showLiveForActive && (
                <div style={{ marginBottom: 5, color: '#374151' }}>
                  <span style={{ color: '#666', fontSize: 10 }}>[{showLiveForActive.time}] </span>
                  <strong>{showLiveForActive.from}:</strong> {showLiveForActive.text}
                  <span style={{ fontStyle: 'italic', fontSize: 10, marginLeft: 4 }}>
                    ({showLiveForActive.from} is typing...)
                  </span>
                </div>
              )}

              {activeContact.id === 'ramos444' && sergioReplyTyping && (
                <div style={{ color: '#4b5563', fontStyle: 'italic', fontSize: 10 }}>
                  ramos444 is typing...
                </div>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 2px' }}>
              <button type="button" onClick={() => setFontSize((s) => (s === 11 ? 13 : 11))} style={toolBtnStyle} title="Font">
                <img src={ICONS.letter} alt="Font" style={icon14} />
              </button>
              <button type="button" onClick={() => setDraft((d) => `${d} :)`)} style={toolBtnStyle} title="Emoticon">
                <img src={ICONS.happy} alt="Happy" style={icon14} />
              </button>
              <button type="button" onClick={() => setDraft((d) => `${d} ;)`)} style={toolBtnStyle} title="Wink">
                <img src={ICONS.wink} alt="Wink" style={icon14} />
              </button>
              <button type="button" onClick={triggerNudge} style={toolBtnStyle} title="Zumbido">
                <img src={ICONS.nudge} alt="Nudge" style={icon14} />
              </button>
              <button type="button" onClick={() => appendSystem('Nota de voz enviada.')} style={toolBtnStyle} title="Voice clip">
                <img src={ICONS.voiceClip} alt="Voice clip" style={icon14} />
              </button>
              <button type="button" onClick={() => appendSystem('Boceto enviado.')} style={toolBtnStyle} title="Paint">
                <img src={ICONS.smallPaint} alt="Paint" style={icon14} />
              </button>
              <button type="button" onClick={() => appendSystem(`${activeContact.name} bloqueado en sesión.`)} style={toolBtnStyle} title="Block">
                <img src={ICONS.block} alt="Block" style={icon14} />
              </button>
            </div>

            <form onSubmit={sendMessage} style={{ display: 'flex', gap: 6 }}>
              <textarea
                rows={2}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    sendMessage(e);
                  }
                }}
                placeholder={`Escribir a ${activeContact.name}...`}
                style={{
                  flex: 1,
                  border: '1px solid #7f9db9',
                  padding: 5,
                  fontSize,
                  resize: 'none',
                  fontFamily: 'inherit',
                }}
              />
              <button
                type="submit"
                style={{
                  width: 68,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                  fontSize: 10,
                  cursor: 'pointer',
                }}
              >
                <img src={ICONS.send} alt="Send" style={{ width: 16, height: 16 }} />
                Send
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

const menuBtnStyle = {
  background: 'transparent',
  border: 'none',
  fontSize: 11,
  cursor: 'pointer',
  padding: '1px 4px',
};

const toolBtnStyle = {
  background: '#ece9d8',
  border: '1px solid #aca899',
  padding: '2px 4px',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
};

const miniActionStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 3,
  background: '#fff',
  border: '1px solid #9ab4dc',
  fontSize: 9,
  padding: '2px 4px',
  cursor: 'pointer',
};

const icon12 = { width: 12, height: 12 };
const icon14 = { width: 14, height: 14 };

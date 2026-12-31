import React, { useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'lkms_msn_v2';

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

const CONTACTS = [
  { id: 'ramos444', name: 'ramos444', email: 's4ramos@hotmail.com', status: 'Online' },
  { id: 'carliii_', name: 'carliii_', email: 'vedcarliii@hotmail.com', status: 'Away' },
  { id: 'djdiora', name: 'djdiora', email: 'djd1ora@hotmail.com', status: 'Online' },
  { id: 'edusilva', name: 'edusilva', email: 'edusilva000@hotmail.com', status: 'Offline' },
  { id: 'nandot', name: 'nandot', email: 'nandotorres9@hotmail.com', status: 'Busy' },
  { id: 'mandzkc', name: 'mandzkc', email: 'mandzkc@hotmail.com', status: 'Offline' },
];

const DEFAULT_THREADS = {
  ramos444: [
    { from: 'ramos444', time: '01:14', text: 'responde ya pesao q te veo en el myspace' },
  ],
  carliii_: [
    { from: 'carliii_', time: 'ayer', text: 'nedostaješ mi, Luka' },
  ],
  djdiora: [],
  edusilva: [
    { from: 'edusilva', time: '1/15', text: 'hey man, still got that mix CD from training?' },
  ],
  nandot: [
    { from: 'nandot', time: '1/16', text: 'el mejor nuevo mediocampistaaa!!! :*' },
  ],
  mandzkc: [
    { from: 'mandzkc', time: '1/15', text: 'dečki te nedostaju, brate' },
  ],
};

const LUKA_TURNS = {
  ramos444: [
    {
      luka: 'ejj estaba mirando las fotos, calmate',
      sergio: 'ya bueno, pero no te duermas que luego no contestas',
    },
    {
      luka: "im awake, relax... who else's photos would i even be looking at?",
      sergio: '— ramos444 has just sent you a nudge! —',
      sergioIsNudge: true,
      sergioFollowup: 'no sé, tú sabrás, q te veo muy entretenío',
    },
    {
      lukaFakeDraft: 'what',
      luka: 'stop being dramatic',
      lukaFollowup: 'come here and send a nudge if you miss me that much :P',
      lukaFollowupDelay: 1350,
      sergio: 'no me digas dos veces lo del zumbido eeeeh',
      sergioDelay: 3200,
    },
    {
      luka: 'going to bed soon',
      sergio: ';)',
    },
    {
      luka: '?',
      sergio: 'wait lukita noooooooooo',
    },
    {
      luka: 'bye...',
      sergio: 'vale, luego te escribo :*',
      sergioFollowup: 'sleep well!!',
      lukaFollowup: '<3',
      lukaFollowupDelay: 1450,
    },
  ],
  carliii_: [
    { luka: 'miss you too, still feels weird not having you around', sergio: null },
  ],
  djdiora: [
    { luka: 'hey, you around?', sergio: null },
  ],
  edusilva: [
    { luka: 'yeah still got it in my bag', sergio: null },
  ],
  nandot: [
    { luka: 'haha appreciate it man, talk soon', sergio: null },
  ],
  mandzkc: [
    { luka: "tell the boys i miss them too, we'll catch up soon", sergio: null },
  ],
};

const EXTRA_SERGIO_REPLIES = [
  "eh, weren't you leaving?",
  "go to sleep lukita or you're gonna fall asleep in class",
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
  const [turnIndexByContact, setTurnIndexByContact] = useState({});
  const [extraReplyCount, setExtraReplyCount] = useState(0);
  const [fontSize, setFontSize] = useState(11);
  const [nudge, setNudge] = useState(false);
  const [notice, setNotice] = useState('');
  const [sergioTyping, setSergioTyping] = useState(false);
  const [pendingFollowup, setPendingFollowup] = useState(null);

  const typingTimerRef = useRef(null);
  const replyTimerRef = useRef(null);
  const followupStartTimerRef = useRef(null);
  const followupTypeTimerRef = useRef(null);
  const followupSendTimerRef = useRef(null);
  const nudgeTimerRef = useRef(null);
  const userEditedRef = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
    } catch (_) {}
  }, [threads]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
      if (followupStartTimerRef.current) clearTimeout(followupStartTimerRef.current);
      if (followupTypeTimerRef.current) clearTimeout(followupTypeTimerRef.current);
      if (followupSendTimerRef.current) clearTimeout(followupSendTimerRef.current);
      if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);
    };
  }, []);

  function shakeAndBeep() {
    playNudgeSound();
    setNudge(true);
    if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current);
    nudgeTimerRef.current = setTimeout(() => setNudge(false), 450);
  }

  // Animación de escritura para el mensaje principal de Luka
  useEffect(() => {
    if (!signedIn || sergioTyping || pendingFollowup) return;
    const turns = LUKA_TURNS[selectedId] || [];
    const idx = turnIndexByContact[selectedId] || 0;
    const turn = turns[idx];

    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }

    if (!turn || !turn.luka) {
      setDraft('');
      return;
    }

    userEditedRef.current = false;
    const steps = [];

    if (turn.lukaFakeDraft) {
      for (let i = 1; i <= turn.lukaFakeDraft.length; i += 1) {
        steps.push({ text: turn.lukaFakeDraft.slice(0, i), delay: 75 });
      }
      steps.push({ text: turn.lukaFakeDraft, delay: 560 });
      for (let i = turn.lukaFakeDraft.length - 1; i >= 0; i -= 1) {
        steps.push({ text: turn.lukaFakeDraft.slice(0, i), delay: 95 });
      }
      steps.push({ text: '', delay: 340 });
    }

    for (let i = 1; i <= turn.luka.length; i += 1) {
      const ch = turn.luka[i - 1];
      const delay = ch === ' ' ? 90 : ch === '.' ? 140 : 58;
      steps.push({ text: turn.luka.slice(0, i), delay });
    }

    let stepIdx = 0;
    setDraft('');

    const runStep = () => {
      if (userEditedRef.current || stepIdx >= steps.length) return;
      const current = steps[stepIdx];
      stepIdx += 1;
      setDraft(current.text);
      if (stepIdx < steps.length) {
        typingTimerRef.current = setTimeout(runStep, current.delay);
      }
    };

    typingTimerRef.current = setTimeout(runStep, 260);

    return () => {
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
        typingTimerRef.current = null;
      }
    };
  }, [selectedId, turnIndexByContact, signedIn, sergioTyping, pendingFollowup]);

  // Animación de escritura para lukaFollowup antes de enviarlo
  useEffect(() => {
    if (!pendingFollowup) return;

    const { targetId, text, startDelay, sendDelay, afterSend } = pendingFollowup;
    let cancelled = false;
    userEditedRef.current = false;

    const typeChars = (idx) => {
      if (cancelled || userEditedRef.current) return;
      if (idx <= text.length) {
        setDraft(text.slice(0, idx));
        const ch = text[idx - 1] || '';
        const charDelay = ch === ' ' ? 85 : 55;
        followupTypeTimerRef.current = setTimeout(() => typeChars(idx + 1), charDelay);
        return;
      }

      followupSendTimerRef.current = setTimeout(() => {
        if (cancelled) return;
        setThreads((prev) => ({
          ...prev,
          [targetId]: [
            ...(prev[targetId] || []),
            { from: 'modric10_', time: formatTime(), text },
          ],
        }));
        setDraft('');
        setPendingFollowup(null);
        if (afterSend) afterSend();
      }, sendDelay);
    };

    followupStartTimerRef.current = setTimeout(() => {
      if (!cancelled) typeChars(1);
    }, startDelay);

    return () => {
      cancelled = true;
      if (followupStartTimerRef.current) clearTimeout(followupStartTimerRef.current);
      if (followupTypeTimerRef.current) clearTimeout(followupTypeTimerRef.current);
      if (followupSendTimerRef.current) clearTimeout(followupSendTimerRef.current);
    };
  }, [pendingFollowup]);

  const activeContact =
    CONTACTS.find((c) => c.id === selectedId) || CONTACTS[0];
  const messages = threads[activeContact.id] || [];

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
        { from: 'system', time: now, text },
      ],
    }));
  }

  function sendMessage(e) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sergioTyping || pendingFollowup) return;

    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }

    const now = formatTime();
    const targetId = activeContact.id;
    const turns = LUKA_TURNS[targetId] || [];
    const currentIdx = turnIndexByContact[targetId] || 0;
    const currentTurn = turns[currentIdx];

    setThreads((prev) => ({
      ...prev,
      [targetId]: [...(prev[targetId] || []), { from: 'modric10_', time: now, text }],
    }));
    setDraft('');

    if (targetId === 'ramos444') {
      const hasTurn = Boolean(currentTurn);
      const extraLine = !hasTurn ? EXTRA_SERGIO_REPLIES[extraReplyCount] : null;

      if (!hasTurn && !extraLine) {
        return;
      }

      const isNudgeTurn = Boolean(currentTurn && currentTurn.lukaFollowup && currentTurn.sergio);

      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
      if (followupStartTimerRef.current) clearTimeout(followupStartTimerRef.current);
      if (followupTypeTimerRef.current) clearTimeout(followupTypeTimerRef.current);
      if (followupSendTimerRef.current) clearTimeout(followupSendTimerRef.current);

      if (isNudgeTurn) {
        setPendingFollowup({
          targetId: 'ramos444',
          text: currentTurn.lukaFollowup,
          startDelay: currentTurn.lukaFollowupDelay || 1350,
          sendDelay: 650,
          afterSend: () => {
            setSergioTyping(true);
            replyTimerRef.current = setTimeout(() => {
              setThreads((prev) => ({
                ...prev,
                ramos444: [
                  ...(prev.ramos444 || []),
                  { from: 'ramos444', time: formatTime(), text: currentTurn.sergio },
                ],
              }));
              setTurnIndexByContact((prev) => ({ ...prev, ramos444: currentIdx + 1 }));
              setSergioTyping(false);
            }, currentTurn.sergioDelay || 3200);
          },
        });
        return;
      }

      setSergioTyping(true);

      replyTimerRef.current = setTimeout(() => {
        const replyNow = formatTime();
        const additions = [];

        if (currentTurn) {
          if (currentTurn.sergio) {
            if (currentTurn.sergioIsNudge) shakeAndBeep();
            additions.push({
              from: currentTurn.sergioIsNudge ? 'system' : 'ramos444',
              time: replyNow,
              text: currentTurn.sergio,
            });
          }
          if (currentTurn.sergioFollowup) {
            additions.push({
              from: 'ramos444',
              time: replyNow,
              text: currentTurn.sergioFollowup,
            });
          }
        } else if (extraLine) {
          additions.push({
            from: 'ramos444',
            time: replyNow,
            text: extraLine,
          });
        }

        if (additions.length > 0) {
          setThreads((prev) => ({
            ...prev,
            ramos444: [...(prev.ramos444 || []), ...additions],
          }));
        }

        if (currentTurn) {
          setTurnIndexByContact((prev) => ({
            ...prev,
            ramos444: currentIdx + 1,
          }));
        } else {
          setExtraReplyCount((prev) => prev + 1);
        }
        setSergioTyping(false);

        if (currentTurn && currentTurn.lukaFollowup) {
          setPendingFollowup({
            targetId: 'ramos444',
            text: currentTurn.lukaFollowup,
            startDelay: currentTurn.lukaFollowupDelay || 1450,
            sendDelay: 650,
          });
        }
      }, 2400);
    } else if (currentTurn && currentIdx < turns.length) {
      setTurnIndexByContact((prev) => ({
        ...prev,
        [targetId]: currentIdx + 1,
      }));
    }
  }

  function triggerNudge() {
    shakeAndBeep();
    appendSystem('— You have just sent a nudge! —');
  }

  function clearHistory() {
    setPendingFollowup(null);
    setSergioTyping(false);
    setThreads((prev) => ({ ...prev, [activeContact.id]: [] }));
    setTurnIndexByContact((prev) => ({ ...prev, [activeContact.id]: 0 }));
    if (activeContact.id === 'ramos444') setExtraReplyCount(0);
    setDraft('');
    setNotice(`Cleared ${activeContact.name} history.`);
  }

  const isBusySending = sergioTyping || Boolean(pendingFollowup);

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
                Contacts ({CONTACTS.length})
              </div>
              {CONTACTS.map((c) => {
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
                <button type="button" onClick={() => appendSystem('Invitation sent.')} style={miniActionStyle}>
                  <img src={ICONS.invite} alt="" style={icon12} /> Invite
                </button>
                <button type="button" onClick={() => appendSystem('Activity started.')} style={miniActionStyle}>
                  <img src={ICONS.activities} alt="" style={icon12} /> Activities
                </button>
                <button type="button" onClick={() => appendSystem('Game ready.')} style={miniActionStyle}>
                  <img src={ICONS.games} alt="" style={icon12} /> Games
                </button>
                <button type="button" onClick={() => appendSystem('Gift sent.')} style={miniActionStyle}>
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
                  {m.from === 'system' ? (
                    <em style={{ color: '#003399' }}>{m.text}</em>
                  ) : (
                    <>
                      <span style={{ color: '#666', fontSize: 10 }}>[{m.time}] </span>
                      <strong>{m.from}:</strong> {m.text}
                    </>
                  )}
                </div>
              ))}

              {activeContact.id === 'ramos444' && sergioTyping && (
                <div style={{ color: '#4b5563', fontStyle: 'italic', fontSize: 10 }}>
                  ramos444 is typing...
                </div>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0 2px' }}>
              <button type="button" onClick={() => setFontSize((s) => (s === 11 ? 13 : 11))} style={toolBtnStyle} title="Font">
                <img src={ICONS.letter} alt="Font" style={icon14} />
              </button>
              <button type="button" onClick={() => { userEditedRef.current = true; setDraft((d) => `${d} :)`); }} style={toolBtnStyle} title="Emoticon">
                <img src={ICONS.happy} alt="Happy" style={icon14} />
              </button>
              <button type="button" onClick={() => { userEditedRef.current = true; setDraft((d) => `${d} ;)`); }} style={toolBtnStyle} title="Wink">
                <img src={ICONS.wink} alt="Wink" style={icon14} />
              </button>
              <button type="button" onClick={triggerNudge} style={toolBtnStyle} title="Nudge">
                <img src={ICONS.nudge} alt="Nudge" style={icon14} />
              </button>
              <button type="button" onClick={() => appendSystem('Voice clip sent.')} style={toolBtnStyle} title="Voice clip">
                <img src={ICONS.voiceClip} alt="Voice clip" style={icon14} />
              </button>
              <button type="button" onClick={() => appendSystem('Sketch sent.')} style={toolBtnStyle} title="Paint">
                <img src={ICONS.smallPaint} alt="Paint" style={icon14} />
              </button>
              <button type="button" onClick={() => appendSystem(`${activeContact.name} blocked for this session.`)} style={toolBtnStyle} title="Block">
                <img src={ICONS.block} alt="Block" style={icon14} />
              </button>
            </div>

            <form onSubmit={sendMessage} style={{ display: 'flex', gap: 6 }}>
              <textarea
                rows={2}
                value={draft}
                onChange={(e) => {
                  userEditedRef.current = true;
                  setDraft(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    sendMessage(e);
                  }
                }}
                placeholder={`Type a message to ${activeContact.name}...`}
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
                disabled={isBusySending}
                style={{
                  width: 68,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                  fontSize: 10,
                  cursor: isBusySending ? 'default' : 'pointer',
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

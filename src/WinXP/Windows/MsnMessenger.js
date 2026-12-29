import React, { useEffect, useState } from 'react';

const MSN_ICON = 'https://i.postimg.cc/Pr9VHh7P/MSN-Messenger.png';
const STORAGE_KEY = 'lkms_msn_v1';

const TOP_8_CONTACTS = [
  { id: 'ramos444', name: 'ramos444', email: 'sergio@hotmail.com', status: 'Online' },
  { id: 'carliii_', name: 'carliii_', email: 'carliii@hotmail.com', status: 'Idle' },
  { id: 'djdiora', name: 'djdiora', email: 'djdiora@hotmail.com', status: 'Online' },
  { id: 'edusilva', name: 'edusilva', email: 'edusilva@hotmail.com', status: 'Offline' },
  { id: 'nandot', name: 'nandot', email: 'nandot@hotmail.com', status: 'Online' },
  { id: 'mandzkc', name: 'mandzkc', email: 'mandzkc@hotmail.com', status: 'Offline' },
];

const DEFAULT_THREADS = {
  ramos444: [
    { from: 'ramos444', time: '01:14', text: 'responde ya pesao, q te veo en el myspace' },
    { from: 'modric10_', time: '01:15', text: 'ejj estaba mirando las fotos, calmate' },
  ],
  carliii_: [{ from: 'carliii_', time: ' ayer', text: 'pasate por el entreno mañana' }],
  djdiora: [{ from: 'djdiora', time: '1/14', text: 'brate, sigues vivo en camas?' }],
  edusilva: [{ from: 'edusilva', time: '1/15', text: 'luego te mando el cd' }],
  nandot: [{ from: 'nandot', time: '1/16', text: 'el mejor nuevo mediocampistaaa' }],
  mandzkc: [{ from: 'mandzkc', time: '1/15', text: 'pozz desde croacia' }],
};

const SERGIO_REPLIES = [
  'jaja vale, luego te escribo',
  'mira q te mando zumbido otra vez eh',
  'estoy en camas, no me tardes',
];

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

export default function MsnMessenger() {
  const [selectedId, setSelectedId] = useState('ramos444');
  const [threads, setThreads] = useState(loadThreads);
  const [draft, setDraft] = useState('');
  const [nudge, setNudge] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
    } catch (_) {}
  }, [threads]);

  const activeContact =
    TOP_8_CONTACTS.find((c) => c.id === selectedId) || TOP_8_CONTACTS[0];
  const messages = threads[activeContact.id] || [];

  function formatTime() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function sendMessage(e) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;

    const now = formatTime();
    const nextUserMsg = { from: 'modric10_', time: now, text };

    setThreads((prev) => {
      const current = prev[activeContact.id] || [];
      const updated = [...current, nextUserMsg];

      if (activeContact.id === 'ramos444') {
        const replyText =
          SERGIO_REPLIES[current.length % SERGIO_REPLIES.length];
        updated.push({
          from: 'ramos444',
          time: now,
          text: replyText,
        });
      }

      return { ...prev, [activeContact.id]: updated };
    });

    setDraft('');
  }

  function triggerNudge() {
    setNudge(true);
    const now = formatTime();
    setThreads((prev) => ({
      ...prev,
      [activeContact.id]: [
        ...(prev[activeContact.id] || []),
        { from: 'sistema', time: now, text: '— Has enviado un zumbido —' },
      ],
    }));
    setTimeout(() => setNudge(false), 450);
  }

  return (
    <div
      style={{
        display: 'flex',
        height: '100%',
        fontFamily: 'Tahoma, Verdana, sans-serif',
        fontSize: 11,
        background: '#dce6f5',
        transform: nudge ? 'translateX(4px)' : 'none',
        transition: 'transform 80ms ease',
      }}
    >
      {/* Top 8 de Luka como lista de contactos */}
      <aside
        style={{
          width: 170,
          borderRight: '1px solid #7f9db9',
          background: '#f4f7fb',
          padding: 8,
          boxSizing: 'border-box',
          overflowY: 'auto',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontWeight: 'bold',
            marginBottom: 8,
            paddingBottom: 6,
            borderBottom: '1px solid #c5d4e8',
          }}
        >
          <img src={MSN_ICON} alt="MSN" style={{ width: 18, height: 18 }} />
          <span>Top 8 (modric10_)</span>
        </div>

        {TOP_8_CONTACTS.map((c) => {
          const active = c.id === activeContact.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              style={{
                width: '100%',
                textAlign: 'left',
                border: active ? '1px solid #316ac5' : '1px solid transparent',
                background: active ? '#d6e6fa' : 'transparent',
                padding: '5px 6px',
                marginBottom: 3,
                cursor: 'pointer',
                fontSize: 11,
              }}
            >
              <div>
                <strong>{c.name}</strong>
              </div>
              <div style={{ fontSize: 10, color: '#445' }}>{c.status}</div>
            </button>
          );
        })}
      </aside>

      {/* Ventana de conversación */}
      <section
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          padding: 8,
          gap: 6,
          boxSizing: 'border-box',
          minWidth: 0,
        }}
      >
        <div
          style={{
            background: '#fff',
            border: '1px solid #7f9db9',
            padding: '5px 8px',
            fontSize: 10,
          }}
        >
          Para: <strong>{activeContact.name}</strong> &lt;{activeContact.email}&gt;
        </div>

        <div
          style={{
            flex: 1,
            background: '#fff',
            border: '1px solid #7f9db9',
            padding: 8,
            overflowY: 'auto',
          }}
        >
          {messages.map((m, idx) => (
            <div key={idx} style={{ marginBottom: 6 }}>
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
        </div>

        <form onSubmit={sendMessage} style={{ display: 'flex', gap: 6 }}>
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Escribir a ${activeContact.name}...`}
            style={{
              flex: 1,
              border: '1px solid #7f9db9',
              padding: '4px 6px',
              fontSize: 11,
            }}
          />
          <button type="button" onClick={triggerNudge} style={{ fontSize: 11 }}>
            Zumbido
          </button>
          <button type="submit" style={{ fontSize: 11, fontWeight: 'bold' }}>
            Enviar
          </button>
        </form>
      </section>
    </div>
  );
}

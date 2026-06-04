'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  time: string;
}

const HOTEL_PHONE_TEL     = 'tel:+922227825145';
const HOTEL_PHONE_DISPLAY = '+92-22-2782514';

const QUICK_REPLIES = [
  { label: 'Book a Room',    emoji: '🛏️' },
  { label: 'Room Service',   emoji: '🍽️' },
  { label: 'Check-in Info',  emoji: 'ℹ️'  },
  { label: 'Talk to Staff',  emoji: '📞' },
  { label: 'View Prices',    emoji: '💰' },
];

// SECURITY: max input length — prevent huge payloads
const MAX_INPUT_LEN = 1_000;
// Context cap sent to API
const MAX_CONTEXT = 10;

function getTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function ChatWidget() {
  const [open, setOpen]       = useState(false);
  const openRef               = useRef(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id:      crypto.randomUUID(),
      role:    'assistant',
      content: "Welcome to Indus Hotel, Hyderabad! ✨ I'm your personal concierge. How can I help you today?",
      time:    getTime(),
    },
  ]);
  const [input, setInput]     = useState('');
  const [loading, setLoading] = useState(false);
  const [hasNew, setHasNew]   = useState(false);

  const messagesRef     = useRef<HTMLDivElement>(null);
  const inputRef        = useRef<HTMLTextAreaElement>(null);
  const messagesStateRef = useRef(messages);

  useEffect(() => { messagesStateRef.current = messages; }, [messages]);

  // Scroll to bottom on new message
  const scrollToBottom = useCallback(() => {
    if (messagesRef.current)
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, []);
  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  // Sync openRef, focus, reset textarea
  useEffect(() => {
    openRef.current = open;
    if (open) {
      setHasNew(false);
      setTimeout(() => inputRef.current?.focus(), 300);
    } else {
      if (inputRef.current) inputRef.current.style.height = 'auto';
    }
  }, [open]);

  const sendMessage = useCallback(async (text: string) => {
    // SECURITY: trim + enforce max length
    const safe = text.trim().slice(0, MAX_INPUT_LEN);
    if (!safe || loading) return;

    const userMsg: Message = {
      id: crypto.randomUUID(), role: 'user', content: safe, time: getTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const allMessages = [...messagesStateRef.current, userMsg]
        .slice(-MAX_CONTEXT)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch('/api/chat', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        // SECURITY: only send role+content, never IDs or timestamps
        body: JSON.stringify({ messages: allMessages }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      const botMsg: Message = {
        id:      crypto.randomUUID(),
        role:    'assistant',
        content: typeof data.text === 'string' && data.text.trim()
          ? data.text.trim()
          : 'Sorry, something went wrong. Please try again!',
        time: getTime(),
      };

      setMessages((prev) => [...prev, botMsg]);
      if (!openRef.current) setHasNew(true);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id:      crypto.randomUUID(),
          role:    'assistant',
          content: `I'm having trouble connecting. Please call us at ${HOTEL_PHONE_DISPLAY} 📞`,
          time:    getTime(),
        },
      ]);
    } finally {
      setLoading(false);
      if (openRef.current) setHasNew(false);
    }
  }, [loading]);

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <>
      {/* ── Chat Window ── */}
      <div className={`ihc-window${open ? ' ihc-window--open' : ''}`}>

        {/* Header */}
        <div className="ihc-header">
          <button
            onClick={() => setOpen(false)}
            className="ihc-header__back"
            aria-label="Close chat"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>

          <div className="ihc-header__avatar">
            <div className="ihc-header__avatar-ring" aria-hidden="true"/>
            <div className="ihc-header__avatar-inner">🏨</div>
            <div className="ihc-header__online" aria-hidden="true"/>
          </div>

          <div className="ihc-header__info">
            <div className="ihc-header__name">
              Indus Hotel
              <svg width="13" height="13" viewBox="0 0 24 24" style={{marginLeft:'4px'}}>
                <path d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" stroke="#c9a84c" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                <path d="M9 12l2 2 4-4" stroke="#c9a84c" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="ihc-header__sub">AI Concierge · Online 24/7</div>
          </div>

          <a href={HOTEL_PHONE_TEL} className="ihc-header__call" aria-label={`Call ${HOTEL_PHONE_DISPLAY}`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 .9h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
            </svg>
          </a>
        </div>

        {/* Messages */}
        <div ref={messagesRef} className="ihc-messages" role="log" aria-live="polite" aria-label="Chat messages">
          {messages.map((msg, i) => {
            const isOut        = msg.role === 'user';
            const nextMsg      = messages[i + 1];
            const isLastInGrp  = !nextMsg || nextMsg.role !== msg.role;
            return (
              <div
                key={msg.id}
                className={`ihc-msg-row${isOut ? ' ihc-msg-row--out' : ''}${isLastInGrp ? ' ihc-msg-row--last' : ''}`}
              >
                {!isOut && (
                  <div className="ihc-msg-avatar" style={{ visibility: isLastInGrp ? 'visible' : 'hidden' }}>
                    🏨
                  </div>
                )}
                <div className="ihc-msg-col" style={{ alignItems: isOut ? 'flex-end' : 'flex-start' }}>
                  <div className={`ihc-bubble${isOut ? ' ihc-bubble--out' : ' ihc-bubble--in'}`}>
                    {msg.content}
                  </div>
                  {isLastInGrp && (
                    <div className="ihc-msg-time">{msg.time}</div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Typing indicator */}
          {loading && (
            <div className="ihc-msg-row ihc-msg-row--last">
              <div className="ihc-msg-avatar">🏨</div>
              <div className="ihc-typing">
                {(['d1','d2','d3'] as const).map((k, i) => (
                  <div key={k} className="ihc-typing__dot" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Quick replies */}
        <div className="ihc-quick" role="group" aria-label="Quick options">
          {QUICK_REPLIES.map((qr) => (
            <button
              key={qr.label}
              onClick={() => sendMessage(`${qr.label} ${qr.emoji}`)}
              disabled={loading}
              className="ihc-quick__btn"
            >
              {qr.emoji} {qr.label}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="ihc-input-bar">
          <div className="ihc-input-wrap">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value.slice(0, MAX_INPUT_LEN))}
              onKeyDown={handleKey}
              placeholder="Message concierge…"
              rows={1}
              className="ihc-textarea"
              aria-label="Type your message"
              maxLength={MAX_INPUT_LEN}
              onInput={(e) => {
                const t = e.target as HTMLTextAreaElement;
                t.style.height = 'auto';
                t.style.height = Math.min(t.scrollHeight, 100) + 'px';
              }}
            />
          </div>
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            className={`ihc-send${input.trim() && !loading ? ' ihc-send--active' : ''}`}
            aria-label="Send message"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>
      </div>

      {/* ── FAB ── */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="ihc-fab"
        aria-label={open ? 'Close chat' : 'Open chat'}
      >
        {open ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
          </svg>
        )}
        {hasNew && !open && <div className="ihc-fab__badge" aria-label="New message" />}
      </button>

      <style>{`
        /* ── Window ── */
        .ihc-window {
          position: fixed; bottom: 92px; right: 24px;
          width: 370px; max-width: calc(100vw - 32px);
          height: 580px; max-height: calc(100vh - 116px);
          background: #07111f;
          border: 1px solid rgba(201,168,76,0.2);
          border-radius: 20px; overflow: hidden;
          display: flex; flex-direction: column;
          box-shadow: 0 24px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(201,168,76,0.05);
          z-index: 9999;
          opacity: 0; transform: scale(0.94) translateY(16px);
          pointer-events: none;
          transition: opacity 0.22s ease, transform 0.22s cubic-bezier(.16,1,.3,1);
          transform-origin: bottom right;
          font-family: 'Jost', sans-serif;
        }
        .ihc-window--open {
          opacity: 1; transform: scale(1) translateY(0);
          pointer-events: auto;
        }

        /* ── Header ── */
        .ihc-header {
          display: flex; align-items: center; gap: 10px;
          padding: 12px 14px;
          border-bottom: 1px solid rgba(201,168,76,0.12);
          background: linear-gradient(180deg,#0d1e34,#07111f);
          flex-shrink: 0;
        }
        .ihc-header__back {
          background: none; border: none; color: #8a9bb0;
          cursor: pointer; padding: 4px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          transition: color 0.15s;
        }
        .ihc-header__back:hover { color: #c9a84c; }
        .ihc-header__avatar {
          position: relative; flex-shrink: 0; width: 42px; height: 42px;
        }
        .ihc-header__avatar-ring {
          position: absolute; inset: -2px; border-radius: 50%;
          background: linear-gradient(135deg, #c9a84c, #9a7830);
          z-index: 0;
        }
        .ihc-header__avatar-inner {
          position: relative; z-index: 1;
          width: 100%; height: 100%; border-radius: 50%;
          background: #0d1e34; border: 2px solid #07111f;
          display: flex; align-items: center; justify-content: center; font-size: 18px;
        }
        .ihc-header__online {
          position: absolute; bottom: 1px; right: 1px; z-index: 2;
          width: 10px; height: 10px; border-radius: 50%;
          background: #22c55e; border: 2px solid #07111f;
        }
        .ihc-header__info { flex: 1; min-width: 0; }
        .ihc-header__name {
          display: flex; align-items: center;
          font-size: 14px; font-weight: 500; color: #f5f0e8;
          letter-spacing: 0.2px;
        }
        .ihc-header__sub { font-size: 11px; color: #3d5166; margin-top: 1px; }
        .ihc-header__call {
          width: 34px; height: 34px; border-radius: 50%;
          background: rgba(201,168,76,0.1); border: 1px solid rgba(201,168,76,0.2);
          color: #c9a84c; display: flex; align-items: center; justify-content: center;
          text-decoration: none; transition: background 0.15s;
        }
        .ihc-header__call:hover { background: rgba(201,168,76,0.2); }

        /* ── Messages ── */
        .ihc-messages {
          flex: 1; overflow-y: auto; padding: 14px 12px 8px;
          display: flex; flex-direction: column; gap: 2px;
          scrollbar-width: thin; scrollbar-color: #1e3a5f transparent;
        }
        .ihc-msg-row {
          display: flex; flex-direction: row;
          align-items: flex-end; gap: 8px;
        }
        .ihc-msg-row--last { margin-bottom: 8px; }
        .ihc-msg-row--out { flex-direction: row-reverse; }
        .ihc-msg-avatar {
          width: 26px; height: 26px; border-radius: 50%; flex-shrink: 0;
          background: #0d1e34; border: 1px solid rgba(201,168,76,0.15);
          display: flex; align-items: center; justify-content: center; font-size: 12px;
        }
        .ihc-msg-col { max-width: 74%; display: flex; flex-direction: column; gap: 2px; }
        .ihc-bubble {
          padding: 10px 14px; font-size: 14px; line-height: 1.55;
          word-break: break-word; border-radius: 18px;
        }
        .ihc-bubble--in {
          background: #0d1e34; color: #f5f0e8;
          border-bottom-left-radius: 4px;
          border: 1px solid rgba(255,255,255,0.05);
        }
        .ihc-bubble--out {
          background: linear-gradient(135deg, #c9a84c, #9a7830);
          color: #07111f; font-weight: 500;
          border-bottom-right-radius: 4px;
        }
        .ihc-msg-time { font-size: 10px; color: #3d5166; padding: 0 4px; }

        /* ── Typing ── */
        .ihc-typing {
          background: #0d1e34; border: 1px solid rgba(255,255,255,0.05);
          border-radius: 18px; border-bottom-left-radius: 4px;
          padding: 14px 18px; display: flex; gap: 5px; align-items: center;
        }
        .ihc-typing__dot {
          width: 6px; height: 6px; border-radius: 50%; background: #c9a84c;
          animation: dot-bounce 1.2s infinite;
        }

        /* ── Quick replies ── */
        .ihc-quick {
          display: flex; gap: 7px; overflow-x: auto;
          padding: 8px 12px; flex-shrink: 0; scrollbar-width: none;
          border-top: 1px solid rgba(201,168,76,0.08);
        }
        .ihc-quick::-webkit-scrollbar { display: none; }
        .ihc-quick__btn {
          flex-shrink: 0; padding: 7px 14px; border-radius: 99px;
          border: 1px solid rgba(201,168,76,0.2);
          background: rgba(201,168,76,0.05); color: #c9a84c;
          font-size: 12px; font-weight: 500; font-family: inherit;
          cursor: pointer; white-space: nowrap;
          transition: background 0.15s, border-color 0.15s;
        }
        .ihc-quick__btn:hover:not(:disabled) { background: rgba(201,168,76,0.12); border-color: rgba(201,168,76,0.4); }
        .ihc-quick__btn:disabled { opacity: 0.4; cursor: not-allowed; }

        /* ── Input ── */
        .ihc-input-bar {
          display: flex; align-items: flex-end; gap: 8px;
          padding: 10px 12px; border-top: 1px solid rgba(201,168,76,0.1);
          background: #07111f; flex-shrink: 0;
        }
        .ihc-input-wrap {
          flex: 1; background: #0d1e34;
          border: 1px solid rgba(201,168,76,0.15);
          border-radius: 18px; display: flex; align-items: center;
          padding: 0 4px 0 14px; min-height: 42px;
          transition: border-color 0.15s;
        }
        .ihc-input-wrap:focus-within { border-color: rgba(201,168,76,0.4); }
        .ihc-textarea {
          flex: 1; background: transparent; border: none; outline: none;
          color: #f5f0e8; font-size: 14px; font-family: inherit;
          padding: 10px 0; resize: none; max-height: 100px; overflow-y: auto;
          line-height: 1.45; scrollbar-width: none;
        }
        .ihc-textarea::placeholder { color: #3d5166; }
        .ihc-send {
          width: 38px; height: 38px; border-radius: 50%; border: none;
          background: rgba(201,168,76,0.12); color: #3d5166;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: all 0.15s; flex-shrink: 0;
        }
        .ihc-send--active { background: linear-gradient(135deg,#c9a84c,#9a7830); color: #07111f; }
        .ihc-send--active:hover { transform: scale(1.06); }
        .ihc-send:disabled { cursor: not-allowed; opacity: 0.4; }

        /* ── FAB ── */
        .ihc-fab {
          position: fixed; bottom: 24px; right: 24px;
          width: 56px; height: 56px; border-radius: 50%; border: none;
          background: linear-gradient(135deg, #c9a84c, #9a7830);
          cursor: pointer; z-index: 10000;
          display: flex; align-items: center; justify-content: center;
          color: #07111f;
          box-shadow: 0 4px 24px rgba(201,168,76,0.4);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .ihc-fab:hover { transform: scale(1.08); box-shadow: 0 6px 32px rgba(201,168,76,0.55); }
        .ihc-fab__badge {
          position: absolute; top: 8px; right: 8px;
          width: 10px; height: 10px; border-radius: 50%;
          background: #0095f6; border: 2px solid #07111f;
        }

        @media (max-width: 400px) {
          .ihc-window { bottom: 80px; right: 16px; width: calc(100vw - 32px); }
          .ihc-fab { bottom: 20px; right: 16px; }
        }
      `}</style>

      {/* Global animation keyframes */}
      <style>{`
        @keyframes dot-bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-5px); }
        }
      `}</style>
    </>
  );
}

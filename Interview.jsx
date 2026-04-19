import { useState, useEffect, useRef } from 'react';
import { paigeOpenPreRead, paigeContinuePreRead, paigeOpenPostRead, paigeContinuePostRead, extractBookInsights } from '../claude.js';

export default function Interview({ book, mode, apiKey, onBack, onComplete, onMissingKey }) {
  const [conversation, setConversation] = useState(
    mode === 'pre' ? (book.preConversation || []) : []
  );
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [wrappingUp, setWrappingUp] = useState(false);
  const chatEndRef = useRef(null);

  // Open the conversation if it's new
  useEffect(() => {
    if (!apiKey) { onMissingKey(); return; }
    if (conversation.length === 0) {
      openConversation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation, loading]);

  async function openConversation() {
    setLoading(true);
    setError(null);
    try {
      const opener = mode === 'pre'
        ? await paigeOpenPreRead(apiKey, book)
        : await paigeOpenPostRead(apiKey, book);
      setConversation([{ role: 'paige', text: opener, ts: Date.now() }]);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function sendTurn() {
    if (!input.trim() || loading) return;
    const userTurn = { role: 'you', text: input.trim(), ts: Date.now() };
    const next = [...conversation, userTurn];
    setConversation(next);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const reply = mode === 'pre'
        ? await paigeContinuePreRead(apiKey, book, next)
        : await paigeContinuePostRead(apiKey, book, next);
      setConversation([...next, { role: 'paige', text: reply, ts: Date.now() }]);
    } catch (e) {
      setError(e.message);
      // Roll back the user message so they can retry
      setConversation(conversation);
      setInput(userTurn.text);
    } finally {
      setLoading(false);
    }
  }

  async function handleFinish() {
    if (conversation.length < 2) {
      // Can't finish an empty conversation
      onBack();
      return;
    }

    if (mode === 'post') {
      setWrappingUp(true);
      try {
        const insights = await extractBookInsights(apiKey, conversation);
        onComplete(mode, conversation, insights);
      } catch (e) {
        // Save even if extraction fails
        onComplete(mode, conversation, null);
      }
    } else {
      onComplete(mode, conversation, null);
    }
  }

  const eyebrow = mode === 'pre' ? 'Before you begin' : 'Now that you\'ve finished';

  return (
    <div className="interview">
      <div className="interview-header">
        <div className="interview-eyebrow">{eyebrow}</div>
        <div className="interview-book-title">{book.title}</div>
        <div className="interview-book-author">{book.author}</div>
      </div>

      <div className="chat">
        {conversation.map((turn, i) => (
          <div key={i} className={`msg ${turn.role}`}>
            <div className="msg-avatar">
              {turn.role === 'paige' ? 'P' : 'Y'}
            </div>
            <div className="msg-content">
              <div className="msg-name">{turn.role === 'paige' ? 'Paige' : 'You'}</div>
              <div className="msg-text">{turn.text}</div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="msg paige">
            <div className="msg-avatar">P</div>
            <div className="msg-content">
              <div className="msg-name">Paige</div>
              <div className="msg-text">
                <span className="msg-thinking"><span></span><span></span><span></span></span>
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {error && (
        <div style={{ padding: 12, background: 'rgba(184, 93, 63, 0.1)', borderRadius: 10, color: 'var(--terracotta-dark)', fontSize: '0.9rem', marginBottom: 12 }}>
          {error}
        </div>
      )}

      <div className="chat-input">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              sendTurn();
            }
          }}
          placeholder={loading ? 'Paige is thinking…' : 'Type your answer…'}
          disabled={loading || wrappingUp}
        />
        <div className="chat-input-row">
          <span className="chat-hint">⌘/Ctrl + Enter to send</span>
          <button
            className="btn btn-primary"
            onClick={sendTurn}
            disabled={loading || wrappingUp || !input.trim()}
          >
            Send
          </button>
        </div>
      </div>

      <div className="interview-actions">
        <button className="btn btn-ghost" onClick={onBack}>
          ← Back to shelf
        </button>
        <button
          className="btn btn-secondary"
          onClick={handleFinish}
          disabled={wrappingUp}
        >
          {wrappingUp ? 'Saving…' : (mode === 'pre' ? 'Start reading' : 'Save to journal')}
        </button>
      </div>
    </div>
  );
}

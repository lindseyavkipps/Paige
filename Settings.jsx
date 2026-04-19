import { useState, useRef } from 'react';

export default function Settings({ apiKey, onSaveKey, goal, onSaveGoal, onExport, onImport, onWipe }) {
  const [keyInput, setKeyInput] = useState(apiKey || '');
  const [goalInput, setGoalInput] = useState(goal);
  const [showKey, setShowKey] = useState(false);
  const fileRef = useRef();

  const keyMasked = apiKey ? `${apiKey.slice(0, 8)}…${apiKey.slice(-4)}` : '';

  return (
    <div className="settings">
      <h2>Settings</h2>
      <p>
        Paige runs entirely in your browser. Your books, your conversations, and your API key all live in your device's local storage — they never touch a server of mine.
      </p>

      <div className="field">
        <label>Anthropic API key</label>
        <div className="key-field">
          <input
            type={showKey ? 'text' : 'password'}
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="sk-ant-api03-…"
          />
          <button
            style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', padding: '6px 12px', fontSize: '0.8rem', color: 'var(--ink-muted)' }}
            onClick={() => setShowKey(s => !s)}
          >
            {showKey ? 'Hide' : 'Show'}
          </button>
        </div>
        <div className={`key-status ${apiKey ? 'ok' : 'missing'}`}>
          {apiKey ? `✓ Key saved (${keyMasked})` : '✗ No key saved yet'}
        </div>
        <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
          <button className="btn btn-primary" onClick={() => onSaveKey(keyInput.trim())}>
            Save key
          </button>
          {apiKey && (
            <button className="btn btn-ghost" onClick={() => { setKeyInput(''); onSaveKey(''); }}>
              Remove key
            </button>
          )}
        </div>
        <p style={{ marginTop: 14, fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
          Get a key at <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer">console.anthropic.com</a>.
          Paige uses Claude Sonnet 4.6. Each book's pre-read and post-read conversation together typically cost a few cents.
        </p>
      </div>

      <div className="spacer-md" />

      <div className="field">
        <label>Yearly reading goal</label>
        <input
          type="number"
          value={goalInput}
          min={1}
          max={500}
          onChange={(e) => setGoalInput(parseInt(e.target.value) || 1)}
        />
        <div style={{ marginTop: 10 }}>
          <button className="btn btn-primary" onClick={() => onSaveGoal(goalInput)}>
            Save goal
          </button>
        </div>
      </div>

      <div className="spacer-lg" />

      <div className="field">
        <label>Backup and restore</label>
        <p style={{ fontSize: '0.85rem', color: 'var(--ink-muted)', margin: '4px 0 10px' }}>
          Download a JSON backup of everything. Keep this safe — it's your whole reading journal.
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={onExport}>Download backup</button>
          <button className="btn btn-secondary" onClick={() => fileRef.current?.click()}>
            Restore from backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={(e) => {
              if (e.target.files?.[0]) onImport(e.target.files[0]);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      <div className="danger-zone">
        <div className="field">
          <label>Danger zone</label>
          <p style={{ fontSize: '0.85rem', color: 'var(--ink-muted)', margin: '4px 0 10px' }}>
            Erase all books, conversations, settings, and your stored API key. This cannot be undone.
          </p>
          <button className="btn btn-danger" onClick={onWipe}>Erase everything</button>
        </div>
      </div>

      <div className="spacer-lg" />
    </div>
  );
}

import { useState } from 'react';

const MOOD_OPTIONS = [
  'reflective', 'absorbing', 'demanding', 'comforting',
  'unsettling', 'tender', 'sharp', 'sprawling',
  'intimate', 'playful', 'sad', 'angry',
  'funny', 'strange', 'precise', 'dreamy'
];

export default function BookView({ book, onBack, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(
    book.rating === null || !book.moodTags || book.moodTags.length === 0
  );
  const [rating, setRating] = useState(book.rating || 0);
  const [moodTags, setMoodTags] = useState(book.moodTags || book.suggestedMoodTags || []);
  const [recommendFor, setRecommendFor] = useState(book.recommendFor || '');

  const toggleMood = (tag) => {
    setMoodTags(prev => prev.includes(tag)
      ? prev.filter(t => t !== tag)
      : [...prev, tag]
    );
  };

  const save = () => {
    onUpdate({ rating, moodTags, recommendFor });
    setEditing(false);
  };

  const finishedDate = book.finishedAt
    ? new Date(book.finishedAt).toLocaleDateString('en-GB', { month: 'long', day: 'numeric', year: 'numeric' })
    : '';

  return (
    <div className="book-view">
      <button className="book-view-back btn-ghost" onClick={onBack}>
        ← Back to shelf
      </button>

      <div className="book-view-header">
        <div className="book-view-title">{book.title}</div>
        <div className="book-view-author">by {book.author}</div>
        <div className="book-view-meta">
          {book.genre && <span className="book-tag">{book.genre}</span>}
          {book.fictionNonfiction && <span className="book-tag">{book.fictionNonfiction}</span>}
          {finishedDate && <span className="book-tag">Finished {finishedDate}</span>}
        </div>
      </div>

      {book.summary && (
        <div className="section">
          <div className="section-title">In one line</div>
          <div className="journal-entry" style={{ fontStyle: 'italic' }}>
            {book.summary}
          </div>
        </div>
      )}

      {book.quotableLine && (
        <div className="section">
          <div className="section-title">Something you said</div>
          <div className="journal-entry" style={{ fontStyle: 'italic', borderLeft: '3px solid var(--terracotta)' }}>
            "{book.quotableLine}"
          </div>
        </div>
      )}

      <div className="section">
        <div className="section-title">Your rating</div>
        {editing ? (
          <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
            <StarPicker value={rating} onChange={setRating} />
            <span className="muted" style={{ fontSize: '0.9rem' }}>
              {rating === 0 && 'Tap to rate'}
              {rating === 1 && 'Did not land'}
              {rating === 2 && 'Mixed'}
              {rating === 3 && 'Liked it'}
              {rating === 4 && 'Really liked it'}
              {rating === 5 && 'A keeper'}
            </span>
          </div>
        ) : (
          <div className="rating-big">
            {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
          </div>
        )}
      </div>

      <div className="section">
        <div className="section-title">Mood</div>
        {book.themes && book.themes.length > 0 && !editing && (
          <div className="mood-tags" style={{ marginBottom: 12 }}>
            {book.themes.map((theme, i) => (
              <span key={i} className="mood-tag" style={{ fontStyle: 'italic', fontFamily: 'var(--serif)' }}>{theme}</span>
            ))}
          </div>
        )}
        {editing ? (
          <div className="mood-tags">
            {MOOD_OPTIONS.map(tag => (
              <button
                key={tag}
                className={`radio-pill ${moodTags.includes(tag) ? 'selected' : ''}`}
                onClick={() => toggleMood(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        ) : (
          <div className="mood-tags">
            {moodTags.length > 0
              ? moodTags.map(tag => <span key={tag} className="mood-tag">{tag}</span>)
              : <span className="muted">—</span>
            }
          </div>
        )}
      </div>

      <div className="section">
        <div className="section-title">Who you'd recommend this to</div>
        {editing ? (
          <div className="field">
            <input
              type="text"
              value={recommendFor}
              onChange={(e) => setRecommendFor(e.target.value)}
              placeholder="Anyone in mind? Or a type of reader?"
            />
          </div>
        ) : (
          <div style={{ fontSize: '1rem', color: recommendFor ? 'var(--ink)' : 'var(--ink-muted)' }}>
            {recommendFor || '—'}
          </div>
        )}
      </div>

      {book.postConversation && book.postConversation.length > 0 && (
        <div className="section">
          <div className="section-title">Your conversation with Paige</div>
          <div className="journal-entry">
            {book.postConversation.map((turn, i) => (
              <div key={i} className={`turn ${turn.role}`}>
                <div className="turn-label">{turn.role === 'paige' ? 'Paige' : 'You'}</div>
                <p>{turn.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {book.preConversation && book.preConversation.length > 0 && (
        <div className="section">
          <div className="section-title">Before you started</div>
          <div className="journal-entry">
            {book.preConversation.map((turn, i) => (
              <div key={i} className={`turn ${turn.role}`}>
                <div className="turn-label">{turn.role === 'paige' ? 'Paige' : 'You'}</div>
                <p>{turn.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="spacer-lg" />

      <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between' }}>
        {editing ? (
          <button className="btn btn-primary" onClick={save}>Save</button>
        ) : (
          <button className="btn btn-secondary" onClick={() => setEditing(true)}>Edit</button>
        )}
        <button className="btn btn-ghost" style={{ color: 'var(--terracotta-dark)' }} onClick={() => {
          if (confirm(`Delete "${book.title}"? This can't be undone.`)) onDelete();
        }}>Delete book</button>
      </div>
    </div>
  );
}

function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: 'flex', gap: 4, fontSize: '1.8rem', color: 'var(--gold)', cursor: 'pointer' }}>
      {[1, 2, 3, 4, 5].map(n => (
        <span
          key={n}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(n)}
          style={{ userSelect: 'none' }}
        >
          {n <= (hover || value) ? '★' : '☆'}
        </span>
      ))}
    </div>
  );
}

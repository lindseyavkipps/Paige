import { useState } from 'react';

const COMMON_GENRES = [
  'Literary fiction', 'Historical fiction', 'Mystery', 'Thriller',
  'Science fiction', 'Fantasy', 'Romance', 'Memoir',
  'Biography', 'Essays', 'History', 'Science',
  'Business', 'Self-help', 'Poetry', 'Other'
];

export default function AddBookModal({ onAdd, onClose }) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [genre, setGenre] = useState('');
  const [fictionNonfiction, setFictionNonfiction] = useState('');

  const canSubmit = title.trim() && author.trim();

  const submit = () => {
    if (!canSubmit) return;
    onAdd({
      title: title.trim(),
      author: author.trim(),
      genre: genre.trim() || null,
      fictionNonfiction: fictionNonfiction || null,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">What are you picking up?</div>
          <div className="modal-subtitle">Paige will talk with you about it in a moment.</div>
        </div>

        <div className="modal-body">
          <div className="field">
            <label>Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              placeholder="The book title"
            />
          </div>

          <div className="field">
            <label>Author</label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="First and last name"
            />
          </div>

          <div className="field">
            <label>Genre</label>
            <div className="radio-group">
              {COMMON_GENRES.map(g => (
                <button
                  key={g}
                  className={`radio-pill ${genre === g ? 'selected' : ''}`}
                  onClick={() => setGenre(genre === g ? '' : g)}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label>Fiction or nonfiction</label>
            <div className="radio-group">
              {['Fiction', 'Nonfiction'].map(t => (
                <button
                  key={t}
                  className={`radio-pill ${fictionNonfiction === t ? 'selected' : ''}`}
                  onClick={() => setFictionNonfiction(fictionNonfiction === t ? '' : t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={submit}
            disabled={!canSubmit}
          >
            Start with Paige →
          </button>
        </div>
      </div>
    </div>
  );
}

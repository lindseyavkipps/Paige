export default function Shelf({ state, onAdd, onOpen, onStartPostRead }) {
  const { books, goal, year } = state;
  const finished = books.filter(b => b.status === 'finished');
  const reading = books.filter(b => b.status === 'reading');

  // Progress vs pace (assumes calendar year goal)
  const dayOfYear = Math.floor((Date.now() - new Date(year, 0, 1).getTime()) / (1000 * 60 * 60 * 24));
  const yearProgress = dayOfYear / 365;
  const expectedBooks = goal * yearProgress;
  const paceDelta = finished.length - expectedBooks;

  if (books.length === 0) {
    return (
      <>
        <div className="shelf-header">
          <h1 className="shelf-title">Your <em>shelf</em></h1>
        </div>
        <div className="empty-state">
          <h2>An empty shelf.</h2>
          <p>Add your first book to start a conversation with Paige about what you're picking up and why.</p>
          <button className="btn btn-primary" onClick={onAdd}>Add a book</button>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="shelf-header">
        <h1 className="shelf-title">Your <em>shelf</em></h1>
        <div className="shelf-stats">
          <div><strong>{finished.length}</strong> of {goal} finished</div>
          <div><strong>{reading.length}</strong> in progress</div>
          {finished.length > 0 && (
            <div className={paceDelta >= 0 ? '' : 'muted'}>
              {paceDelta >= 0
                ? `${paceDelta.toFixed(1)} ahead of pace`
                : `${Math.abs(paceDelta).toFixed(1)} behind pace`}
            </div>
          )}
        </div>
      </div>

      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${Math.min(100, (finished.length / goal) * 100)}%` }}
        />
        <div
          className="progress-pace"
          style={{ left: `${Math.min(100, yearProgress * 100)}%` }}
          title="Today's pace line"
        />
      </div>

      <div className="shelf-grid">
        {reading.map(book => (
          <BookCard key={book.id} book={book} onClick={() => onOpen(book)} onFinish={() => onStartPostRead(book.id)} />
        ))}
        {finished.map(book => (
          <BookCard key={book.id} book={book} onClick={() => onOpen(book)} />
        ))}
        <button className="add-card" onClick={onAdd}>
          <span className="add-card-icon">+</span>
          <span>Add a book</span>
        </button>
      </div>
    </>
  );
}

function BookCard({ book, onClick, onFinish }) {
  const statusLabel = book.status === 'reading'
    ? (book.preConversation && book.preConversation.length > 0 ? 'Reading' : 'Just added')
    : 'Finished';

  return (
    <button className={`book-card status-${book.status}`} onClick={onClick}>
      <div className="book-status">{statusLabel}</div>
      <div className="book-title">{book.title}</div>
      <div className="book-author">{book.author}</div>
      <div className="book-meta">
        {book.genre && <span className="book-tag">{book.genre}</span>}
        {book.fictionNonfiction && <span className="book-tag">{book.fictionNonfiction}</span>}
      </div>
      {book.status === 'finished' && book.rating && (
        <div className="book-rating">
          {'★'.repeat(book.rating)}{'☆'.repeat(5 - book.rating)}
        </div>
      )}
      {book.status === 'reading' && book.preConversation && book.preConversation.length > 0 && onFinish && (
        <div style={{ marginTop: 6 }}>
          <span
            className="book-tag"
            style={{ background: 'var(--terracotta)', color: 'var(--cream-soft)', cursor: 'pointer' }}
            onClick={(e) => { e.stopPropagation(); onFinish(); }}
          >
            Mark as finished →
          </span>
        </div>
      )}
    </button>
  );
}

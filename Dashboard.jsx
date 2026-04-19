export default function Dashboard({ state }) {
  const { books, goal, year } = state;
  const finished = books.filter(b => b.status === 'finished');

  // Pace
  const dayOfYear = Math.floor((Date.now() - new Date(year, 0, 1).getTime()) / (1000 * 60 * 60 * 24));
  const yearProgress = dayOfYear / 365;
  const expectedBooks = goal * yearProgress;
  const paceDelta = finished.length - expectedBooks;

  // Fiction/nonfiction mix
  const fiction = finished.filter(b => b.fictionNonfiction === 'Fiction').length;
  const nonfiction = finished.filter(b => b.fictionNonfiction === 'Nonfiction').length;
  const unspec = finished.length - fiction - nonfiction;

  // Genre mix
  const genreCounts = {};
  finished.forEach(b => {
    if (b.genre) genreCounts[b.genre] = (genreCounts[b.genre] || 0) + 1;
  });
  const genres = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]);

  // Theme frequency across all books
  const themeCounts = {};
  finished.forEach(b => {
    (b.themes || []).forEach(t => {
      themeCounts[t] = (themeCounts[t] || 0) + 1;
    });
  });
  const themes = Object.entries(themeCounts).sort((a, b) => b[1] - a[1]);

  // Mood frequency
  const moodCounts = {};
  finished.forEach(b => {
    (b.moodTags || []).forEach(t => {
      moodCounts[t] = (moodCounts[t] || 0) + 1;
    });
  });
  const moods = Object.entries(moodCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);

  // Rating distribution
  const avgRating = finished.filter(b => b.rating).reduce((sum, b) => sum + b.rating, 0) /
                    (finished.filter(b => b.rating).length || 1);

  // Top-rated books
  const topRated = [...finished]
    .filter(b => b.rating >= 4)
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 5);

  if (finished.length === 0) {
    return (
      <div className="dashboard">
        <div className="dashboard-header">
          <div className="dashboard-year">{year}</div>
          <h1 className="dashboard-title">Your reading <em>year</em></h1>
        </div>
        <div className="empty-state">
          <h2>Nothing to show yet.</h2>
          <p>Finish a book and Paige will start building your year's map here — themes, moods, pace, and patterns across everything you read.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div className="dashboard-year">{year}</div>
        <h1 className="dashboard-title">Your reading <em>year</em></h1>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-value">{finished.length}<em> / {goal}</em></div>
          <div className="stat-label">Books finished</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {paceDelta >= 0 ? '+' : ''}{paceDelta.toFixed(1)}
          </div>
          <div className="stat-label">{paceDelta >= 0 ? 'Ahead of pace' : 'Behind pace'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{avgRating.toFixed(1)}<em> / 5</em></div>
          <div className="stat-label">Average rating</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{themes.length}</div>
          <div className="stat-label">Distinct themes</div>
        </div>
      </div>

      {themes.length > 0 && (
        <div className="panel">
          <div className="panel-title">What you've been drawn to</div>
          <div className="theme-cloud">
            {themes.map(([theme, count], i) => {
              const size = i < 3 ? 'large' : i < 8 ? 'medium' : '';
              return (
                <span key={theme} className={`theme-chip ${size}`}>
                  {theme}{count > 1 ? ` · ${count}` : ''}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {(fiction > 0 || nonfiction > 0 || unspec > 0) && (
        <div className="panel">
          <div className="panel-title">Fiction and nonfiction</div>
          <div className="mix-bar">
            {fiction > 0 && (
              <div
                className="mix-seg"
                style={{ flex: fiction, background: 'var(--terracotta)' }}
              >{fiction > 1 ? `${fiction} fiction` : '1 fiction'}</div>
            )}
            {nonfiction > 0 && (
              <div
                className="mix-seg"
                style={{ flex: nonfiction, background: 'var(--sage)' }}
              >{nonfiction > 1 ? `${nonfiction} nonfiction` : '1 nonfiction'}</div>
            )}
            {unspec > 0 && (
              <div
                className="mix-seg"
                style={{ flex: unspec, background: 'var(--ink-muted)' }}
              >{unspec} unspecified</div>
            )}
          </div>
        </div>
      )}

      {genres.length > 0 && (
        <div className="panel">
          <div className="panel-title">By genre</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {genres.map(([genre, count]) => (
              <div key={genre} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ flex: '0 0 140px', fontSize: '0.9rem' }}>{genre}</div>
                <div style={{ flex: 1, height: 8, background: 'var(--cream-warm)', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${(count / finished.length) * 100}%`,
                    background: 'var(--terracotta)',
                    borderRadius: 4,
                  }} />
                </div>
                <div style={{ flex: '0 0 30px', fontSize: '0.9rem', color: 'var(--ink-muted)', textAlign: 'right' }}>{count}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {moods.length > 0 && (
        <div className="panel">
          <div className="panel-title">How it felt to read</div>
          <div className="mood-tags">
            {moods.map(([mood, count]) => (
              <span key={mood} className="mood-tag">
                {mood}{count > 1 ? ` · ${count}` : ''}
              </span>
            ))}
          </div>
        </div>
      )}

      {topRated.length > 0 && (
        <div className="panel">
          <div className="panel-title">Favourites so far</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {topRated.map(book => (
              <div key={book.id} style={{ borderBottom: '1px solid var(--rule)', paddingBottom: 12 }}>
                <div style={{ fontFamily: 'var(--serif)', fontSize: '1.15rem', fontWeight: 500 }}>
                  {book.title}
                </div>
                <div style={{ fontStyle: 'italic', color: 'var(--ink-soft)', fontSize: '0.9rem', marginTop: 2 }}>
                  {book.author} · <span style={{ color: 'var(--gold)' }}>{'★'.repeat(book.rating)}</span>
                </div>
                {book.summary && (
                  <div style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', color: 'var(--ink-soft)', fontSize: '0.95rem', marginTop: 6 }}>
                    {book.summary}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { getState, setState, getApiKey, setApiKey, wipeAll, exportData, importData,
         addBook, updateBook, deleteBook, getBook } from './storage.js';
import Shelf from './views/Shelf.jsx';
import Interview from './views/Interview.jsx';
import BookView from './views/BookView.jsx';
import Dashboard from './views/Dashboard.jsx';
import Settings from './views/Settings.jsx';
import Onboard from './views/Onboard.jsx';
import AddBookModal from './components/AddBookModal.jsx';
import Toast from './components/Toast.jsx';

export default function App() {
  const [view, setView] = useState('shelf');
  const [selectedBookId, setSelectedBookId] = useState(null);
  const [interviewMode, setInterviewMode] = useState(null); // 'pre' or 'post'
  const [state, setLocalState] = useState(getState);
  const [apiKey, setKeyLocal] = useState(getApiKey);
  const [showAdd, setShowAdd] = useState(false);
  const [toast, setToast] = useState(null);
  const [hasOnboarded, setHasOnboarded] = useState(() => {
    return localStorage.getItem('paige_onboarded') === 'true';
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const refresh = () => setLocalState(getState());

  const handleCompleteOnboarding = () => {
    localStorage.setItem('paige_onboarded', 'true');
    setHasOnboarded(true);
  };

  const handleSaveKey = (key) => {
    setApiKey(key);
    setKeyLocal(key);
    showToast(key ? 'Key saved to this browser.' : 'Key removed.');
  };

  const handleAddBook = (bookData) => {
    addBook(bookData);
    refresh();
    setShowAdd(false);
    const added = getState().books[getState().books.length - 1];
    setSelectedBookId(added.id);
    setInterviewMode('pre');
    setView('interview');
  };

  const handleOpenBook = (book) => {
    setSelectedBookId(book.id);
    if (book.status === 'finished') {
      setView('book');
    } else if (book.status === 'reading') {
      // If they haven't had a pre-read yet, start one. Otherwise offer finish.
      if (!book.preConversation || book.preConversation.length === 0) {
        setInterviewMode('pre');
        setView('interview');
      } else {
        setInterviewMode('post');
        setView('interview');
      }
    }
  };

  const handleInterviewComplete = (mode, conversation, extractedInsights) => {
    const book = getBook(selectedBookId);
    if (!book) return;

    if (mode === 'pre') {
      updateBook(selectedBookId, { preConversation: conversation });
      refresh();
      setView('shelf');
      showToast(`"${book.title}" is on your shelf. Come back when you've finished.`);
    } else {
      updateBook(selectedBookId, {
        postConversation: conversation,
        status: 'finished',
        finishedAt: new Date().toISOString(),
        themes: extractedInsights?.themes || [],
        summary: extractedInsights?.summary || '',
        quotableLine: extractedInsights?.quotableLine || null,
        suggestedMoodTags: extractedInsights?.suggestedMoodTags || [],
      });
      refresh();
      setView('book');
      showToast('Saved to your journal.');
    }
  };

  const handleFinishBookDetails = (id, patch) => {
    updateBook(id, patch);
    refresh();
    showToast('Updated.');
  };

  const handleDelete = (id) => {
    deleteBook(id);
    refresh();
    setView('shelf');
    showToast('Book removed.');
  };

  const handleStartPostRead = (id) => {
    setSelectedBookId(id);
    setInterviewMode('post');
    setView('interview');
  };

  // First-run onboarding
  if (!hasOnboarded) {
    return <Onboard onDone={handleCompleteOnboarding} />;
  }

  const selectedBook = selectedBookId ? state.books.find(b => b.id === selectedBookId) : null;

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <div className="brand-mark">p<span>aige</span></div>
          <div className="brand-tag">a reading companion</div>
        </div>
        <nav className="header-nav">
          <button
            className={view === 'shelf' ? 'active' : ''}
            onClick={() => setView('shelf')}
          >Shelf</button>
          <button
            className={view === 'dashboard' ? 'active' : ''}
            onClick={() => setView('dashboard')}
          >{state.year}</button>
          <button
            className={view === 'settings' ? 'active' : ''}
            onClick={() => setView('settings')}
          >Settings</button>
        </nav>
      </header>

      <main className="main">
        {view === 'shelf' && (
          <Shelf
            state={state}
            onAdd={() => setShowAdd(true)}
            onOpen={handleOpenBook}
            onStartPostRead={handleStartPostRead}
          />
        )}
        {view === 'interview' && selectedBook && (
          <Interview
            book={selectedBook}
            mode={interviewMode}
            apiKey={apiKey}
            onBack={() => setView('shelf')}
            onComplete={handleInterviewComplete}
            onMissingKey={() => {
              showToast('Add your API key in Settings first.');
              setView('settings');
            }}
          />
        )}
        {view === 'book' && selectedBook && (
          <BookView
            book={selectedBook}
            onBack={() => setView('shelf')}
            onUpdate={(patch) => handleFinishBookDetails(selectedBook.id, patch)}
            onDelete={() => handleDelete(selectedBook.id)}
          />
        )}
        {view === 'dashboard' && (
          <Dashboard state={state} onUpdateGoal={(goal) => {
            setState(s => ({ ...s, goal }));
            refresh();
          }} />
        )}
        {view === 'settings' && (
          <Settings
            apiKey={apiKey}
            onSaveKey={handleSaveKey}
            goal={state.goal}
            onSaveGoal={(g) => {
              setState(s => ({ ...s, goal: g }));
              refresh();
              showToast('Goal updated.');
            }}
            onExport={() => {
              const data = exportData();
              const blob = new Blob([data], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `paige-backup-${new Date().toISOString().slice(0, 10)}.json`;
              a.click();
              URL.revokeObjectURL(url);
              showToast('Backup downloaded.');
            }}
            onImport={(file) => {
              const reader = new FileReader();
              reader.onload = (e) => {
                try {
                  importData(e.target.result);
                  refresh();
                  showToast('Backup restored.');
                } catch {
                  showToast('Could not read that file.');
                }
              };
              reader.readAsText(file);
            }}
            onWipe={() => {
              if (confirm('This erases all books and the API key. Continue?')) {
                wipeAll();
                localStorage.removeItem('paige_onboarded');
                location.reload();
              }
            }}
          />
        )}
      </main>

      {showAdd && (
        <AddBookModal
          onAdd={handleAddBook}
          onClose={() => setShowAdd(false)}
        />
      )}

      {toast && <Toast message={toast} />}
    </div>
  );
}
